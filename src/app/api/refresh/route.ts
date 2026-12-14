import { revalidateTag } from "next/cache";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SESSION_COOKIE, isValidSession, readLock } from "@/lib/auth/session";
import { newsTag } from "@/lib/news/cache";
import { findCompany } from "@/lib/news/companies";
import { loadNews } from "@/lib/news/load";
import type { FeedFailure, RefreshResponse } from "@/lib/news/types";
import { createCooldown } from "@/lib/rate-limit";

/** 구글 뉴스에 요청이 몰리지 않게 회사마다 1분에 한 번만 새로 받는다. */
const REFRESH_COOLDOWN_MS = 60_000;
/** 받아오지 못했을 때 다시 해 보기까지 쉬는 시간. 구글이 막았을 때는 더 길게 쉰다. */
const FAILURE_COOLDOWN_MS: Readonly<Record<FeedFailure, number>> = {
  blocked: 60_000,
  network: 15_000,
  empty: 15_000,
};
const MAX_BODY_BYTES = 1024;

const refreshCooldown = createCooldown();

const respond = (body: RefreshResponse, status: number, headers?: HeadersInit): NextResponse =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });

/** 다른 사이트에서 보낸 요청을 거른다. */
function isSameOrigin(request: Request): boolean {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return false;

  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
}

/** 잠금을 켰으면 로그인한 요청만 받는다. 잠그지 않았으면 누구나 갱신할 수 있다. */
async function isAllowed(): Promise<boolean> {
  const lock = readLock();
  if (lock.kind === "open") return true;
  if (lock.kind === "misconfigured") return false;
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return isValidSession(token, lock.sessionKey);
}

async function readCompanyId(request: Request): Promise<string | null> {
  try {
    const text = await request.text();
    if (text.length > MAX_BODY_BYTES) return null;
    const body: unknown = JSON.parse(text);
    if (typeof body !== "object" || body === null) return null;
    const { companyId } = body as { companyId?: unknown };
    return typeof companyId === "string" ? companyId : null;
  } catch {
    return null;
  }
}

/** 갱신 버튼이 부른다. 캐시를 거치지 않고 구글 뉴스에서 바로 받아온다. */
export async function POST(request: Request): Promise<NextResponse> {
  if (!isSameOrigin(request) || !(await isAllowed())) {
    return respond({ success: false, error: "unauthorized" }, 401);
  }

  const companyId = await readCompanyId(request);
  const company = companyId ? findCompany(companyId) : undefined;
  if (!company) return respond({ success: false, error: "bad-request" }, 400);

  const remainingMs = refreshCooldown.remainingMs(company.id);
  if (remainingMs > 0) {
    const retryAfterSeconds = Math.ceil(remainingMs / 1000);
    return respond({ success: false, error: "cooldown", meta: { retryAfterSeconds } }, 429, {
      "Retry-After": String(retryAfterSeconds),
    });
  }

  refreshCooldown.start(company.id, REFRESH_COOLDOWN_MS);
  const snapshot = await loadNews(company);
  if (!snapshot.ok) {
    // 캐시는 건드리지 않는다. 화면을 다시 열어도 그전에 받아 둔 목록이 남는다.
    refreshCooldown.start(company.id, FAILURE_COOLDOWN_MS[snapshot.reason]);
    return respond({ success: false, error: snapshot.reason }, 502);
  }

  // 다음에 화면을 열 때 서버가 목록을 새로 받게 한다. 방금 받은 목록보다 옛것이 다시 보이지 않게 하려는 것이다.
  revalidateTag(newsTag(company.id), { expire: 0 });
  return respond({ success: true, data: snapshot }, 200);
}
