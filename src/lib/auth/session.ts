export const SESSION_COOKIE = "sosik_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;
/** 이보다 짧은 비밀번호는 받지 않는다. 쿠키가 새더라도 비밀번호를 짐작하기 어렵게 하려는 것이다. */
export const MIN_PASSWORD_LENGTH = 12;

const TOKEN_VERSION = "v1";
const EXPIRES_PATTERN = /^\d{1,12}$/;
const encoder = new TextEncoder();

type Env = Readonly<Record<string, string | undefined>>;

/** 화면 잠금 비밀번호. 없거나 12자보다 짧으면 null이다. 잠글지 말지는 readLock 이 정한다. */
export function readSitePassword(env: Env = process.env): string | null {
  const value = env.SITE_PASSWORD?.trim();
  return value && value.length >= MIN_PASSWORD_LENGTH ? value : null;
}

/**
 * 쿠키 서명에 쓰는 값.
 * SESSION_SECRET 이 있으면 함께 쓴다. 그러면 쿠키만으로는 비밀번호를 짐작할 수 없다.
 * 비밀번호나 SESSION_SECRET 을 바꾸면 예전 쿠키는 모두 무효가 된다.
 */
export function readSessionKey(env: Env = process.env): string | null {
  const password = readSitePassword(env);
  if (!password) return null;
  const secret = env.SESSION_SECRET?.trim();
  return secret ? `${secret}:${password}` : password;
}

export type Lock =
  | { readonly kind: "open" }
  | { readonly kind: "locked"; readonly password: string; readonly sessionKey: string }
  | { readonly kind: "misconfigured" };

/**
 * 화면을 잠글지 정한다.
 * SITE_PASSWORD 를 넣지 않으면 잠그지 않는다(open).
 * 넣었는데 12자보다 짧으면 연 채로 두지 않는다. 잠근 채로 두고 고치는 법을 안내한다(misconfigured).
 */
export function readLock(env: Env = process.env): Lock {
  if (!env.SITE_PASSWORD?.trim()) return { kind: "open" };

  const password = readSitePassword(env);
  const sessionKey = readSessionKey(env);
  return password && sessionKey ? { kind: "locked", password, sessionKey } : { kind: "misconfigured" };
}

async function hmacHex(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(message));
  return Array.from(new Uint8Array(signature), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

const sign = (key: string, expiresAt: number): Promise<string> =>
  hmacHex(key, `${TOKEN_VERSION}.${expiresAt}`);

/** 앞에서부터 다른 글자를 찾는 시간 차이로 값을 추측하지 못하게 끝까지 비교한다. */
export function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let difference = 0;
  for (let index = 0; index < a.length; index += 1) {
    difference |= a.charCodeAt(index) ^ b.charCodeAt(index);
  }
  return difference === 0;
}

/** 쿠키에 넣는 값. "만료 시각(초).서명" 꼴이고 30일 뒤에 서버에서도 만료된다. */
export async function createSessionToken(key: string, now: number = Date.now()): Promise<string> {
  const expiresAt = Math.floor(now / 1000) + SESSION_MAX_AGE_SECONDS;
  return `${expiresAt}.${await sign(key, expiresAt)}`;
}

export async function isValidSession(
  token: string | undefined,
  key: string,
  now: number = Date.now(),
): Promise<boolean> {
  if (!token) return false;

  const parts = token.split(".");
  if (parts.length !== 2 || !EXPIRES_PATTERN.test(parts[0])) return false;

  const expiresAt = Number(parts[0]);
  if (expiresAt * 1000 <= now) return false;
  return constantTimeEqual(parts[1], await sign(key, expiresAt));
}

/** 입력과 비밀번호를 같은 길이의 서명으로 바꿔 비교한다. 길이도 새지 않는다. */
export async function passwordMatches(input: string, password: string): Promise<boolean> {
  const [fromInput, fromPassword] = await Promise.all([
    hmacHex(password, input),
    hmacHex(password, password),
  ]);
  return constantTimeEqual(fromInput, fromPassword);
}
