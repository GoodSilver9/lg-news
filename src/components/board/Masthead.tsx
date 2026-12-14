"use client";

import { RefreshCw } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import type { CompanyTab } from "@/lib/news/board-data";
import { PRODUCT_NAME } from "@/lib/news/companies";
import { timeLabel, todayLabel } from "@/lib/news/format";
import { kstDayKey } from "@/lib/news/recency";
import styles from "./board.module.css";

interface MastheadProps {
  readonly tabs: readonly CompanyTab[];
  readonly activeId: string;
  /** 마지막으로 받아온 시각. 받아온 적이 없으면 null. */
  readonly fetchedAt: number | null;
  readonly now: number;
  readonly isLoading: boolean;
  readonly onRefresh: () => void;
}

/** 바인더 표지: 이름, 갱신, 회사 탭. 회사를 바꿔도 이 틀은 그대로다. */
export function Masthead({ tabs, activeId, fetchedAt, now, isLoading, onRefresh }: MastheadProps) {
  const activeTab = useRef<HTMLAnchorElement>(null);

  // 좁은 화면에서는 탭이 옆으로 넘친다. 보고 있는 회사의 탭이 가려져 있으면 보이는 자리로 옮긴다.
  useEffect(() => {
    activeTab.current?.scrollIntoView({ inline: "nearest", block: "nearest" });
  }, [activeId]);

  return (
    <header className={styles.shell}>
      <div className={styles.masthead}>
        <p className={styles.brand}>
          <Link href="/">{PRODUCT_NAME}</Link>
        </p>
        <div className={styles.sync}>
          {fetchedAt !== null && (
            <span className={styles.updated}>
              <span className={styles.updatedLabel}>마지막 갱신 </span>
              <time dateTime={new Date(fetchedAt).toISOString()}>{timeLabel(fetchedAt, now)}</time>
            </span>
          )}
          <button type="button" className={styles.refresh} aria-busy={isLoading} onClick={onRefresh}>
            <RefreshCw
              aria-hidden
              className={isLoading ? `${styles.refreshIcon} ${styles.spin}` : styles.refreshIcon}
            />
            갱신
            {isLoading && <span className="srOnly">, 받아오는 중</span>}
          </button>
        </div>
      </div>

      <nav className={styles.tabsBar} aria-label="회사">
        <ul className={styles.tabs}>
          {tabs.map((tab) => (
            <li key={tab.id}>
              {/* 미리 받아 두지 않는다. 탭을 보기만 해도 다른 회사 기사를 구글 뉴스에 요청하게 되기 때문이다. */}
              <Link
                ref={tab.id === activeId ? activeTab : undefined}
                href={tab.href}
                prefetch={false}
                className={styles.tab}
                aria-current={tab.id === activeId ? "page" : undefined}
              >
                {tab.name}
              </Link>
            </li>
          ))}
        </ul>
        <time className={styles.today} dateTime={kstDayKey(now)}>
          {todayLabel(now)}
        </time>
      </nav>
    </header>
  );
}
