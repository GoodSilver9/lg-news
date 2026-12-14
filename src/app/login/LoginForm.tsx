"use client";

import { useActionState } from "react";
import { login } from "./actions";
import type { LoginState } from "./actions";
import styles from "./login.module.css";

const INITIAL_STATE: LoginState = { error: null };

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(login, INITIAL_STATE);

  return (
    <form action={formAction} className={styles.form}>
      <label htmlFor="password" className={styles.label}>
        비밀번호
      </label>
      <input
        id="password"
        name="password"
        type="password"
        className={styles.input}
        autoComplete="current-password"
        autoFocus
        required
        maxLength={200}
        aria-invalid={state.error ? true : undefined}
        aria-describedby="password-error"
      />
      <p id="password-error" className={styles.error} role="alert">
        {state.error}
      </p>
      <button type="submit" className={styles.submit} aria-busy={isPending}>
        {isPending ? "확인하는 중" : "열기"}
      </button>
    </form>
  );
}
