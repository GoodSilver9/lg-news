import type { Metadata } from "next";
import { PRODUCT_NAME } from "@/lib/news/companies";
import { LoginForm } from "./LoginForm";
import styles from "./login.module.css";

export const metadata: Metadata = { title: "잠금" };

export default function LoginPage() {
  return (
    <main className={styles.screen}>
      <div className={styles.sheet}>
        <div className={styles.top}>
          <h1 className={styles.brand}>{PRODUCT_NAME}</h1>
          <span className={styles.stamp}>팀 전용</span>
        </div>
        <p className={styles.lead}>팀 비밀번호를 넣으면 기사 목록이 열립니다.</p>
        <LoginForm />
      </div>
    </main>
  );
}
