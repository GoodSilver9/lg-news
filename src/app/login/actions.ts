"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  MIN_PASSWORD_LENGTH,
  SESSION_COOKIE,
  SESSION_MAX_AGE_SECONDS,
  createSessionToken,
  passwordMatches,
  readLock,
} from "@/lib/auth/session";
import { clientKeyFrom, createRateLimiter } from "@/lib/rate-limit";

const MAX_PASSWORD_LENGTH = 200;
const LOGIN_ATTEMPTS = 8;
const LOGIN_WINDOW_MS = 10 * 60_000;

export interface LoginState {
  readonly error: string | null;
}

const loginLimiter = createRateLimiter({ limit: LOGIN_ATTEMPTS, windowMs: LOGIN_WINDOW_MS });

/** 로그인 시도를 세는 기준. 보내는 쪽이 꾸밀 수 없는 접속 주소만 쓴다. */
async function clientKey(): Promise<string> {
  return clientKeyFrom(await headers());
}

export async function login(_previous: LoginState, formData: FormData): Promise<LoginState> {
  const lock = readLock();
  // 잠그지 않았으면 잠금 화면을 거칠 일이 없다.
  if (lock.kind === "open") redirect("/");
  if (lock.kind === "misconfigured") {
    return {
      error: `SITE_PASSWORD가 ${MIN_PASSWORD_LENGTH}자보다 짧습니다. ${MIN_PASSWORD_LENGTH}자 이상으로 바꾸세요. 잠금을 쓰지 않으려면 이 변수를 지우세요.`,
    };
  }
  const { password, sessionKey } = lock;

  const key = await clientKey();
  const decision = loginLimiter.check(key);
  if (!decision.allowed) {
    const minutes = Math.ceil(decision.retryAfterMs / 60_000);
    return { error: `여러 번 틀렸습니다. ${minutes}분 뒤에 다시 시도하세요.` };
  }

  const raw = formData.get("password");
  // 환경변수도 앞뒤 공백을 떼고 읽으므로 입력도 같은 방식으로 맞춘다.
  const input = typeof raw === "string" ? raw.trim() : "";
  if (input.length === 0 || input.length > MAX_PASSWORD_LENGTH) {
    return { error: "비밀번호를 입력하세요." };
  }
  if (!(await passwordMatches(input, password))) {
    return { error: "비밀번호가 맞지 않습니다." };
  }

  loginLimiter.reset(key);
  (await cookies()).set(SESSION_COOKIE, await createSessionToken(sessionKey), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
  redirect("/");
}
