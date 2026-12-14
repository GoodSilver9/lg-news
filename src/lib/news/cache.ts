import { cacheLife, cacheTag } from "next/cache";
import { findCompany } from "./companies";
import { loadNews } from "./load";
import type { NewsSnapshot } from "./types";

/** 5분이 지나면 다음 방문 때 뒤에서 새로 받고, 30분이 지나면 새로 받을 때까지 기다린다. */
const SUCCESS_LIFE = { stale: 60, revalidate: 300, expire: 1800 } as const;
/** 실패한 결과는 오래 두지 않는다. 1분 뒤 다시 받아 보고, 5분이 지나면 버린다. */
const FAILURE_LIFE = { stale: 30, revalidate: 60, expire: 300 } as const;

export const newsTag = (companyId: string): string => `news:${companyId}`;

/** 페이지가 처음 그릴 때 쓰는 기사 목록. 갱신 버튼은 이 캐시를 거치지 않고 바로 받아온다. */
export async function getNews(companyId: string): Promise<NewsSnapshot> {
  "use cache";
  cacheTag(newsTag(companyId));

  const company = findCompany(companyId);
  if (!company) {
    cacheLife(FAILURE_LIFE);
    return { ok: false, companyId, fetchedAt: Date.now(), reason: "empty" };
  }

  const snapshot = await loadNews(company);
  cacheLife(snapshot.ok ? SUCCESS_LIFE : FAILURE_LIFE);
  return snapshot;
}
