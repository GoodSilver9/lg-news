import { describe, expect, test } from "vitest";
import {
  SESSION_MAX_AGE_SECONDS,
  constantTimeEqual,
  createSessionToken,
  isValidSession,
  passwordMatches,
  readLock,
  readSessionKey,
  readSitePassword,
} from "./session";

const PASSWORD = "team-pass-2026";
const OTHER_PASSWORD = "other-pass-2027";
const NOW = Date.UTC(2026, 11, 14, 1, 34, 0);
const DAY_MS = 24 * 60 * 60 * 1000;

describe("readSitePassword", () => {
  test("환경변수에 적힌 비밀번호를 읽는다", () => {
    expect(readSitePassword({ SITE_PASSWORD: PASSWORD })).toBe(PASSWORD);
  });

  test("앞뒤 공백은 떼어 낸다", () => {
    expect(readSitePassword({ SITE_PASSWORD: `  ${PASSWORD}\n` })).toBe(PASSWORD);
  });

  test("비어 있거나 없으면 null을 돌려준다", () => {
    expect(readSitePassword({ SITE_PASSWORD: "   " })).toBeNull();
    expect(readSitePassword({})).toBeNull();
  });

  test("12자보다 짧은 비밀번호는 받지 않는다", () => {
    expect(readSitePassword({ SITE_PASSWORD: "short-pw-11" })).toBeNull();
    expect(readSitePassword({ SITE_PASSWORD: "exactly-12ch" })).toBe("exactly-12ch");
  });
});

describe("readSessionKey", () => {
  test("SESSION_SECRET 이 없으면 비밀번호로 서명한다", () => {
    expect(readSessionKey({ SITE_PASSWORD: PASSWORD })).toBe(PASSWORD);
  });

  test("SESSION_SECRET 이 있으면 비밀번호와 함께 쓴다", () => {
    const key = readSessionKey({ SITE_PASSWORD: PASSWORD, SESSION_SECRET: "random-secret" });

    expect(key).toBe(`random-secret:${PASSWORD}`);
  });

  test("비밀번호가 없으면 서명 값도 없다", () => {
    expect(readSessionKey({ SESSION_SECRET: "random-secret" })).toBeNull();
  });
});

describe("readLock", () => {
  test("비밀번호를 넣지 않으면 잠그지 않는다", () => {
    expect(readLock({})).toEqual({ kind: "open" });
    expect(readLock({ SITE_PASSWORD: "   " })).toEqual({ kind: "open" });
  });

  test("12자 이상의 비밀번호를 넣으면 그 비밀번호로 잠근다", () => {
    expect(readLock({ SITE_PASSWORD: PASSWORD })).toEqual({
      kind: "locked",
      password: PASSWORD,
      sessionKey: PASSWORD,
    });
  });

  test("12자보다 짧은 값은 없는 것으로 치고 잠그지 않는다", () => {
    expect(readLock({ SITE_PASSWORD: "short-pw-11" })).toEqual({ kind: "open" });
    expect(readLock({ SITE_PASSWORD: "1234" })).toEqual({ kind: "open" });
  });

  test("SESSION_SECRET 만 있고 비밀번호가 없으면 잠그지 않는다", () => {
    expect(readLock({ SESSION_SECRET: "random-secret" })).toEqual({ kind: "open" });
  });
});

describe("constantTimeEqual", () => {
  test("같은 문자열이면 참이다", () => {
    expect(constantTimeEqual("abcdef", "abcdef")).toBe(true);
  });

  test("한 글자만 달라도 거짓이다", () => {
    expect(constantTimeEqual("abcdef", "abcdeg")).toBe(false);
  });

  test("길이가 다르면 거짓이다", () => {
    expect(constantTimeEqual("abc", "abcd")).toBe(false);
  });
});

describe("세션 토큰", () => {
  test("만료 시각과 64자리 서명으로 이루어지고 비밀번호를 담지 않는다", async () => {
    const token = await createSessionToken(PASSWORD, NOW);

    expect(token).toMatch(/^\d+\.[0-9a-f]{64}$/);
    expect(token).not.toContain(PASSWORD);
    expect(Number(token.split(".")[0])).toBe(Math.floor(NOW / 1000) + SESSION_MAX_AGE_SECONDS);
  });

  test("지금 비밀번호로 만든 토큰은 통한다", async () => {
    const token = await createSessionToken(PASSWORD, NOW);

    expect(await isValidSession(token, PASSWORD, NOW + DAY_MS)).toBe(true);
  });

  test("30일이 지나면 통하지 않는다", async () => {
    const token = await createSessionToken(PASSWORD, NOW);

    expect(await isValidSession(token, PASSWORD, NOW + 29 * DAY_MS)).toBe(true);
    expect(await isValidSession(token, PASSWORD, NOW + 31 * DAY_MS)).toBe(false);
  });

  test("비밀번호가 바뀌면 예전 토큰은 통하지 않는다", async () => {
    const oldToken = await createSessionToken(PASSWORD, NOW);

    expect(await isValidSession(oldToken, OTHER_PASSWORD, NOW)).toBe(false);
  });

  test("만료 시각을 뒤로 고친 토큰은 통하지 않는다", async () => {
    const [expiresAt, signature] = (await createSessionToken(PASSWORD, NOW)).split(".");
    const extended = `${Number(expiresAt) + 365 * 24 * 60 * 60}.${signature}`;

    expect(await isValidSession(extended, PASSWORD, NOW)).toBe(false);
  });

  test("토큰이 없거나 모양이 다르면 통하지 않는다", async () => {
    expect(await isValidSession(undefined, PASSWORD, NOW)).toBe(false);
    expect(await isValidSession("", PASSWORD, NOW)).toBe(false);
    expect(await isValidSession("not-a-token", PASSWORD, NOW)).toBe(false);
    expect(await isValidSession("abc.def", PASSWORD, NOW)).toBe(false);
    expect(await isValidSession("1.2.3", PASSWORD, NOW)).toBe(false);
  });
});

describe("passwordMatches", () => {
  test("입력이 비밀번호와 같으면 참이다", async () => {
    expect(await passwordMatches(PASSWORD, PASSWORD)).toBe(true);
  });

  test("입력이 다르면 거짓이다", async () => {
    expect(await passwordMatches(OTHER_PASSWORD, PASSWORD)).toBe(false);
    expect(await passwordMatches("", PASSWORD)).toBe(false);
    expect(await passwordMatches(`${PASSWORD}-and-more`, PASSWORD)).toBe(false);
  });
});
