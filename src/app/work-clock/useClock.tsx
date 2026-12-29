"use client";

// 1초에 한 번 부르는 시계 하나를 화면의 조각들이 나눠 쓴다 (2026-12-28).
// 종전에는 1초마다 월급 시계 화면 전체(입력칸·달력·근무 목록까지)를 다시 그렸다. 이제 초마다 다시 그리는 것은 <Live> 안의 글자뿐이고,
// 화면 전체는 1분에 한 번, 그리고 예정 퇴근·집중 끝 순간에만 다시 그린다.
//  - 금액은 늘 시각에서 계산한다. 틱을 세지 않으므로 보이지 않는 탭에서 멈춰도, 늦게 불려도 값이 틀리지 않는다.
import { useSyncExternalStore, type ReactNode } from "react";

let at = 0;
let timer: ReturnType<typeof setInterval> | undefined;
const listeners = new Set<() => void>();

const tick = () => {
  at = Date.now();
  listeners.forEach((listener) => listener());
};
const sync = () => {
  clearInterval(timer);
  if (!listeners.size || document.hidden) return;
  tick();
  timer = setInterval(tick, 1000);
};
function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    document.addEventListener("visibilitychange", sync);
    sync();
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size) return;
    document.removeEventListener("visibilitychange", sync);
    clearInterval(timer);
  };
}

/** 마지막으로 읽은 시각(1초보다 오래되지 않았다). 시계가 돌기 전에는 0 */
export const clockNow = () => at;
/** read(지금)의 값이 바뀔 때만 이 조각을 다시 그린다 — 분으로 읽으면 1분에 한 번. 서버와 첫 그림에서는 read(0) */
export const useClock = (read: (now: number) => number) => useSyncExternalStore(subscribe, () => read(at), () => read(0));

const SECOND = (now: number) => now;
export const MINUTE = (now: number) => Math.floor(now / 60_000);

/** 초마다 달라지는 글자. on 이 아니면(근무 중이 아니면) 1분에 한 번만 그린다 */
export function Live({ on, children }: { on: boolean; children: (now: number) => ReactNode }) {
  useClock(on ? SECOND : MINUTE);
  return children(at || Date.UTC(2026, 0, 1));
}
