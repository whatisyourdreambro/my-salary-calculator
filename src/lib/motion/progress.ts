// 다음 쪽을 받는 동안 화면 맨 위에 가는 줄이 자란다 (2026-12-26). 머리글 위 3px 이라 광고·본문을 가리지 않고, 다 받으면 사라진다.
// 금방 열리는 쪽에서는 보이지 않는다(0.12초 뒤에 나타난다). 화면 읽기 도구에는 숨긴다.
import { calm } from "./core";

let line: HTMLElement | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
let watch: ReturnType<typeof setInterval> | undefined;

function remove() {
  clearTimeout(timer);
  clearInterval(watch);
  line?.remove();
  line = null;
}

/** 줄을 시작한다. 주소가 바뀌면 스스로 끝난다(검색창처럼 코드로 이동할 때도 부를 수 있다). */
export function startProgress() {
  remove();
  if (calm()) return;
  const from = location.href;
  watch = setInterval(() => { if (location.href !== from) finishProgress(); }, 100);
  timer = setTimeout(() => {
    line = document.createElement("div");
    line.setAttribute("aria-hidden", "true");
    line.className = "ms-progress";
    document.body.append(line);
    // 처음은 빠르게, 끝으로 갈수록 천천히 — 10초가 지나면 그만둔다
    line.animate({ scale: ["0.04 1", "0.96 1"] }, { duration: 10_000, easing: "cubic-bezier(0.05, 0.85, 0.2, 1)" }).finished.then(remove, () => {});
  }, 120);
}

export function finishProgress() {
  clearTimeout(timer);
  clearInterval(watch);
  if (!line) return;
  const bar = line;
  const at = getComputedStyle(bar).scale;
  line = null;
  bar.getAnimations().forEach((animation) => animation.cancel());
  bar.animate({ scale: [at, "1 1", "1 1"], opacity: [1, 1, 0] }, { duration: 420, easing: "ease-out" }).finished.then(() => bar.remove(), () => bar.remove());
}

export const stopProgress = remove;
