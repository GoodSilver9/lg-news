"use client";

import { CircleCheck, Clock, TriangleAlert } from "lucide-react";
import { useEffect, useState } from "react";
import type { RefreshFailure, RefreshStatus } from "./use-refresh";
import styles from "./board.module.css";

interface FailureCopy {
  readonly title: string;
  readonly body: string;
}

const FAILURE_COPY: Readonly<Record<RefreshFailure, FailureCopy>> = {
  blocked: { title: "구글 뉴스가 요청을 막았습니다", body: "잠시 뒤에 다시 받아 주세요." },
  network: { title: "구글 뉴스에 연결하지 못했습니다", body: "잠시 뒤에 다시 받아 주세요." },
  empty: { title: "받아온 기사가 없습니다", body: "잠시 뒤에 다시 받아 주세요." },
  offline: { title: "인터넷에 연결되어 있지 않습니다", body: "연결을 확인한 뒤 다시 받아 주세요." },
};

interface FailureNoticeProps {
  readonly reason: RefreshFailure;
  readonly isLoading: boolean;
  readonly onRetry: () => void;
}

/** 보여 줄 기사가 하나도 없을 때 목록 자리에 둔다. */
export function FailureNotice({ reason, isLoading, onRetry }: FailureNoticeProps) {
  const copy = FAILURE_COPY[reason];

  return (
    <div className={styles.notice} role="alert">
      <TriangleAlert aria-hidden className={styles.noticeIcon} />
      <p className={styles.noticeTitle}>{copy.title}</p>
      <p className={styles.noticeBody}>{copy.body}</p>
      <button type="button" className={styles.noticeAction} aria-busy={isLoading} onClick={onRetry}>
        {isLoading ? "받아오는 중" : "다시 받아오기"}
      </button>
    </div>
  );
}

interface ToastMessage {
  readonly text: string;
  readonly tone: "done" | "wait" | "alert";
  readonly durationMs: number;
}

const TOAST_GLYPHS = { done: CircleCheck, wait: Clock, alert: TriangleAlert } as const;

/** 갱신 결과. 숫자는 화면에서 셀 수 있는 것과 같다(새로 표시된 줄 수, 더 붙은 기사 수). */
function doneText(added: number, articles: number): string {
  if (added > 0) return `새 소식 ${added}건이 들어왔습니다.`;
  if (articles > 0) return `새 소식은 없습니다. 보던 소식에 기사 ${articles}건이 더 올라왔습니다.`;
  return "새로 올라온 기사가 없습니다.";
}

function toMessage(status: RefreshStatus): ToastMessage | null {
  switch (status.kind) {
    case "done":
      return { text: doneText(status.added, status.articles), tone: "done", durationMs: 5000 };
    case "cooldown":
      return {
        text: `조금 전에 갱신했습니다. ${status.seconds}초 뒤에 다시 받을 수 있습니다.`,
        tone: "wait",
        durationMs: 6000,
      };
    case "error": {
      const copy = FAILURE_COPY[status.reason];
      return { text: `${copy.title}. ${copy.body}`, tone: "alert", durationMs: 8000 };
    }
    default:
      return null;
  }
}

interface StatusToastProps {
  readonly status: RefreshStatus;
}

/** 갱신 결과를 화면 아래에 잠깐 알린다. 목록을 밀어내지 않는다. */
export function StatusToast({ status }: StatusToastProps) {
  const [dismissed, setDismissed] = useState<RefreshStatus | null>(null);
  const message = toMessage(status);

  useEffect(() => {
    const current = toMessage(status);
    if (!current) return;
    const timer = window.setTimeout(() => setDismissed(status), current.durationMs);
    return () => window.clearTimeout(timer);
  }, [status]);

  const isVisible = message !== null && dismissed !== status;
  const Glyph = TOAST_GLYPHS[message?.tone ?? "done"];

  return (
    <div className={styles.toastRegion} role="status" aria-live="polite">
      {isVisible && (
        <p className={message.tone === "alert" ? `${styles.toast} ${styles.toastAlert}` : styles.toast}>
          <Glyph aria-hidden className={styles.toastIcon} />
          {message.text}
        </p>
      )}
    </div>
  );
}
