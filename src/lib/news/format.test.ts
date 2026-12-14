import { describe, expect, test } from "vitest";
import {
  agoLabel,
  bundleOf,
  copyText,
  dayHeading,
  stampLabel,
  timeLabel,
  todayLabel,
  weekdayName,
} from "./format";
import type { Article, Story } from "./types";

/** 2026-12-14(월) 10:34 한국 시각 */
const NOW = Date.UTC(2026, 11, 14, 1, 34, 0);
const kst = (day: number, hour: number, minute: number) => Date.UTC(2026, 11, day, hour - 9, minute, 0);

const article = (outlet: string, title = "LG전자, 피지컬 AI 안전 인증 획득", publishedAt = NOW): Article => ({
  id: `${outlet}-${publishedAt}`,
  title,
  outlet,
  url: `https://news.google.com/rss/articles/${encodeURIComponent(outlet)}`,
  publishedAt,
});

const story = (articles: Article[]): Story => ({
  id: articles[articles.length - 1].id,
  lead: articles[0],
  articles,
  firstAt: articles[articles.length - 1].publishedAt,
  latestAt: articles[0].publishedAt,
});

describe("timeLabel", () => {
  test("오늘 올라온 기사는 시각만 보여 준다", () => {
    expect(timeLabel(kst(14, 10, 6), NOW)).toBe("10:06");
    expect(timeLabel(kst(14, 0, 30), NOW)).toBe("00:30");
  });

  test("어제 올라온 기사는 앞에 어제를 붙인다", () => {
    expect(timeLabel(kst(13, 17, 54), NOW)).toBe("어제 17:54");
  });

  test("그보다 앞선 기사는 날짜와 시각을 보여 준다", () => {
    expect(timeLabel(kst(12, 18, 2), NOW)).toBe("12일 18:02");
  });
});

describe("agoLabel", () => {
  test("1분이 안 됐으면 방금이라고 한다", () => {
    expect(agoLabel(NOW - 20_000, NOW)).toBe("방금");
  });

  test("한 시간 안쪽은 분으로 센다", () => {
    expect(agoLabel(NOW - 12 * 60_000, NOW)).toBe("12분 전");
  });

  test("하루 안쪽은 시간으로 센다", () => {
    expect(agoLabel(NOW - 3 * 3_600_000, NOW)).toBe("3시간 전");
  });

  test("하루가 넘으면 날로 센다", () => {
    expect(agoLabel(NOW - 50 * 3_600_000, NOW)).toBe("2일 전");
  });

  test("시계가 앞선 기사도 방금이라고 한다", () => {
    expect(agoLabel(NOW + 90_000, NOW)).toBe("방금");
  });
});

describe("dayHeading", () => {
  test("날짜에 요일을 붙인다", () => {
    expect(dayHeading("2026-12-11")).toBe("12월 11일 금요일");
    expect(dayHeading("2026-12-13")).toBe("12월 13일 일요일");
  });

  test("한 자리 달과 날도 그대로 읽는다", () => {
    expect(dayHeading("2027-01-05")).toBe("1월 5일 화요일");
  });
});

describe("날짜 표시", () => {
  test("요일 이름을 돌려준다", () => {
    expect(weekdayName("2026-12-12")).toBe("토요일");
  });

  test("도장에는 점으로 끊은 날짜와 요일 한자를 찍는다", () => {
    expect(stampLabel("2026-12-12")).toBe("2026.12.12 土");
    expect(stampLabel("2026-12-11")).toBe("2026.12.11 金");
  });

  test("오늘 날짜를 한국 시각으로 적는다", () => {
    expect(todayLabel(NOW)).toBe("2026년 12월 14일 월요일");
    expect(todayLabel(Date.UTC(2026, 11, 14, 15, 30, 0))).toBe("2026년 12월 15일 화요일");
  });
});

describe("bundleOf", () => {
  test("한 곳만 쓴 소식은 펼칠 것이 없다", () => {
    const single = story([article("비건뉴스")]);

    expect(bundleOf(single).rows).toEqual([]);
  });

  test("여러 곳이 쓴 소식은 대표를 뺀 언론사 수만큼 줄이 나온다", () => {
    const bundle = bundleOf(story([article("조선일보"), article("동아일보"), article("연합뉴스")]));

    expect(bundle.unit).toBe("곳");
    expect(bundle.rows.map((a) => a.outlet)).toEqual(["동아일보", "연합뉴스"]);
  });

  test("한 언론사가 여러 번 썼으면 가장 최근 기사 하나만 보여 준다", () => {
    const latest = article("동아일보", "나중 기사", NOW - 1000);
    const earlier = article("동아일보", "먼저 기사", NOW - 2000);

    const bundle = bundleOf(story([article("조선일보"), latest, earlier, article("연합뉴스", "다른 곳", NOW - 3000)]));

    expect(bundle.rows.map((a) => a.title)).toEqual(["나중 기사", "다른 곳"]);
  });

  test("대표 기사를 쓴 언론사의 다른 기사는 곳 수에 넣지 않는다", () => {
    const bundle = bundleOf(
      story([article("매일일보", "제목 하나", NOW), article("매일일보", "제목 둘", NOW - 1000), article("뉴스1", "제목 셋", NOW - 2000)]),
    );

    expect(bundle.unit).toBe("곳");
    expect(bundle.rows.map((a) => a.outlet)).toEqual(["뉴스1"]);
  });

  test("같은 언론사의 기사뿐이면 건으로 세고 모두 보여 준다", () => {
    const bundle = bundleOf(
      story([article("매일일보", "제목 하나", NOW), article("매일일보", "제목 둘", NOW - 1000)]),
    );

    expect(bundle.unit).toBe("건");
    expect(bundle.rows.map((a) => a.title)).toEqual(["제목 둘"]);
  });
});

describe("copyText", () => {
  test("제목과 언론사 아래에 링크를 붙인다", () => {
    const one = article("연합뉴스");

    expect(copyText(one)).toBe(`LG전자, 피지컬 AI 안전 인증 획득 (연합뉴스)\n${one.url}`);
  });
});
