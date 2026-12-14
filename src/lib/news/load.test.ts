import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { FeedError, parseFeed } from "./google-news";
import { loadNews } from "./load";
import type { Company } from "./types";

const fixture = (name: string) =>
  readFileSync(fileURLToPath(new URL(`./__fixtures__/${name}`, import.meta.url)), "utf8");

const DAY_XML = fixture("lg-1d.xml");
const WEEK_XML = fixture("lg-7d.xml");
const EMPTY_XML = `<?xml version="1.0"?><rss version="2.0"><channel><title>t</title></channel></rss>`;
const NOW = Date.UTC(2026, 11, 14, 1, 34, 0);

const LG: Company = {
  id: "lg-electronics",
  name: "LG전자",
  query: "LG전자",
  aliases: ["LG전자", "엘지전자"],
  isMain: true,
};

const isDayFeed = (url: string) => new URL(url).searchParams.get("q")?.endsWith("when:1d") ?? false;

const fetcher =
  (day: string | Error, week: string | Error) =>
  async (url: string): Promise<string> => {
    const body = isDayFeed(url) ? day : week;
    if (body instanceof Error) throw body;
    return body;
  };

describe("loadNews", () => {
  beforeEach(() => {
    // 실패 경로에서 남기는 서버 로그가 테스트 출력에 섞이지 않게 한다.
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  test("하루치와 7일치를 합치고 겹치는 기사는 한 번만 센다", async () => {
    const unique = new Set([...parseFeed(DAY_XML), ...parseFeed(WEEK_XML)].map((a) => a.id));

    const snapshot = await loadNews(LG, { fetchXml: fetcher(DAY_XML, WEEK_XML), now: () => NOW });

    expect(snapshot.ok).toBe(true);
    if (!snapshot.ok) return;
    const ids = snapshot.stories.flatMap((s) => s.articles.map((a) => a.id));
    expect(ids).toHaveLength(unique.size);
    expect(new Set(ids).size).toBe(unique.size);
    expect(snapshot.pastMissing).toBe(false);
  });

  test("한 피드 안에 같은 기사가 두 번 와도 한 번만 센다", async () => {
    const firstItem = DAY_XML.match(/<item>[\s\S]*?<\/item>/)?.[0] ?? "";
    const doubled = DAY_XML.replace("</channel>", `${firstItem}</channel>`);

    const snapshot = await loadNews(LG, { fetchXml: fetcher(doubled, EMPTY_XML), now: () => NOW });

    expect(snapshot.ok).toBe(true);
    if (!snapshot.ok) return;
    const ids = snapshot.stories.flatMap((s) => s.articles.map((a) => a.id));
    expect(parseFeed(doubled)).toHaveLength(parseFeed(DAY_XML).length + 1);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toHaveLength(parseFeed(DAY_XML).length);
  });

  test("회사 설정의 검색어로 하루치와 7일치를 요청한다", async () => {
    const requested: string[] = [];
    const recording = async (url: string) => {
      requested.push(new URL(url).searchParams.get("q") ?? "");
      return isDayFeed(url) ? DAY_XML : WEEK_XML;
    };

    await loadNews({ ...LG, query: "현대자동차 OR 현대차" }, { fetchXml: recording, now: () => NOW });

    expect(requested.sort()).toEqual(["현대자동차 OR 현대차 when:1d", "현대자동차 OR 현대차 when:7d"]);
  });

  test("받아온 시각과 회사 id를 담는다", async () => {
    const snapshot = await loadNews(LG, { fetchXml: fetcher(DAY_XML, WEEK_XML), now: () => NOW });

    expect(snapshot.fetchedAt).toBe(NOW);
    expect(snapshot.companyId).toBe("lg-electronics");
  });

  test("하루치를 받지 못하면 실패 상태와 까닭을 돌려준다", async () => {
    const blocked = new FeedError("blocked", "block page");

    const snapshot = await loadNews(LG, { fetchXml: fetcher(blocked, WEEK_XML), now: () => NOW });

    expect(snapshot).toEqual({ ok: false, companyId: "lg-electronics", fetchedAt: NOW, reason: "blocked" });
  });

  test("알 수 없는 오류는 network 실패로 본다", async () => {
    const snapshot = await loadNews(LG, {
      fetchXml: fetcher(new Error("socket hang up"), WEEK_XML),
      now: () => NOW,
    });

    expect(snapshot.ok).toBe(false);
    if (snapshot.ok) return;
    expect(snapshot.reason).toBe("network");
  });

  test("7일치만 받지 못하면 받은 기사를 보여 주고 지난 기사 누락을 표시한다", async () => {
    const snapshot = await loadNews(LG, {
      fetchXml: fetcher(DAY_XML, new FeedError("network", "timeout")),
      now: () => NOW,
    });

    expect(snapshot.ok).toBe(true);
    if (!snapshot.ok) return;
    expect(snapshot.pastMissing).toBe(true);
    expect(snapshot.stories.flatMap((s) => s.articles)).toHaveLength(parseFeed(DAY_XML).length);
  });

  test("두 피드 모두 기사가 없으면 빈 목록 대신 실패로 알린다", async () => {
    const snapshot = await loadNews(LG, { fetchXml: fetcher(EMPTY_XML, EMPTY_XML), now: () => NOW });

    expect(snapshot).toEqual({ ok: false, companyId: "lg-electronics", fetchedAt: NOW, reason: "empty" });
  });

  test("하루치가 비어도 7일치에 기사가 있으면 정상으로 본다", async () => {
    const snapshot = await loadNews(LG, { fetchXml: fetcher(EMPTY_XML, WEEK_XML), now: () => NOW });

    expect(snapshot.ok).toBe(true);
  });

  test("RSS가 아닌 응답이 오면 blocked 실패로 알린다", async () => {
    const snapshot = await loadNews(LG, {
      fetchXml: fetcher("<html>unusual traffic</html>", WEEK_XML),
      now: () => NOW,
    });

    expect(snapshot.ok).toBe(false);
    if (snapshot.ok) return;
    expect(snapshot.reason).toBe("blocked");
  });
});
