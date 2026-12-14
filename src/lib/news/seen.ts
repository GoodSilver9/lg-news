import type { Story } from "./types";

/** 브라우저에 남기는 '본 기사' id 수의 한도. 회사 하나에 하루 100건쯤이라 일주일치를 넉넉히 담는다. */
export const SEEN_LIMIT = 800;

/**
 * 지난번에 없던 소식의 id를 고른다.
 * 묶인 기사 중 하나라도 본 적이 있으면 이미 본 소식으로 친다. 다른 언론사가 뒤늦게 받아쓴 경우다.
 */
export function findNewStoryIds(stories: readonly Story[], seen: ReadonlySet<string>): string[] {
  return stories
    .filter((story) => story.articles.every((article) => !seen.has(article.id)))
    .map((story) => story.id);
}

/**
 * 갱신으로 '새 소식' 표시가 새로 붙은 줄 수. 갱신 알림에 적는 숫자다.
 * 갱신 뒤에 표시가 붙은 줄 가운데, 갱신 전에는 표시된 줄로 없던 것만 센다.
 * 화면에서 형광펜이 새로 그어지는 줄 수와 같다. 표시된 줄에 기사가 더 붙거나 두 줄이 합쳐진 경우는 세지 않는다.
 */
export function countNewMarks(
  freshBefore: readonly Story[],
  freshAfter: readonly Story[],
  baseline: ReadonlySet<string>,
): number {
  const markedBefore = new Set(findNewStoryIds(freshBefore, baseline));
  return findNewStoryIds(freshAfter, baseline).filter((id) => !markedBefore.has(id)).length;
}

/** 갱신 전 목록 어디에도 없던 기사 수. 새 소식은 없어도 보던 소식에 기사가 더 붙었는지 알릴 때 쓴다. */
export function countNewArticles(before: readonly Story[], freshAfter: readonly Story[]): number {
  const known = new Set(before.flatMap((story) => story.articles.map((article) => article.id)));
  return freshAfter.flatMap((story) => story.articles).filter((article) => !known.has(article.id)).length;
}

/** 지금 보이는 기사를 본 기록에 더한다. 한도를 넘으면 오래된 것부터 버린다. */
export function mergeSeen(
  seen: readonly string[],
  stories: readonly Story[],
  limit: number = SEEN_LIMIT,
): string[] {
  const known = new Set(seen);
  const added = stories
    .flatMap((story) => story.articles.map((article) => article.id))
    .filter((id, index, all) => !known.has(id) && all.indexOf(id) === index);
  return [...seen, ...added].slice(-limit);
}
