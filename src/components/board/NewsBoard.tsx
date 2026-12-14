"use client";

import { useMemo } from "react";
import type { CompanyTab } from "@/lib/news/board-data";
import { splitByRecency } from "@/lib/news/recency";
import type { NewsSnapshot, Story } from "@/lib/news/types";
import { Masthead } from "./Masthead";
import { FailureNotice, StatusToast } from "./Notice";
import { PastSection } from "./PastSection";
import { StoryRow } from "./StoryRow";
import { useNewStoryIds } from "./seen-store";
import { useNow } from "./use-now";
import { useRefresh } from "./use-refresh";
import styles from "./board.module.css";

const NO_STORIES: readonly Story[] = [];

interface NewsBoardProps {
  readonly company: { readonly id: string; readonly name: string };
  readonly tabs: readonly CompanyTab[];
  readonly initialSnapshot: NewsSnapshot;
}

/** 한 회사의 화면. 위에는 새로 올라온 기사, 옆에는 지난 기사를 둔다. */
export function NewsBoard({ company, tabs, initialSnapshot }: NewsBoardProps) {
  const { snapshot, status, refresh } = useRefresh(company.id, initialSnapshot);
  const now = useNow(initialSnapshot.fetchedAt);
  const stories = snapshot.ok ? snapshot.stories : NO_STORIES;
  const newIds = useNewStoryIds(company.id, stories);
  const { fresh, past } = useMemo(() => splitByRecency(stories, now), [stories, now]);

  const isLoading = status.kind === "loading";
  const articleCount = fresh.reduce((sum, story) => sum + story.articles.length, 0);
  const newCount = fresh.filter((story) => newIds.has(story.id)).length;

  return (
    <div className={styles.frame}>
      <Masthead
        tabs={tabs}
        activeId={company.id}
        fetchedAt={snapshot.ok ? snapshot.fetchedAt : null}
        now={now}
        isLoading={isLoading}
        onRefresh={refresh}
      />

      <main className={styles.main}>
        <section className={styles.fresh} aria-labelledby="fresh-heading">
          <h1 className="srOnly">{company.name} 기사</h1>
          <div className={styles.sectionHead}>
            <h2 id="fresh-heading" className={styles.heading}>
              새로 올라온 기사
            </h2>
            <span className={styles.scope}>최근 24시간</span>
            {snapshot.ok && (
              <p className={styles.summary}>
                {newCount > 0 && (
                  <>
                    새 소식 <b>{newCount}</b>건 ·{" "}
                  </>
                )}
                소식 <b>{fresh.length}</b>건 · 기사 <b>{articleCount}</b>건
              </p>
            )}
          </div>

          {!snapshot.ok && <FailureNotice reason={snapshot.reason} isLoading={isLoading} onRetry={refresh} />}
          {snapshot.ok && fresh.length === 0 && (
            <p className={styles.empty}>최근 24시간 동안 올라온 기사가 없습니다.</p>
          )}
          {fresh.length > 0 && (
            <ul>
              {fresh.map((story, index) => (
                <StoryRow key={story.id} story={story} now={now} isNew={newIds.has(story.id)} order={index} />
              ))}
            </ul>
          )}
        </section>

        <PastSection past={past} isMissing={snapshot.ok && snapshot.pastMissing} now={now} />
      </main>

      <footer className={styles.footer}>
        기사 출처는 구글 뉴스입니다. 제목을 누르면 언론사 원문이 새 창으로 열립니다.
      </footer>

      <StatusToast status={status} />
    </div>
  );
}
