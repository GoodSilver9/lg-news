import { describe, expect, test } from "vitest";
import { kstClock, kstDayKey, kstParts, splitByRecency } from "./recency";
import type { Article, Story } from "./types";

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
/** 2026-12-14 10:34 한국 시각 */
const NOW = Date.UTC(2026, 11, 14, 1, 34, 0);

let seq = 0;
const story = (latestAt: number, firstAt = latestAt): Story => {
  seq += 1;
  const lead: Article = {
    id: `s${seq}`,
    title: `소식 ${seq}`,
    outlet: "연합뉴스",
    url: `https://news.google.com/rss/articles/s${seq}`,
    publishedAt: latestAt,
  };
  return { id: lead.id, lead, articles: [lead], firstAt, latestAt };
};

describe("한국 시각 변환", () => {
  test("UTC 15:30은 한국 날짜로 다음 날 00:30이다", () => {
    const ms = Date.UTC(2026, 11, 13, 15, 30, 0);

    expect(kstDayKey(ms)).toBe("2026-12-14");
    expect(kstClock(ms)).toBe("00:30");
  });

  test("UTC 14:59는 한국 날짜로 같은 날 23:59다", () => {
    const ms = Date.UTC(2026, 11, 13, 14, 59, 0);

    expect(kstDayKey(ms)).toBe("2026-12-13");
    expect(kstClock(ms)).toBe("23:59");
  });

  test("요일을 한국 날짜 기준으로 돌려준다", () => {
    // 2026-12-14는 월요일
    expect(kstParts(Date.UTC(2026, 11, 13, 15, 30, 0)).weekday).toBe(1);
    expect(kstParts(Date.UTC(2026, 11, 13, 14, 59, 0)).weekday).toBe(0);
  });

  test("해가 바뀌는 날도 한국 날짜로 읽는다", () => {
    expect(kstDayKey(Date.UTC(2026, 11, 31, 15, 0, 0))).toBe("2027-01-01");
  });
});

describe("splitByRecency", () => {
  test("최근 24시간 안에 올라온 소식은 새로 올라온 기사로 간다", () => {
    const recent = story(NOW - HOUR);
    const edge = story(NOW - DAY + 60_000);

    const { fresh, past } = splitByRecency([recent, edge], NOW);

    expect(fresh.map((s) => s.id)).toEqual([recent.id, edge.id]);
    expect(past).toEqual([]);
  });

  test("24시간이 지난 소식은 지난 기사로 간다", () => {
    const old = story(NOW - DAY - 60_000);

    const { fresh, past } = splitByRecency([old], NOW);

    expect(fresh).toEqual([]);
    expect(past.flatMap((g) => g.stories.map((s) => s.id))).toEqual([old.id]);
  });

  test("처음 보도가 오래됐어도 오늘 새 기사가 붙으면 새로 올라온 기사다", () => {
    const revived = story(NOW - HOUR, NOW - 3 * DAY);

    const { fresh } = splitByRecency([revived], NOW);

    expect(fresh.map((s) => s.id)).toEqual([revived.id]);
  });

  test("같은 소식이 두 구역에 함께 나오지 않는다", () => {
    const stories = [story(NOW - HOUR), story(NOW - 2 * DAY), story(NOW - 30 * HOUR)];

    const { fresh, past } = splitByRecency(stories, NOW);
    const ids = [...fresh, ...past.flatMap((g) => g.stories)].map((s) => s.id);

    expect(ids).toHaveLength(3);
    expect(new Set(ids).size).toBe(3);
  });

  test("지난 기사는 한국 날짜별로 묶이고 최근 날짜가 먼저 온다", () => {
    const dec12Evening = story(Date.UTC(2026, 11, 12, 9, 2, 0)); // 12일 18:02
    const dec11Morning = story(Date.UTC(2026, 11, 11, 2, 1, 0)); // 11일 11:01
    const dec11Evening = story(Date.UTC(2026, 11, 11, 10, 24, 0)); // 11일 19:24

    const { past } = splitByRecency([dec11Morning, dec12Evening, dec11Evening], NOW);

    expect(past.map((g) => g.dayKey)).toEqual(["2026-12-12", "2026-12-11"]);
    expect(past[1].stories.map((s) => s.id)).toEqual([dec11Evening.id, dec11Morning.id]);
  });

  test("자정을 30분 넘긴 기사는 한국 날짜의 새 날에 묶인다", () => {
    // UTC로는 11일 15:30이지만 한국에서는 12일 00:30이다
    const justAfterMidnight = story(Date.UTC(2026, 11, 11, 15, 30, 0));

    const { past } = splitByRecency([justAfterMidnight], NOW);

    expect(past.map((g) => g.dayKey)).toEqual(["2026-12-12"]);
  });

  test("새로 올라온 기사는 최근 것이 먼저 온다", () => {
    const earlier = story(NOW - 3 * HOUR);
    const later = story(NOW - HOUR);

    const { fresh } = splitByRecency([earlier, later], NOW);

    expect(fresh.map((s) => s.id)).toEqual([later.id, earlier.id]);
  });

  test("7일보다 오래된 소식은 싣지 않는다", () => {
    const ancient = story(NOW - 8 * DAY);
    const withinWeek = story(NOW - 6 * DAY);

    const { past } = splitByRecency([ancient, withinWeek], NOW);

    expect(past.flatMap((g) => g.stories.map((s) => s.id))).toEqual([withinWeek.id]);
  });

  test("시계가 조금 앞선 기사도 새로 올라온 기사로 본다", () => {
    const ahead = story(NOW + 5 * 60_000);

    const { fresh } = splitByRecency([ahead], NOW);

    expect(fresh.map((s) => s.id)).toEqual([ahead.id]);
  });
});
