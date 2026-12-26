// 다음 쪽을 받는 동안 화면 맨 위에 가는 줄이 자란다 (2026-12-26). 머리글 위 3px 이라 광고·본문을 가리지 않고, 다 받으면 사라진다.
// 금방 열리는 쪽에서는 보이지 않는다(0.12초 뒤에 나타난다). 화면 읽기 도구에는 숨긴다.
import { calm } from "./core";

let line: HTMLElement | null = null;
let timer = 0;

export function stopProgress() {
  clearTimeout(timer);
  if (line) line.remove();
  line = null;
}

export function startProgress() {
  stopProgress();
  if (calm()) return;
  timer = window.setTimeout(() => {
    line = document.createElement("div");
    line.setAttribute("aria-hidden", "true");
    line.className = "ms-progress";
    document.body.append(line);
    // 처음은 빠르게, 끝으로 갈수록 천천히 — 10초가 지나면 그만둔다
    line.animate({ scale: ["0.04 1", "0.96 1"] }, { duration: 10_000, easing: "cubic-bezier(0.05, 0.85, 0.2, 1)" }).onfinish = stopProgress;
  }, 120);
}

/** 새 쪽이 그려졌다 — 남은 만큼 마저 자라고 사라진다 */
export function finishProgress() {
  clearTimeout(timer);
  if (!line) return;
  const bar = line;
  const at = getComputedStyle(bar).scale;
  line = null;
  bar.getAnimations().forEach((animation) => { animation.onfinish = null; animation.cancel(); });
  bar.animate({ scale: [at, "1 1", "1 1"], opacity: [1, 1, 0] }, { duration: 420, easing: "ease-out" }).onfinish = () => bar.remove();
}
