import { describe, expect, test } from "vitest";
import { countNewArticles, countNewMarks, findNewStoryIds, mergeSeen } from "./seen";
import type { Article, Story } from "./types";

const article = (id: string): Article => ({
  id,
  title: `기사 ${id}`,
  outlet: "연합뉴스",
  url: `https://news.google.com/rss/articles/${id}`,
  publishedAt: 0,
});

const story = (...ids: string[]): Story => {
  const articles = ids.map(article);
  return { id: ids[ids.length - 1], lead: articles[0], articles, firstAt: 0, latestAt: 0 };
};

describe("findNewStoryIds", () => {
  test("기사 중 하나도 본 적 없는 소식만 새 소식이다", () => {
    const stories = [story("a1"), story("b2", "b1"), story("c1")];

    const fresh = findNewStoryIds(stories, new Set(["a1", "b1"]));

    expect(fresh).toEqual(["c1"]);
  });

  test("본 소식에 다른 언론사 기사가 붙어도 새 소식으로 보지 않는다", () => {
    const grown = story("b3", "b2", "b1");

    expect(findNewStoryIds([grown], new Set(["b1"]))).toEqual([]);
  });

  test("본 기록이 비어 있으면 모든 소식이 새 소식이다", () => {
    expect(findNewStoryIds([story("a1"), story("b1")], new Set())).toEqual(["a1", "b1"]);
  });
});

describe("countNewMarks", () => {
  const baseline = new Set(["old1", "old2"]);

  test("본 적 없는 기사로 된 소식이 들어오면 그 수를 센다", () => {
    const before = [story("old1")];
    const after = [story("n1"), story("n2"), story("old1")];

    expect(countNewMarks(before, after, baseline)).toBe(2);
  });

  test("이미 표시가 붙어 있던 소식은 다시 세지 않는다", () => {
    const before = [story("n1"), story("old1")];
    const after = [story("n2"), story("n1"), story("old1")];

    expect(countNewMarks(before, after, baseline)).toBe(1);
  });

  test("표시된 소식에 기사가 더 붙어도 새로 센 것으로 치지 않는다", () => {
    const before = [story("n1")];
    const after = [story("n2", "n1")];

    expect(countNewMarks(before, after, baseline)).toBe(0);
  });

  test("표시된 두 소식이 하나로 합쳐지면 세지 않는다", () => {
    const before = [story("n1"), story("n2")];
    const after = [story("n2", "n1")];

    expect(countNewMarks(before, after, baseline)).toBe(0);
  });

  test("본 기사와 묶여 있던 기사가 따로 떨어져 표시가 붙으면 센다", () => {
    const before = [story("n1", "old1")];
    const after = [story("n1"), story("old1")];

    expect(countNewMarks(before, after, baseline)).toBe(1);
  });

  test("표시된 소식이 둘로 갈라지면 새로 생긴 줄만 센다", () => {
    const before = [story("n2", "n1")];
    const after = [story("n2"), story("n1")];

    expect(countNewMarks(before, after, baseline)).toBe(1);
  });

  test("본 기사만 들어온 갱신은 0건이다", () => {
    expect(countNewMarks([story("old1")], [story("old2"), story("old1")], baseline)).toBe(0);
  });
});

describe("countNewArticles", () => {
  test("갱신 전 목록에 없던 기사만 센다", () => {
    const before = [story("a2", "a1"), story("b1")];
    const after = [story("a3", "a2", "a1"), story("c1"), story("b1")];

    expect(countNewArticles(before, after)).toBe(2);
  });

  test("묶음만 달라지고 기사는 같으면 0건이다", () => {
    const before = [story("a2", "a1")];
    const after = [story("a2"), story("a1")];

    expect(countNewArticles(before, after)).toBe(0);
  });
});

describe("mergeSeen", () => {
  test("지금 보이는 기사 id를 본 기록 뒤에 붙인다", () => {
    expect(mergeSeen(["a1"], [story("b2", "b1")])).toEqual(["a1", "b2", "b1"]);
  });

  test("이미 있는 id는 다시 넣지 않는다", () => {
    expect(mergeSeen(["a1", "b1"], [story("b2", "b1"), story("a1")])).toEqual(["a1", "b1", "b2"]);
  });

  test("한도를 넘으면 오래된 것부터 버린다", () => {
    expect(mergeSeen(["a1", "a2", "a3"], [story("b1")], 3)).toEqual(["a2", "a3", "b1"]);
  });

  test("받은 배열을 바꾸지 않는다", () => {
    const seen = ["a1"];

    mergeSeen(seen, [story("b1")]);

    expect(seen).toEqual(["a1"]);
  });
});
