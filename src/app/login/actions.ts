"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  MIN_PASSWORD_LENGTH,
  SESSION_COOKIE,
  SESSION_MAX_AGE_SECONDS,
  createSessionToken,
  passwordMatches,
  readSessionKey,
  readSitePassword,
} from "@/lib/auth/session";
import { createRateLimiter } from "@/lib/rate-limit";

const MAX_PASSWORD_LENGTH = 200;
const LOGIN_ATTEMPTS = 8;
const LOGIN_WINDOW_MS = 10 * 60_000;

export interface LoginState {
  readonly error: string | null;
}

const loginLimiter = createRateLimiter({ limit: LOGIN_ATTEMPTS, windowMs: LOGIN_WINDOW_MS });

async function clientKey(): Promise<string> {
  const forwarded = (await headers()).get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || "unknown";
}

export async function login(_previous: LoginState, formData: FormData): Promise<LoginState> {
  const password = readSitePassword();
  const sessionKey = readSessionKey();
  if (!password || !sessionKey) {
    return {
      error: `비밀번호가 설정되지 않았거나 ${MIN_PASSWORD_LENGTH}자보다 짧습니다. 관리자에게 SITE_PASSWORD 설정을 요청하세요.`,
    };
  }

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
