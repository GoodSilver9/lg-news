import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { splitByRecency } from "@/lib/news/recency";
import { countNewArticles, countNewMarks } from "@/lib/news/seen";
import type { FeedFailure, NewsSnapshot, OkSnapshot, RefreshResponse, Story } from "@/lib/news/types";
import { peekBaseline } from "./seen-store";

/** 서버가 받아 둔 목록이 이보다 오래됐으면 화면을 열자마자 한 번 새로 받는다. */
const AUTO_REFRESH_AGE_MS = 5 * 60_000;
const DEFAULT_COOLDOWN_SECONDS = 60;
/** 응답이 오지 않을 때 단추가 계속 돌지 않게 끊는 시간 */
const REQUEST_TIMEOUT_MS = 20_000;

export type RefreshFailure = FeedFailure | "offline";

export type RefreshStatus =
  | { readonly kind: "idle" }
  | { readonly kind: "loading" }
  | { readonly kind: "done"; readonly added: number; readonly articles: number }
  | { readonly kind: "cooldown"; readonly seconds: number }
  | { readonly kind: "error"; readonly reason: RefreshFailure };

export interface RefreshState {
  readonly snapshot: NewsSnapshot;
  readonly status: RefreshStatus;
  readonly refresh: () => void;
}

/**
 * 회사별로 이 브라우저가 마지막에 받아온 목록.
 * 다른 회사 탭에 다녀와도 방금 받은 목록이 그전 것으로 돌아가지 않게 한다.
 */
const lastRefreshed = new Map<string, OkSnapshot>();

function newer(a: OkSnapshot | null, b: OkSnapshot | null): OkSnapshot | null {
  if (!a) return b;
  if (!b) return a;
  return b.fetchedAt >= a.fetchedAt ? b : a;
}

interface Arrivals {
  /** '새 소식' 표시가 새로 붙은 줄 수 */
  readonly added: number;
  /** 갱신 전 목록에 없던 기사 수 */
  readonly articles: number;
}

/**
 * 갱신으로 무엇이 들어왔는지 센다.
 * 화면이 표시를 붙이는 것과 같은 범위(최근 24시간)와 같은 본 기록으로 센다. 지난 기사 쪽에 들어온 것은 세지 않는다.
 */
function countArrivals(companyId: string, before: readonly Story[], after: readonly Story[]): Arrivals {
  const now = Date.now();
  const freshAfter = splitByRecency(after, now).fresh;
  const baseline = peekBaseline(companyId);

  return {
    added: baseline ? countNewMarks(splitByRecency(before, now).fresh, freshAfter, baseline) : 0,
    articles: countNewArticles(before, freshAfter),
  };
}

async function requestRefresh(companyId: string): Promise<RefreshResponse> {
  const response = await fetch("/api/refresh", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ companyId }),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  try {
    return (await response.json()) as RefreshResponse;
  } catch {
    // 서버가 JSON 이 아닌 오류 화면을 돌려준 경우다. 인터넷이 끊긴 것과는 다르다.
    return { success: false, error: "network" };
  }
}

/** 요청 자체가 실패한 까닭. 시간이 넘은 것과 연결이 끊긴 것을 가른다. */
const toRequestFailure = (error: unknown): RefreshFailure =>
  error instanceof DOMException && error.name === "TimeoutError" ? "network" : "offline";

/**
 * 갱신 버튼과 '열자마자 한 번 받기'를 맡는다.
 * 한 번이라도 제대로 받은 목록이 있으면, 그 뒤에 받아오지 못해도 그 목록을 그대로 둔다.
 */
export function useRefresh(companyId: string, initial: NewsSnapshot): RefreshState {
  const router = useRouter();
  const [best, setBest] = useState<OkSnapshot | null>(() =>
    newer(initial.ok ? initial : null, lastRefreshed.get(companyId) ?? null),
  );
  const [status, setStatus] = useState<RefreshStatus>({ kind: "idle" });
  const inFlight = useRef(false);
  const autoTried = useRef(false);

  // 서버가 더 새 목록을 보내오면 받아들인다. 실패한 결과가 와도 보던 목록은 버리지 않는다.
  if (initial.ok && (!best || initial.fetchedAt > best.fetchedAt)) {
    setBest(initial);
  }
  const snapshot: NewsSnapshot = best ?? initial;

  const run = useCallback(
    async (current: NewsSnapshot): Promise<void> => {
      if (inFlight.current) return;
      inFlight.current = true;
      setStatus({ kind: "loading" });

      try {
        const body = await requestRefresh(companyId);

        if (body.success && body.data) {
          const data = body.data;
          lastRefreshed.set(companyId, data);
          setBest((previous) => newer(previous, data));
          // 보던 목록이 없었으면 몇 건이 새로 왔는지 말할 수 없다. 목록이 뜨는 것으로 충분하다.
          setStatus(
            current.ok
              ? { kind: "done", ...countArrivals(companyId, current.stories, data.stories) }
              : { kind: "idle" },
          );
        } else if (body.error === "cooldown") {
          // 조금 전에 누군가 갱신했다. 서버에 더 새 목록이 있으면 그것으로 맞춘다.
          router.refresh();
          setStatus({ kind: "cooldown", seconds: body.meta?.retryAfterSeconds ?? DEFAULT_COOLDOWN_SECONDS });
        } else if (body.error === "unauthorized") {
          setStatus({ kind: "idle" });
          router.replace("/login");
        } else {
          const reason = body.error === "bad-request" || !body.error ? "network" : body.error;
          setStatus({ kind: "error", reason });
        }
      } catch (error: unknown) {
        setStatus({ kind: "error", reason: toRequestFailure(error) });
      } finally {
        inFlight.current = false;
      }
    },
    [companyId, router],
  );

  useEffect(() => {
    if (autoTried.current) return;
    const isOld = Date.now() - snapshot.fetchedAt > AUTO_REFRESH_AGE_MS;
    if (snapshot.ok && !isOld) return;

    // 한 번만 시도한다. 서버 목록이 계속 오래된 채로 와도 다시 부르지 않는다.
    const timer = window.setTimeout(() => {
      autoTried.current = true;
      void run(snapshot);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [snapshot, run]);

  return { snapshot, status, refresh: () => void run(snapshot) };
}
