"use client";

import { ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import type { Ref } from "react";
import { bundleOf, copyText, stampLabel, weekdayName } from "@/lib/news/format";
import { kstClock } from "@/lib/news/recency";
import type { DayGroup } from "@/lib/news/recency";
import type { Story } from "@/lib/news/types";
import { CopyButton } from "./CopyButton";
import { ArticleLink, BundleList, FoldButton } from "./StoryRow";
import boardStyles from "./board.module.css";
import styles from "./story.module.css";

/** 하루에 먼저 보여 주는 소식 수 */
const DAY_PREVIEW = 5;

interface PastItemProps {
  readonly story: Story;
  readonly now: number;
  readonly titleRef?: Ref<HTMLAnchorElement>;
}

function PastItem({ story, now, titleRef }: PastItemProps) {
  const [isOpen, setIsOpen] = useState(false);
  const bundleId = useId();
  const bundle = bundleOf(story);

  return (
    <li className={styles.item}>
      <ArticleLink article={story.lead} className={styles.itemTitle} linkRef={titleRef} />
      <p className={styles.itemMeta}>
        <span className={styles.outlet}>{story.lead.outlet}</span>
        <time dateTime={new Date(story.latestAt).toISOString()}>{kstClock(story.latestAt)}</time>
        {bundle.rows.length > 0 && (
          <FoldButton
            bundle={bundle}
            isOpen={isOpen}
            controls={bundleId}
            onToggle={() => setIsOpen((open) => !open)}
          />
        )}
        <CopyButton text={copyText(story.lead)} variant="ghost" />
      </p>
      {isOpen && <BundleList id={bundleId} bundle={bundle} now={now} />}
    </li>
  );
}

interface PastDayProps {
  readonly group: DayGroup;
  readonly now: number;
}

function PastDay({ group, now }: PastDayProps) {
  const [showAll, setShowAll] = useState(false);
  const firstRevealed = useRef<HTMLAnchorElement>(null);
  const visible = showAll ? group.stories : group.stories.slice(0, DAY_PREVIEW);
  const hiddenCount = group.stories.length - visible.length;

  // '더 보기' 단추는 누르면 사라진다. 키보드 초점을 새로 나온 첫 소식으로 옮긴다.
  useEffect(() => {
    if (showAll) firstRevealed.current?.focus();
  }, [showAll]);

  return (
    <div className={styles.day}>
      <h3 className={styles.dayHead}>
        <time className={styles.stamp} dateTime={group.dayKey}>
          {stampLabel(group.dayKey)}
        </time>
        {weekdayName(group.dayKey)}
      </h3>
      <ul>
        {visible.map((story, index) => (
          <PastItem
            key={story.id}
            story={story}
            now={now}
            titleRef={index === DAY_PREVIEW ? firstRevealed : undefined}
          />
        ))}
      </ul>
      {hiddenCount > 0 && (
        <button type="button" className={styles.rest} onClick={() => setShowAll(true)}>
          이날 소식 {hiddenCount}건 더 보기
          <ChevronDown aria-hidden className={styles.chevron} />
        </button>
      )}
    </div>
  );
}

interface PastSectionProps {
  readonly past: readonly DayGroup[];
  /** 7일치를 받지 못했는지 */
  readonly isMissing: boolean;
  readonly now: number;
}

export function PastSection({ past, isMissing, now }: PastSectionProps) {
  return (
    <section className={boardStyles.past} aria-labelledby="past-heading">
      <div className={boardStyles.sectionHead}>
        <h2 id="past-heading" className={boardStyles.heading}>
          지난 기사
        </h2>
        <span className={boardStyles.scope}>최근 7일</span>
      </div>

      {isMissing && (
        <p className={styles.pastNote}>지난 기사를 받아오지 못했습니다. 갱신을 누르면 다시 받아옵니다.</p>
      )}
      {!isMissing && past.length === 0 && (
        <p className={styles.pastNote}>24시간보다 앞선 기사가 아직 없습니다.</p>
      )}
      {past.map((group) => (
        <PastDay key={group.dayKey} group={group} now={now} />
      ))}
    </section>
  );
}
