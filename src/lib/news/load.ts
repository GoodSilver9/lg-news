import { clusterArticles } from "./cluster";
import { FeedError, buildFeedUrl, fetchFeedXml, parseFeed } from "./google-news";
import type { FeedWindow } from "./google-news";
import type { Article, Company, FeedFailure, NewsSnapshot } from "./types";

export interface LoadDeps {
  readonly fetchXml?: (url: string) => Promise<string>;
  readonly now?: () => number;
}

async function loadFeed(
  query: string,
  window: FeedWindow,
  fetchXml: (url: string) => Promise<string>,
): Promise<Article[]> {
  return parseFeed(await fetchXml(buildFeedUrl(query, window)));
}

const toReason = (error: unknown): FeedFailure =>
  error instanceof FeedError ? error.reason : "network";

const describe = (error: unknown): string => (error instanceof Error ? error.message : String(error));

/** 두 피드를 합친다. 같은 기사가 두 번 오면(피드 사이든 한 피드 안이든) 먼저 온 것만 남긴다. */
function mergeById(primary: readonly Article[], secondary: readonly Article[]): Article[] {
  const byId = new Map<string, Article>();
  for (const article of [...primary, ...secondary]) {
    if (!byId.has(article.id)) byId.set(article.id, article);
  }
  return [...byId.values()];
}

/**
 * 한 회사의 기사를 받아와 소식으로 묶는다.
 * 하루치(when:1d)와 7일치(when:7d)를 따로 받는다. 구글 뉴스가 한 번에 100건 안팎만 주기 때문이다.
 * 받아오지 못했으면 빈 목록 대신 실패 상태를 돌려준다.
 */
export async function loadNews(company: Company, deps: LoadDeps = {}): Promise<NewsSnapshot> {
  const fetchXml = deps.fetchXml ?? fetchFeedXml;
  const now = deps.now ?? Date.now;

  const [day, week] = await Promise.allSettled([
    loadFeed(company.query, "1d", fetchXml),
    loadFeed(company.query, "7d", fetchXml),
  ]);
  const fetchedAt = now();
  const fail = (reason: FeedFailure): NewsSnapshot => ({
    ok: false,
    companyId: company.id,
    fetchedAt,
    reason,
  });

  if (day.status === "rejected") {
    console.error(`[news] ${company.id} 하루치 피드 실패: ${describe(day.reason)}`);
    return fail(toReason(day.reason));
  }
  if (week.status === "rejected") {
    console.error(`[news] ${company.id} 7일치 피드 실패: ${describe(week.reason)}`);
  }

  const articles = mergeById(day.value, week.status === "fulfilled" ? week.value : []);
  if (articles.length === 0) {
    return fail(week.status === "rejected" ? toReason(week.reason) : "empty");
  }

  return {
    ok: true,
    companyId: company.id,
    fetchedAt,
    stories: clusterArticles(articles, { aliases: company.aliases }),
    pastMissing: week.status === "rejected",
  };
}
