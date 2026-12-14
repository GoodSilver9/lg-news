import { XMLParser } from "fast-xml-parser";
import type { Article, FeedFailure } from "./types";

const FEED_ENDPOINT = "https://news.google.com/rss/search";
const ARTICLE_HOST = "news.google.com";
/** 구글 뉴스가 느릴 때 화면이 오래 멈추지 않게 6초에서 끊는다. */
const FETCH_TIMEOUT_MS = 6000;
const USER_AGENT = "Mozilla/5.0 (compatible; news-briefing/1.0)";
const BLOCKED_STATUSES: readonly number[] = [403, 429, 503];

/** 구글 뉴스가 도메인으로 내려 주는 언론사 이름을 읽기 좋게 바꾼다. */
const OUTLET_NAMES: ReadonlyMap<string, string> = new Map([
  ["www.dt.co.kr", "디지털타임스"],
  ["news.sbs.co.kr", "SBS 뉴스"],
  ["Chosunbiz", "조선비즈"],
]);

export type FeedWindow = "1d" | "7d";

export class FeedError extends Error {
  readonly reason: FeedFailure;

  constructor(reason: FeedFailure, message: string) {
    super(message);
    this.name = "FeedError";
    this.reason = reason;
  }
}

export function buildFeedUrl(query: string, window: FeedWindow): string {
  const params = new URLSearchParams({
    q: `${query} when:${window}`,
    hl: "ko",
    gl: "KR",
    ceid: "KR:ko",
  });
  return `${FEED_ENDPOINT}?${params.toString()}`;
}

const parser = new XMLParser({
  ignoreAttributes: true,
  parseTagValue: false,
  processEntities: true,
  htmlEntities: true,
  trimValues: true,
  isArray: (name) => name === "item",
});

const asText = (value: unknown): string => (typeof value === "string" ? value.trim() : "");

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

/** 구글 뉴스의 https 주소일 때만, 브라우저가 해석한 꼴 그대로 돌려준다. */
function toGoogleNewsUrl(link: string): string | null {
  try {
    const url = new URL(link);
    return url.protocol === "https:" && url.hostname === ARTICLE_HOST ? url.href : null;
  } catch {
    return null;
  }
}

function stripOutletSuffix(title: string, rawOutlet: string): string {
  const suffix = ` - ${rawOutlet}`;
  const withoutSuffix = rawOutlet && title.endsWith(suffix) ? title.slice(0, -suffix.length) : title;
  return withoutSuffix.replace(/\s+/g, " ").trim();
}

function toArticle(item: unknown): Article | null {
  if (!isRecord(item)) return null;

  const id = asText(item.guid);
  const url = toGoogleNewsUrl(asText(item.link));
  const rawOutlet = asText(item.source);
  const title = stripOutletSuffix(asText(item.title), rawOutlet);
  const publishedAt = Date.parse(asText(item.pubDate));

  if (!id || !title || !rawOutlet || !url) return null;
  if (!Number.isFinite(publishedAt)) return null;

  return { id, title, outlet: OUTLET_NAMES.get(rawOutlet) ?? rawOutlet, url, publishedAt };
}

/**
 * 구글 뉴스 RSS 본문을 기사 목록으로 바꾼다.
 * RSS가 아닌 응답(차단 안내 페이지 등)은 FeedError("blocked")로 알린다.
 */
export function parseFeed(xml: string): Article[] {
  if (!/<rss[\s>]/i.test(xml)) {
    throw new FeedError("blocked", "응답이 RSS 형식이 아닙니다.");
  }

  let parsed: unknown;
  try {
    parsed = parser.parse(xml);
  } catch {
    throw new FeedError("blocked", "RSS를 읽지 못했습니다.");
  }

  const channel = isRecord(parsed) && isRecord(parsed.rss) ? parsed.rss.channel : undefined;
  if (!isRecord(channel)) {
    throw new FeedError("blocked", "RSS에 channel이 없습니다.");
  }

  const items: readonly unknown[] = Array.isArray(channel.item) ? channel.item : [];
  return items.map(toArticle).filter((article): article is Article => article !== null);
}

/** 구글 뉴스 RSS 본문을 받아온다. 이 파일만 고치면 다른 출처로 바꿀 수 있다. */
export async function fetchFeedXml(url: string): Promise<string> {
  let response: Response;
  try {
    response = await fetch(url, {
      headers: { "User-Agent": USER_AGENT, Accept: "application/rss+xml, application/xml;q=0.9" },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
  } catch (error: unknown) {
    const detail = error instanceof Error ? error.message : "알 수 없는 오류";
    throw new FeedError("network", `구글 뉴스에 연결하지 못했습니다: ${detail}`);
  }

  if (BLOCKED_STATUSES.includes(response.status)) {
    throw new FeedError("blocked", `구글 뉴스가 요청을 막았습니다: HTTP ${response.status}`);
  }
  if (!response.ok) {
    throw new FeedError("network", `구글 뉴스 응답 오류: HTTP ${response.status}`);
  }
  return response.text();
}
