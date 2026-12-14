import Link from "next/link";
import { MAIN_COMPANY, PRODUCT_NAME } from "@/lib/news/companies";
import styles from "./login/login.module.css";

export default function NotFound() {
  return (
    <main className={styles.screen}>
      <div className={styles.sheet}>
        <p className={styles.brand}>{PRODUCT_NAME}</p>
        <h1 className={styles.lead}>없는 주소입니다.</h1>
        <Link href="/" className={`${styles.submit} ${styles.standalone}`}>
          {MAIN_COMPANY.name} 기사로 가기
        </Link>
      </div>
    </main>
  );
}
