import { useSyncExternalStore } from "react";

const TICK_MS = 30_000;

function subscribe(onTick: () => void): () => void {
  const timer = window.setInterval(onTick, TICK_MS);
  // 뒤에 있던 탭은 타이머가 느려진다. 다시 볼 때 바로 맞춘다.
  document.addEventListener("visibilitychange", onTick);
  return () => {
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", onTick);
  };
}

/** 30초 단위로 끊어, 같은 구간 안에서는 같은 값을 돌려준다. */
const currentTick = (): number => Math.floor(Date.now() / TICK_MS) * TICK_MS;

/**
 * 지금 시각. 서버에서 그릴 때와 처음 화면을 맞출 때는 기사를 받아온 시각을 쓰고,
 * 브라우저에서는 실제 시각으로 바뀌어 30초마다 갱신된다.
 */
export function useNow(serverNow: number): number {
  return useSyncExternalStore(subscribe, currentTick, () => serverNow);
}
