import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE, isValidSession, readLock } from "@/lib/auth/session";

const LOGIN_PATH = "/login";
/** 잠겨 있어도 비밀번호 없이 열리는 주소. 글자가 정확히 같을 때만 통과시킨다. */
const PUBLIC_PATHS: ReadonlySet<string> = new Set([LOGIN_PATH, "/icon.svg", "/favicon.ico"]);

/**
 * 잠금을 켰을 때(SITE_PASSWORD 를 넣었을 때)만 일한다.
 * 그때는 비밀번호를 넣지 않은 요청을 화면과 API 모두 여기서 돌려보낸다.
 */
export async function proxy(request: NextRequest): Promise<NextResponse> {
  const { pathname } = request.nextUrl;
  const lock = readLock();

  if (lock.kind === "open") {
    // 잠그지 않으면 잠금 화면도 쓸 일이 없다.
    return pathname === LOGIN_PATH ? NextResponse.redirect(new URL("/", request.url)) : NextResponse.next();
  }
  if (PUBLIC_PATHS.has(pathname)) return NextResponse.next();

  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (lock.kind === "locked" && (await isValidSession(token, lock.sessionKey))) return NextResponse.next();

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ success: false, error: "unauthorized" }, { status: 401 });
  }
  return NextResponse.redirect(new URL(LOGIN_PATH, request.url));
}

export const config = {
  // 빌드 결과물(_next/static, _next/image)만 건너뛴다. 나머지 예외는 위 PUBLIC_PATHS 에서 정확히 가린다.
  matcher: ["/((?!_next/static/|_next/image).*)"],
};
