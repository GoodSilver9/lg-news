import type { Story } from "./types";

/** 한국은 서머타임이 없어 UTC+9로 고정해도 된다. 서버가 UTC로 돌아도 같은 결과가 나온다. */
const KST_OFFSET_MS = 9 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export const FRESH_WINDOW_MS = DAY_MS;
export const PAST_WINDOW_MS = 7 * DAY_MS;

export interface KstParts {
  readonly year: number;
  readonly month: number;
  readonly day: number;
  readonly hour: number;
  readonly minute: number;
  /** 0은 일요일 */
  readonly weekday: number;
}

export interface DayGroup {
  /** 한국 날짜. 예: 2026-12-11 */
  readonly dayKey: string;
  readonly stories: readonly Story[];
}

export interface RecencySplit {
  readonly fresh: readonly Story[];
  readonly past: readonly DayGroup[];
}

const pad = (value: number): string => String(value).padStart(2, "0");

export function kstParts(ms: number): KstParts {
  const shifted = new Date(ms + KST_OFFSET_MS);
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate(),
    hour: shifted.getUTCHours(),
    minute: shifted.getUTCMinutes(),
    weekday: shifted.getUTCDay(),
  };
}

export function kstDayKey(ms: number): string {
  const { year, month, day } = kstParts(ms);
  return `${year}-${pad(month)}-${pad(day)}`;
}

export function kstClock(ms: number): string {
  const { hour, minute } = kstParts(ms);
  return `${pad(hour)}:${pad(minute)}`;
}

const newestFirst = (a: Story, b: Story): number => b.latestAt - a.latestAt;

/**
 * 소식을 '새로 올라온 기사'(최근 24시간)와 '지난 기사'(그 이전 7일까지)로 나눈다.
 * 기준은 소식에 가장 최근에 붙은 기사의 시각이다. 한 소식은 한 구역에만 나온다.
 */
export function splitByRecency(stories: readonly Story[], now: number): RecencySplit {
  const freshCutoff = now - FRESH_WINDOW_MS;
  const pastCutoff = now - PAST_WINDOW_MS;

  const fresh = stories.filter((story) => story.latestAt > freshCutoff).sort(newestFirst);
  const older = stories
    .filter((story) => story.latestAt <= freshCutoff && story.latestAt >= pastCutoff)
    .sort(newestFirst);

  const dayKeys = [...new Set(older.map((story) => kstDayKey(story.latestAt)))];
  const past = dayKeys.map((dayKey) => ({
    dayKey,
    stories: older.filter((story) => kstDayKey(story.latestAt) === dayKey),
  }));

  return { fresh, past };
}
