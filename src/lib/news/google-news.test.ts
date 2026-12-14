import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, test, vi } from "vitest";
import { FeedError, buildFeedUrl, fetchFeedXml, parseFeed } from "./google-news";

const fixture = (name: string) =>
  readFileSync(fileURLToPath(new URL(`./__fixtures__/${name}`, import.meta.url)), "utf8");

const rss = (items: string) =>
  `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>t</title>${items}</channel></rss>`;

const item = (over: Partial<Record<"title" | "link" | "guid" | "pubDate" | "source", string>> = {}) => {
  const v = {
    title: "LG전자, 로봇 안전 인증 획득 - 연합뉴스",
    link: "https://news.google.com/rss/articles/ABC123?oc=5",
    guid: "ABC123",
    pubDate: "Mon, 14 Dec 2026 01:00:00 GMT",
    source: "연합뉴스",
    ...over,
  };
  return `<item><title>${v.title}</title><link>${v.link}</link><guid isPermaLink="false">${v.guid}</guid><pubDate>${v.pubDate}</pubDate><source url="https://example.com">${v.source}</source></item>`;
};

describe("buildFeedUrl", () => {
  test("검색어에 기간 조건을 붙여 한국어 판으로 요청한다", () => {
    const url = new URL(buildFeedUrl("현대자동차 OR 현대차", "1d"));

    expect(url.origin + url.pathname).toBe("https://news.google.com/rss/search");
    expect(url.searchParams.get("q")).toBe("현대자동차 OR 현대차 when:1d");
    expect(url.searchParams.get("hl")).toBe("ko");
    expect(url.searchParams.get("gl")).toBe("KR");
    expect(url.searchParams.get("ceid")).toBe("KR:ko");
  });

  test("7일 조건도 같은 방식으로 붙인다", () => {
    const url = new URL(buildFeedUrl("LG전자", "7d"));

    expect(url.searchParams.get("q")).toBe("LG전자 when:7d");
  });
});

describe("parseFeed", () => {
  test("실제 표본에서 기사 100건을 읽는다", () => {
    const articles = parseFeed(fixture("lg-1d.xml"));

    expect(articles).toHaveLength(100);
    for (const article of articles) {
      expect(article.id).not.toBe("");
      expect(article.title).not.toBe("");
      expect(article.outlet).not.toBe("");
      expect(article.url.startsWith("https://news.google.com/")).toBe(true);
      expect(Number.isFinite(article.publishedAt)).toBe(true);
    }
  });

  test("실제 표본의 제목에는 언론사 꼬리표가 남지 않는다", () => {
    const articles = parseFeed(fixture("lg-1d.xml"));

    const withSuffix = articles.filter((a) => a.title.endsWith(` - ${a.outlet}`));
    expect(withSuffix).toEqual([]);
  });

  test("제목 끝의 언론사 이름을 떼어 낸다", () => {
    const [article] = parseFeed(rss(item()));

    expect(article.title).toBe("LG전자, 로봇 안전 인증 획득");
    expect(article.outlet).toBe("연합뉴스");
  });

  test("발행 시각을 UTC 밀리초로 읽는다", () => {
    const [article] = parseFeed(rss(item({ pubDate: "Mon, 14 Dec 2026 01:00:00 GMT" })));

    expect(article.publishedAt).toBe(Date.UTC(2026, 11, 14, 1, 0, 0));
  });

  test("HTML 엔티티를 풀어 준다", () => {
    const [article] = parseFeed(
      rss(item({ title: "&quot;LG 가전이 20만원대?&quot;…삼성 &amp; LG - 한국경제", source: "한국경제" })),
    );

    expect(article.title).toBe('"LG 가전이 20만원대?"…삼성 & LG');
  });

  test("구글 뉴스 주소가 아닌 링크는 버린다", () => {
    const articles = parseFeed(
      rss(
        item({ guid: "ok" }) +
          item({ guid: "js", link: "javascript:alert(1)" }) +
          item({ guid: "http", link: "http://news.google.com/rss/articles/x" }) +
          item({ guid: "other", link: "https://evil.example.com/rss/articles/x" }),
      ),
    );

    expect(articles.map((a) => a.id)).toEqual(["ok"]);
  });

  test("발행 시각을 읽을 수 없는 기사는 버린다", () => {
    const articles = parseFeed(rss(item({ guid: "ok" }) + item({ guid: "bad", pubDate: "어제" })));

    expect(articles.map((a) => a.id)).toEqual(["ok"]);
  });

  test("기사가 한 건뿐인 RSS도 배열로 돌려준다", () => {
    expect(parseFeed(rss(item()))).toHaveLength(1);
  });

  test("기사가 없는 RSS는 빈 배열을 돌려준다", () => {
    expect(parseFeed(rss(""))).toEqual([]);
  });

  test("도메인으로 온 언론사 이름을 읽기 좋은 이름으로 바꾼다", () => {
    const [article] = parseFeed(
      rss(item({ title: "초격차 돌풍 - www.dt.co.kr", source: "www.dt.co.kr" })),
    );

    expect(article.outlet).toBe("디지털타임스");
    expect(article.title).toBe("초격차 돌풍");
  });

  test("RSS가 아닌 응답은 blocked 오류로 알린다", () => {
    const html = "<html><body>Our systems have detected unusual traffic</body></html>";

    expect(() => parseFeed(html)).toThrowError(FeedError);
    try {
      parseFeed(html);
    } catch (error) {
      expect((error as FeedError).reason).toBe("blocked");
    }
  });

  test("빈 응답도 blocked 오류로 알린다", () => {
    expect(() => parseFeed("")).toThrowError(FeedError);
  });

  test("실제 표본의 제목에 풀리지 않은 엔티티가 남지 않는다", () => {
    const leftovers = parseFeed(fixture("lg-7d.xml")).filter((a) => /&(#\d+|quot|amp|lt|gt|apos);/.test(a.title));

    expect(leftovers.map((a) => a.title)).toEqual([]);
  });
});

describe("fetchFeedXml", () => {
  const FEED_URL = buildFeedUrl("LG전자", "1d");
  const stubFetch = (impl: () => Promise<Response>) => vi.stubGlobal("fetch", vi.fn(impl));
  const reasonOf = async (promise: Promise<string>) =>
    promise.then(
      () => "resolved",
      (error: unknown) => (error instanceof FeedError ? error.reason : "not-a-feed-error"),
    );

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test("정상 응답이면 본문을 돌려준다", async () => {
    stubFetch(async () => new Response("<rss></rss>", { status: 200 }));

    expect(await fetchFeedXml(FEED_URL)).toBe("<rss></rss>");
  });

  test("429와 403은 blocked 오류로 알린다", async () => {
    stubFetch(async () => new Response("", { status: 429 }));
    expect(await reasonOf(fetchFeedXml(FEED_URL))).toBe("blocked");

    stubFetch(async () => new Response("", { status: 403 }));
    expect(await reasonOf(fetchFeedXml(FEED_URL))).toBe("blocked");
  });

  test("그 밖의 오류 응답은 network 오류로 알린다", async () => {
    stubFetch(async () => new Response("", { status: 500 }));

    expect(await reasonOf(fetchFeedXml(FEED_URL))).toBe("network");
  });

  test("연결이 끊기거나 시간이 넘으면 network 오류로 알린다", async () => {
    stubFetch(async () => {
      throw new Error("timeout");
    });

    expect(await reasonOf(fetchFeedXml(FEED_URL))).toBe("network");
  });
});
