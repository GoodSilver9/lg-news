import { describe, expect, test } from "vitest";
import { clientKeyFrom, createCooldown, createRateLimiter } from "./rate-limit";

const clock = (start = 1_000_000) => {
  let current = start;
  return { now: () => current, advance: (ms: number) => (current += ms) };
};

describe("clientKeyFrom", () => {
  const headersOf = (values: Record<string, string>) => ({
    get: (name: string) => values[name] ?? null,
  });

  test("플랫폼이 넣은 x-real-ip 를 쓴다", () => {
    expect(clientKeyFrom(headersOf({ "x-real-ip": "203.0.113.7" }))).toBe("203.0.113.7");
  });

  test("보내는 쪽이 x-forwarded-for 를 꾸며도 x-real-ip 가 이긴다", () => {
    const headers = headersOf({ "x-real-ip": "203.0.113.7", "x-forwarded-for": "1.1.1.1, 203.0.113.7" });

    expect(clientKeyFrom(headers)).toBe("203.0.113.7");
  });

  test("x-real-ip 가 없으면 x-vercel-forwarded-for 를 쓴다", () => {
    expect(clientKeyFrom(headersOf({ "x-vercel-forwarded-for": "198.51.100.4" }))).toBe("198.51.100.4");
  });

  test("x-forwarded-for 만 있으면 맨 오른쪽 값을 쓴다", () => {
    const headers = headersOf({ "x-forwarded-for": "1.1.1.1, 2.2.2.2 , 198.51.100.9" });

    expect(clientKeyFrom(headers)).toBe("198.51.100.9");
  });

  test("맨 왼쪽 값을 바꿔 가며 보내도 같은 이름으로 센다", () => {
    const first = clientKeyFrom(headersOf({ "x-forwarded-for": "9.9.9.1, 198.51.100.9" }));
    const second = clientKeyFrom(headersOf({ "x-forwarded-for": "9.9.9.2, 198.51.100.9" }));

    expect(first).toBe(second);
  });

  test("아무 헤더도 없으면 unknown 으로 묶는다", () => {
    expect(clientKeyFrom(headersOf({}))).toBe("unknown");
    expect(clientKeyFrom(headersOf({ "x-forwarded-for": " , " }))).toBe("unknown");
  });
});

describe("createCooldown", () => {
  test("시작하지 않은 이름은 바로 해도 된다", () => {
    expect(createCooldown(clock().now).remainingMs("lg-electronics")).toBe(0);
  });

  test("시작하면 남은 시간을 알려 준다", () => {
    const time = clock();
    const cooldown = createCooldown(time.now);
    cooldown.start("lg-electronics", 60_000);
    time.advance(15_000);

    expect(cooldown.remainingMs("lg-electronics")).toBe(45_000);
  });

  test("시간이 지나면 다시 해도 된다", () => {
    const time = clock();
    const cooldown = createCooldown(time.now);
    cooldown.start("lg-electronics", 60_000);
    time.advance(60_000);

    expect(cooldown.remainingMs("lg-electronics")).toBe(0);
  });

  test("다시 시작하면 새 시간으로 바뀐다", () => {
    const time = clock();
    const cooldown = createCooldown(time.now);
    cooldown.start("lg-electronics", 60_000);
    cooldown.start("lg-electronics", 15_000);

    expect(cooldown.remainingMs("lg-electronics")).toBe(15_000);
  });

  test("이름이 다르면 따로 센다", () => {
    const cooldown = createCooldown(clock().now);
    cooldown.start("lg-electronics", 60_000);

    expect(cooldown.remainingMs("sk-hynix")).toBe(0);
  });
});

describe("createRateLimiter", () => {
  test("정해진 횟수까지는 허용한다", () => {
    const limiter = createRateLimiter({ limit: 3, windowMs: 60_000, now: clock().now });

    expect([limiter.check("a"), limiter.check("a"), limiter.check("a")].map((d) => d.allowed)).toEqual([
      true,
      true,
      true,
    ]);
  });

  test("횟수를 넘기면 막고 남은 시간을 알려 준다", () => {
    const time = clock();
    const limiter = createRateLimiter({ limit: 1, windowMs: 60_000, now: time.now });
    limiter.check("a");
    time.advance(15_000);

    const decision = limiter.check("a");

    expect(decision).toEqual({ allowed: false, retryAfterMs: 45_000 });
  });

  test("시간이 지나면 다시 허용한다", () => {
    const time = clock();
    const limiter = createRateLimiter({ limit: 1, windowMs: 60_000, now: time.now });
    limiter.check("a");
    time.advance(60_000);

    expect(limiter.check("a").allowed).toBe(true);
  });

  test("이름이 다르면 따로 센다", () => {
    const limiter = createRateLimiter({ limit: 1, windowMs: 60_000, now: clock().now });
    limiter.check("lg-electronics");

    expect(limiter.check("sk-hynix").allowed).toBe(true);
  });

  test("reset 하면 바로 다시 허용한다", () => {
    const limiter = createRateLimiter({ limit: 1, windowMs: 60_000, now: clock().now });
    limiter.check("a");
    limiter.reset("a");

    expect(limiter.check("a").allowed).toBe(true);
  });

  test("이름이 너무 많이 쌓이면 시간이 지난 것부터 지운다", () => {
    const time = clock();
    const limiter = createRateLimiter({ limit: 1, windowMs: 60_000, now: time.now, maxKeys: 2 });
    limiter.check("old-1");
    limiter.check("old-2");
    time.advance(61_000);
    limiter.check("new-1");

    expect(limiter.size()).toBe(1);
  });
});
