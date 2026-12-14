"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";
import styles from "./story.module.css";

const FEEDBACK_MS = 2400;

type CopyState = "idle" | "copied" | "failed";

interface CopyButtonProps {
  /** 클립보드에 넣을 글 */
  readonly text: string;
  readonly variant?: "solid" | "ghost";
}

const LABELS: Readonly<Record<CopyState, string>> = {
  idle: "복사",
  copied: "복사함",
  failed: "복사 안 됨",
};

const ANNOUNCEMENTS: Readonly<Record<CopyState, string>> = {
  idle: "",
  copied: "제목과 링크를 복사했습니다.",
  failed: "복사하지 못했습니다.",
};

async function writeClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/** 제목과 링크를 복사한다. 결과는 단추 글자로 잠깐 보여 준다. */
export function CopyButton({ text, variant = "solid" }: CopyButtonProps) {
  const [state, setState] = useState<CopyState>("idle");

  useEffect(() => {
    if (state === "idle") return;
    const timer = window.setTimeout(() => setState("idle"), FEEDBACK_MS);
    return () => window.clearTimeout(timer);
  }, [state]);

  const className = [
    variant === "solid" ? styles.copy : styles.ghost,
    state === "copied" ? styles.copied : "",
    state === "failed" ? styles.failed : "",
  ]
    .filter(Boolean)
    .join(" ");
  const Glyph = state === "copied" ? Check : Copy;

  return (
    <>
      <button
        type="button"
        className={className}
        aria-label="제목과 링크 복사"
        onClick={async () => setState((await writeClipboard(text)) ? "copied" : "failed")}
      >
        <Glyph aria-hidden className={styles.icon} />
        {LABELS[state]}
      </button>
      <span className="srOnly" role="status">
        {ANNOUNCEMENTS[state]}
      </span>
    </>
  );
}
