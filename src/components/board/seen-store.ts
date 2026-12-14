import { useEffect, useMemo, useSyncExternalStore } from "react";
import { findNewStoryIds, mergeSeen } from "@/lib/news/seen";
import type { Story } from "@/lib/news/types";

const STORAGE_PREFIX = "sosik:seen:";

/** 회사별로, 이번 방문 전에 이미 본 기사 id. 한 번 정하면 화면을 다시 열 때까지 바뀌지 않는다. */
const baselines = new Map<string, ReadonlySet<string>>();

const articleIds = (stories: readonly Story[]): string[] =>
  stories.flatMap((story) => story.articles.map((article) => article.id));

function readStored(companyId: string): string[] | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_PREFIX + companyId);
    if (raw === null) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    const ids = parsed.filter((id): id is string => typeof id === "string");
    // 빈 기록은 없는 것으로 친다. 아무것도 못 받은 날의 기록이 남아 전부 '새 기사'로 뜨는 일을 막는다.
    return ids.length > 0 ? ids : null;
  } catch {
    // 사생활 보호 모드처럼 저장소를 못 쓰는 브라우저에서는 '새 기사' 표시 없이 동작한다.
    return null;
  }
}

function writeStored(companyId: string, ids: readonly string[]): void {
  try {
    window.localStorage.setItem(STORAGE_PREFIX + companyId, JSON.stringify(ids));
  } catch {
    // 저장하지 못해도 화면은 그대로 쓸 수 있다.
  }
}

/** 본 기록은 방문 중에 바뀌지 않으므로 알릴 일이 없다. 서버와 브라우저의 값을 가르는 데만 쓴다. */
const subscribe = (): (() => void) => () => {};

/**
 * 처음 온 브라우저라면 지금 보이는 기사를 모두 본 것으로 친다. 전부 '새 기사'로 뜨지 않게 하려는 것이다.
 * 본 기록도 없고 보이는 기사도 없으면(받아오지 못한 상태) 아직 정하지 않고 null 을 돌려준다.
 */
function getBaseline(companyId: string, current: readonly Story[]): ReadonlySet<string> | null {
  const cached = baselines.get(companyId);
  if (cached) return cached;

  const stored = readStored(companyId);
  if (!stored && current.length === 0) return null;

  const baseline = new Set(stored ?? articleIds(current));
  baselines.set(companyId, baseline);
  return baseline;
}

/** 이번 방문의 본 기록. 아직 정해지지 않았으면 null. 갱신 알림의 건수를 셀 때 쓴다. */
export function peekBaseline(companyId: string): ReadonlySet<string> | null {
  return baselines.get(companyId) ?? null;
}

/** 지금 보이는 기사를 다음 방문 때의 '본 기사'로 남긴다. 보이는 기사가 없으면 아무것도 남기지 않는다. */
function rememberSeen(companyId: string, shown: readonly Story[]): void {
  if (shown.length === 0) return;
  writeStored(companyId, mergeSeen(readStored(companyId) ?? [], shown));
}

/**
 * 지난번 방문 때 없던 소식의 id. 서버에서 그릴 때는 비어 있다.
 * 표시는 이번 방문 내내 남는다. 갱신으로 들어온 소식도 여기에 더해진다.
 */
export function useNewStoryIds(companyId: string, stories: readonly Story[]): ReadonlySet<string> {
  const baseline = useSyncExternalStore(
    subscribe,
    () => getBaseline(companyId, stories),
    () => null,
  );

  // 순서가 중요하다. 위에서 본 기록을 먼저 읽고(그리는 중), 그 뒤에 지금 목록을 기록에 더한다(그린 뒤).
  // 이 순서가 뒤집히면 방금 본 기사까지 '이미 본 것'이 되어 표시가 사라진다.
  useEffect(() => {
    rememberSeen(companyId, stories);
  }, [companyId, stories]);

  return useMemo(
    () => new Set(baseline ? findNewStoryIds(stories, baseline) : []),
    [baseline, stories],
  );
}
