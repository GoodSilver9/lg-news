import { kstClock, kstParts } from "./recency";
import type { Article, Story } from "./types";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"] as const;
/** 날짜 도장에 찍는 요일 한자 */
const WEEKDAY_MARKS = ["日", "月", "火", "水", "木", "金", "土"] as const;
const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;
const KST_OFFSET_MS = 9 * HOUR_MS;

/** 한국 날짜 기준으로 며칠째인지. 두 시각의 날짜 차이를 셀 때 쓴다. */
const kstDayIndex = (ms: number): number => Math.floor((ms + KST_OFFSET_MS) / DAY_MS);

/** 오늘이면 "10:06", 어제면 "어제 17:54", 그보다 앞이면 "12일 18:02". */
export function timeLabel(ms: number, now: number): string {
  const daysAgo = kstDayIndex(now) - kstDayIndex(ms);
  if (daysAgo <= 0) return kstClock(ms);
  if (daysAgo === 1) return `어제 ${kstClock(ms)}`;
  return `${kstParts(ms).day}일 ${kstClock(ms)}`;
}

/** "방금", "12분 전", "3시간 전", "2일 전". */
export function agoLabel(ms: number, now: number): string {
  const elapsed = now - ms;
  if (elapsed < MINUTE_MS) return "방금";
  if (elapsed < HOUR_MS) return `${Math.floor(elapsed / MINUTE_MS)}분 전`;
  if (elapsed < DAY_MS) return `${Math.floor(elapsed / HOUR_MS)}시간 전`;
  return `${Math.floor(elapsed / DAY_MS)}일 전`;
}

const weekdayIndex = (dayKey: string): number => {
  const [year, month, day] = dayKey.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
};

/** "2026-12-11" 을 "12월 11일 금요일" 로 바꾼다. */
export function dayHeading(dayKey: string): string {
  const [, month, day] = dayKey.split("-").map(Number);
  return `${month}월 ${day}일 ${weekdayName(dayKey)}`;
}

/** "2026-12-11" 을 "금요일" 로 바꾼다. */
export function weekdayName(dayKey: string): string {
  return `${WEEKDAYS[weekdayIndex(dayKey)]}요일`;
}

/** 날짜 도장에 찍는 글. "2026-12-11" 을 "2026.12.11 金" 으로 바꾼다. */
export function stampLabel(dayKey: string): string {
  return `${dayKey.split("-").join(".")} ${WEEKDAY_MARKS[weekdayIndex(dayKey)]}`;
}

/** 화면 위쪽에 적는 오늘 날짜. "2026년 12월 14일 월요일". */
export function todayLabel(now: number): string {
  const { year, month, day, weekday } = kstParts(now);
  return `${year}년 ${month}월 ${day}일 ${WEEKDAYS[weekday]}요일`;
}

export interface Bundle {
  /** 대표 기사 말고 펼쳐서 보여 줄 기사 */
  readonly rows: readonly Article[];
  /** rows 를 세는 말. 다른 언론사가 썼으면 "곳", 같은 언론사의 다른 기사뿐이면 "건". */
  readonly unit: "곳" | "건";
}

/**
 * 소식을 펼쳤을 때 보여 줄 기사.
 * 다른 언론사가 쓴 기사가 있으면 언론사마다 가장 최근 것 하나씩만 보여 준다.
 * 그래야 "외 73곳"이라는 숫자와 펼친 줄 수가 같다.
 */
export function bundleOf(story: Story): Bundle {
  const others = story.articles.filter((article) => article.id !== story.lead.id);
  const byOutlet = new Map<string, Article>();
  for (const article of others) {
    if (article.outlet === story.lead.outlet) continue;
    if (!byOutlet.has(article.outlet)) byOutlet.set(article.outlet, article);
  }

  if (byOutlet.size > 0) return { rows: [...byOutlet.values()], unit: "곳" };
  return { rows: others, unit: "건" };
}

/** 보고서나 메신저에 붙여 넣을 글. */
export function copyText(article: Article): string {
  return `${article.title} (${article.outlet})\n${article.url}`;
}
