import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, test } from "vitest";
import { clusterArticles } from "./cluster";
import { parseFeed } from "./google-news";
import type { Article } from "./types";

const HOUR = 60 * 60 * 1000;
const BASE = Date.UTC(2026, 11, 14, 1, 0, 0);
const ALIASES = ["LG전자", "엘지전자"];

const fixture = (name: string) =>
  readFileSync(fileURLToPath(new URL(`./__fixtures__/${name}`, import.meta.url)), "utf8");

let seq = 0;
const article = (title: string, publishedAt = BASE, outlet = "연합뉴스"): Article => {
  seq += 1;
  return {
    id: `a${seq}`,
    title,
    outlet,
    url: `https://news.google.com/rss/articles/a${seq}`,
    publishedAt,
  };
};

describe("clusterArticles", () => {
  test("같은 소식을 다룬 제목을 한 소식으로 묶는다", () => {
    const articles = [
      article("LG전자, 피지컬 AI 글로벌 안전 인증 획득…로봇 상용화 속도"),
      article("LG전자, 피지컬 AI 기술 글로벌 안전 인증 취득", BASE + 60_000),
      article("LG전자, 로봇업계 최초 피지컬 AI 안전 인증 획득", BASE + 120_000),
      article("빈 세탁통 흔들 때 물소리…LG 통돌이 속 염수 밸런서", BASE + 180_000),
    ];

    const stories = clusterArticles(articles, { aliases: ALIASES });

    expect(stories.map((s) => s.articles.length).sort()).toEqual([1, 3]);
  });

  test("회사 이름만 겹치는 제목은 묶지 않는다", () => {
    const articles = [
      article("LG전자, AI 냉각사업 가치 6조원…목표가 25만원 유지"),
      article("LG전자, TV로 보는 예술작품에 인도 컬렉션 35점 추가", BASE + 60_000),
    ];

    const stories = clusterArticles(articles, { aliases: ALIASES });

    expect(stories).toHaveLength(2);
  });

  test("가장 최근 기사가 대표가 되고 기사는 최근 것부터 놓인다", () => {
    const first = article("LG전자, 피지컬 AI 글로벌 안전 인증 획득", BASE);
    const last = article("LG전자, 피지컬 AI 글로벌 안전 인증 획득…로봇 상용화 속도", BASE + 2 * HOUR);
    const middle = article("LG전자 피지컬 AI 글로벌 안전 인증 획득 소식", BASE + HOUR);

    const [story] = clusterArticles([middle, first, last], { aliases: ALIASES });

    expect(story.lead).toEqual(last);
    expect(story.articles.map((a) => a.id)).toEqual([last.id, middle.id, first.id]);
    expect(story.firstAt).toBe(BASE);
    expect(story.latestAt).toBe(BASE + 2 * HOUR);
  });

  test("소식 id는 가장 먼저 나온 기사의 id다", () => {
    const first = article("LG전자, 피지컬 AI 글로벌 안전 인증 획득", BASE);
    const later = article("LG전자, 피지컬 AI 글로벌 안전 인증 획득 발표", BASE + HOUR);

    const [story] = clusterArticles([later, first], { aliases: ALIASES });

    expect(story.id).toBe(first.id);
  });

  test("48시간 넘게 떨어진 기사는 제목이 같아도 묶지 않는다", () => {
    const articles = [
      article("LG전자, 피지컬 AI 글로벌 안전 인증 획득", BASE),
      article("LG전자, 피지컬 AI 글로벌 안전 인증 획득", BASE + 49 * HOUR),
    ];

    const stories = clusterArticles(articles, { aliases: ALIASES });

    expect(stories).toHaveLength(2);
  });

  test("기사가 이어져도 첫 기사에서 48시간이 지나면 새 소식으로 끊는다", () => {
    const title = "LG전자, 피지컬 AI 글로벌 안전 인증 획득";
    const articles = [
      article(title, BASE),
      article(title, BASE + 30 * HOUR),
      article(title, BASE + 60 * HOUR),
    ];

    const stories = clusterArticles(articles, { aliases: ALIASES });

    expect(stories.map((s) => s.articles.length).sort()).toEqual([1, 2]);
  });

  test("소식은 최근 기사가 올라온 순서로 놓인다", () => {
    const older = article("LG전자, AI 냉각사업 가치 6조원…목표가 25만원 유지", BASE);
    const newer = article("LG전자, TV로 보는 예술작품에 인도 컬렉션 35점 추가", BASE + HOUR);

    const stories = clusterArticles([older, newer], { aliases: ALIASES });

    expect(stories.map((s) => s.lead.id)).toEqual([newer.id, older.id]);
  });

  test("말머리와 따옴표가 달라도 같은 소식으로 본다", () => {
    const articles = [
      article("[포토] LG전자, 피지컬 AI 로봇 기술 글로벌 안전 인증 획득"),
      article("LG전자, ‘피지컬 AI’ 로봇 기술 글로벌 안전 인증 획득(종합)", BASE + 60_000),
    ];

    const stories = clusterArticles(articles, { aliases: ALIASES });

    expect(stories).toHaveLength(1);
  });

  test("입력 배열을 바꾸지 않는다", () => {
    const articles = [
      article("LG전자, TV로 보는 예술작품에 인도 컬렉션 35점 추가", BASE + HOUR),
      article("LG전자, AI 냉각사업 가치 6조원…목표가 25만원 유지", BASE),
    ];
    const before = articles.map((a) => a.id);

    clusterArticles(articles, { aliases: ALIASES });

    expect(articles.map((a) => a.id)).toEqual(before);
  });

  test("기사가 없으면 소식도 없다", () => {
    expect(clusterArticles([], { aliases: ALIASES })).toEqual([]);
  });

  describe("실제 표본", () => {
    const articles = parseFeed(fixture("lg-1d.xml"));
    const stories = clusterArticles(articles, { aliases: ALIASES });
    const biggest = [...stories].sort((a, b) => b.articles.length - a.articles.length)[0];

    test("기사를 빠뜨리거나 두 번 넣지 않는다", () => {
      const ids = stories.flatMap((s) => s.articles.map((a) => a.id));

      expect(ids).toHaveLength(articles.length);
      expect(new Set(ids).size).toBe(articles.length);
    });

    test("로봇 안전 인증 소식이 30건 넘게 한 소식으로 묶인다", () => {
      expect(biggest.articles.length).toBeGreaterThan(30);
    });

    test("가장 큰 묶음에는 인증 소식만 들어 있다", () => {
      const offTopic = biggest.articles.filter((a) => !/인증|안전성|UL/.test(a.title));

      expect(offTopic.map((a) => a.title)).toEqual([]);
    });

    test("세탁기 기사는 다른 소식에 섞이지 않는다", () => {
      const washer = stories.find((s) => s.articles.some((a) => a.title.includes("통돌이")));

      expect(washer?.articles).toHaveLength(1);
    });

    test("소식 수가 기사 수의 절반보다 적다", () => {
      expect(stories.length).toBeLessThan(articles.length / 2);
    });
  });
});
