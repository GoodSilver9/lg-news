"use client";

import { ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import type { CSSProperties, ReactNode, Ref } from "react";
import { bundleOf, copyText, timeLabel } from "@/lib/news/format";
import type { Bundle } from "@/lib/news/format";
import type { Article, Story } from "@/lib/news/types";
import { CopyButton } from "./CopyButton";
import styles from "./story.module.css";

/** 묶음을 펼쳤을 때 먼저 보여 주는 줄 수 */
const BUNDLE_PREVIEW = 4;
/** 형광펜이 위에서부터 차례로 그어지는 간격 */
const MARK_STAGGER_MS = 70;
const MAX_MARK_STAGGER = 8;

interface ArticleLinkProps {
  readonly article: Article;
  readonly className?: string;
  readonly linkRef?: Ref<HTMLAnchorElement>;
  readonly children?: ReactNode;
}

/** 언론사 원문으로 가는 링크. 새 창으로 연다. */
export function ArticleLink({ article, className, linkRef, children }: ArticleLinkProps) {
  return (
    <a ref={linkRef} href={article.url} target="_blank" rel="noopener noreferrer" className={className}>
      {children ?? article.title}
      <span className="srOnly"> (새 창)</span>
    </a>
  );
}

interface FoldButtonProps {
  readonly bundle: Bundle;
  readonly isOpen: boolean;
  readonly controls: string;
  readonly onToggle: () => void;
}

/** "외 30곳": 같은 소식을 쓴 다른 기사를 펼친다. 숫자는 펼쳤을 때 나오는 줄 수와 같다. */
export function FoldButton({ bundle, isOpen, controls, onToggle }: FoldButtonProps) {
  return (
    <button
      type="button"
      className={styles.fold}
      aria-expanded={isOpen}
      aria-controls={isOpen ? controls : undefined}
      onClick={onToggle}
    >
      외 {bundle.rows.length}
      {bundle.unit}
      <ChevronDown aria-hidden className={styles.chevron} />
    </button>
  );
}

interface BundleListProps {
  readonly id: string;
  readonly bundle: Bundle;
  readonly now: number;
}

export function BundleList({ id, bundle, now }: BundleListProps) {
  const [showAll, setShowAll] = useState(false);
  const firstRevealed = useRef<HTMLAnchorElement>(null);
  const visible = showAll ? bundle.rows : bundle.rows.slice(0, BUNDLE_PREVIEW);
  const hiddenCount = bundle.rows.length - visible.length;

  // '더 보기' 단추는 누르면 사라진다. 키보드 초점이 갈 곳을 잃지 않게 새로 나온 첫 줄로 옮긴다.
  useEffect(() => {
    if (showAll) firstRevealed.current?.focus();
  }, [showAll]);

  return (
    <div className={styles.bundle} id={id}>
      <ol className={styles.bundleList}>
        {visible.map((article, index) => (
          <li key={article.id} className={styles.bundleItem}>
            <span className={styles.bundleSource}>
              <span className={styles.outlet}>{article.outlet}</span>
              <time className={styles.bundleTime} dateTime={new Date(article.publishedAt).toISOString()}>
                {timeLabel(article.publishedAt, now)}
              </time>
            </span>
            <ArticleLink
              article={article}
              className={styles.bundleTitle}
              linkRef={index === BUNDLE_PREVIEW ? firstRevealed : undefined}
            />
            <CopyButton text={copyText(article)} variant="ghost" />
          </li>
        ))}
      </ol>
      {hiddenCount > 0 && (
        <button type="button" className={styles.rest} onClick={() => setShowAll(true)}>
          그 밖 {hiddenCount}
          {bundle.unit} 더 보기
          <ChevronDown aria-hidden className={styles.chevron} />
        </button>
      )}
    </div>
  );
}

interface TimeStampProps {
  readonly at: number;
  readonly now: number;
}

/** "10:06" 또는 "어제 17:54". 앞말은 작게 쓴다. */
function TimeStamp({ at, now }: TimeStampProps) {
  const parts = timeLabel(at, now).split(" ");
  const clock = parts[parts.length - 1];
  const prefix = parts.length > 1 ? parts[0] : null;

  return (
    <time className={styles.when} dateTime={new Date(at).toISOString()}>
      {prefix && <span className={styles.whenPrefix}>{prefix}</span>}
      {clock}
    </time>
  );
}

interface StoryRowProps {
  readonly story: Story;
  readonly now: number;
  /** 지난번 방문 때 없던 소식이면 형광펜을 긋는다. */
  readonly isNew: boolean;
  /** 목록에서 몇 번째인지. 형광펜이 그어지는 순서에 쓴다. */
  readonly order: number;
}

export function StoryRow({ story, now, isNew, order }: StoryRowProps) {
  const [isOpen, setIsOpen] = useState(false);
  // 형광펜은 한 번만 긋는다. 갱신으로 줄 순서가 바뀌어도 이미 그은 줄을 다시 그리지 않는다.
  const [hasDrawn, setHasDrawn] = useState(false);
  const bundleId = useId();
  const bundle = bundleOf(story);
  const markStyle = {
    "--mark-delay": `${Math.min(order, MAX_MARK_STAGGER) * MARK_STAGGER_MS}ms`,
  } as CSSProperties;

  return (
    <li className={styles.row}>
      <TimeStamp at={story.latestAt} now={now} />
      <h3 className={styles.title}>
        <ArticleLink article={story.lead}>
          {isNew ? (
            <span
              className={hasDrawn ? styles.highlight : `${styles.highlight} ${styles.draw}`}
              style={markStyle}
              onAnimationEnd={() => setHasDrawn(true)}
            >
              {story.lead.title}
            </span>
          ) : (
            story.lead.title
          )}
        </ArticleLink>
      </h3>
      <p className={styles.meta}>
        {isNew && <span className={styles.fresh}>새 소식</span>}
        <span className={styles.outlet}>{story.lead.outlet}</span>
        {bundle.rows.length > 0 && (
          <FoldButton
            bundle={bundle}
            isOpen={isOpen}
            controls={bundleId}
            onToggle={() => setIsOpen((open) => !open)}
          />
        )}
      </p>
      <div className={styles.action}>
        <CopyButton text={copyText(story.lead)} />
      </div>
      {isOpen && <BundleList id={bundleId} bundle={bundle} now={now} />}
    </li>
  );
}
