import type { Article, Story } from "./types";

/** 이 값 이상으로 제목이 겹치면 같은 소식으로 본다. 잘못 묶기보다 덜 묶는 쪽으로 잡은 값이다. */
const DEFAULT_THRESHOLD = 0.4;
/** 소식의 첫 기사에서 이 시간보다 뒤에 나온 기사는 제목이 같아도 다른 소식으로 본다. */
const DEFAULT_WINDOW_MS = 48 * 60 * 60 * 1000;
/** [포토], (종합) 같은 말머리 */
const TAG_PATTERN = /\[[^\]]{1,12}\]|\([^)]{1,12}\)/g;
const NON_WORD_PATTERN = /[^0-9a-z가-힣]+/g;
const LATIN_OR_DIGITS = /^[0-9a-z]+$/;

export interface ClusterOptions {
  /** 제목을 비교할 때 빼는 회사 표기. 모든 제목에 들어 있어 구별에 도움이 되지 않는다. */
  readonly aliases: readonly string[];
  readonly threshold?: number;
  readonly windowMs?: number;
}

interface Member {
  readonly article: Article;
  readonly grams: ReadonlySet<string>;
}

type Cluster = readonly Member[];

/** 제목을 비교용 조각으로 바꾼다. 한글은 두 글자씩, 영문과 숫자는 낱말째로 쓴다. */
export function titleGrams(title: string, aliases: readonly string[]): ReadonlySet<string> {
  const withoutAliases = aliases.reduce(
    (text, alias) => text.split(alias.toLowerCase()).join(" "),
    title.toLowerCase().replace(TAG_PATTERN, " "),
  );
  const words = withoutAliases.replace(NON_WORD_PATTERN, " ").split(" ");

  return new Set(
    words.flatMap((word) => {
      if (word.length < 2) return [];
      if (LATIN_OR_DIGITS.test(word)) return [word];
      return Array.from({ length: word.length - 1 }, (_, index) => word.slice(index, index + 2));
    }),
  );
}

export function diceSimilarity(a: ReadonlySet<string>, b: ReadonlySet<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  const [small, large] = a.size <= b.size ? [a, b] : [b, a];
  const shared = [...small].filter((gram) => large.has(gram)).length;
  return (2 * shared) / (a.size + b.size);
}

/** 묶음의 첫 기사 시각. 여기서부터 잰다. 마지막 기사부터 재면 묶음이 며칠씩 이어 붙는다. */
const firstAt = (cluster: Cluster): number => cluster[0].article.publishedAt;

const similarityTo = (cluster: Cluster, grams: ReadonlySet<string>): number =>
  cluster.reduce((best, member) => Math.max(best, diceSimilarity(member.grams, grams)), 0);

function findBestCluster(
  clusters: readonly Cluster[],
  member: Member,
  threshold: number,
  windowMs: number,
): number {
  return clusters.reduce(
    (best, cluster, index) => {
      if (member.article.publishedAt - firstAt(cluster) > windowMs) return best;
      const score = similarityTo(cluster, member.grams);
      return score >= threshold && score > best.score ? { index, score } : best;
    },
    { index: -1, score: 0 },
  ).index;
}

function toStory(cluster: Cluster): Story {
  const oldestFirst = cluster.map((member) => member.article);
  const newestFirst = [...oldestFirst].reverse();
  return {
    id: oldestFirst[0].id,
    lead: newestFirst[0],
    articles: newestFirst,
    firstAt: oldestFirst[0].publishedAt,
    latestAt: newestFirst[0].publishedAt,
  };
}

/**
 * 같은 소식을 다룬 기사를 묶는다.
 * 오래된 기사부터 보면서 제목이 가장 많이 겹치는 묶음에 넣고, 겹치는 묶음이 없으면 새 소식으로 둔다.
 */
export function clusterArticles(articles: readonly Article[], options: ClusterOptions): Story[] {
  const threshold = options.threshold ?? DEFAULT_THRESHOLD;
  const windowMs = options.windowMs ?? DEFAULT_WINDOW_MS;

  const oldestFirst = [...articles].sort(
    (a, b) => a.publishedAt - b.publishedAt || a.id.localeCompare(b.id),
  );

  const clusters = oldestFirst.reduce<readonly Cluster[]>((acc, article) => {
    const member: Member = { article, grams: titleGrams(article.title, options.aliases) };
    const target = findBestCluster(acc, member, threshold, windowMs);
    if (target === -1) return [...acc, [member]];
    return acc.map((cluster, index) => (index === target ? [...cluster, member] : cluster));
  }, []);

  return clusters.map(toStory).sort((a, b) => b.latestAt - a.latestAt || a.id.localeCompare(b.id));
}
