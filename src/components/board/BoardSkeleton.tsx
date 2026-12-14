import { PRODUCT_NAME } from "@/lib/news/companies";
import styles from "./board.module.css";

const ROWS = [0, 1, 2, 3, 4, 5];

/** 기사를 기다리는 동안 보이는 틀. 실제 화면과 같은 자리에 같은 크기로 둔다. */
export function BoardSkeleton() {
  return (
    <div className={styles.frame} aria-busy="true">
      <header className={styles.shell}>
        <div className={styles.masthead}>
          <p className={styles.brand}>{PRODUCT_NAME}</p>
        </div>
        <div className={styles.tabsBar} />
      </header>
      <main className={styles.main}>
        <section className={styles.fresh}>
          <div className={styles.sectionHead}>
            <h2 className={styles.heading}>새로 올라온 기사</h2>
            <span className={styles.scope}>최근 24시간</span>
          </div>
          <p className="srOnly" role="status">
            기사를 받아오는 중입니다.
          </p>
          {ROWS.map((row) => (
            <div key={row} className={styles.skeletonRow}>
              <span className={`${styles.bar} ${styles.barWide}`} />
              <span className={`${styles.bar} ${styles.barShort}`} />
            </div>
          ))}
        </section>
        <section className={styles.past}>
          <div className={styles.sectionHead}>
            <h2 className={styles.heading}>지난 기사</h2>
            <span className={styles.scope}>최근 7일</span>
          </div>
        </section>
      </main>
    </div>
  );
}
