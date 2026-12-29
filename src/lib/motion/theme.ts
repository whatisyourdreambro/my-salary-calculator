// 밝은 화면 ↔ 어두운 화면이 누른 단추에서 동그랗게 번진다 (2026-12-26). View Transitions 가 없는 브라우저는 종전처럼 바로 바뀐다.
// 테마 단추에 손이 닿을 때만 받는다(ThemeToggle.tsx) — 누르지 않는 방문자에게는 실리지 않는다.
//
// 번지는 동안 브라우저는 화면 전체의 그림을 덮어 보여 준다 → 광고가 화면에 조금이라도 보이면 쓰지 않는다(광고를 덮지도, 움직이지도 않는다).
//
// 바뀌는 순간에는 색 전환을 끈다: 켜 두면 번지는 원 안에서 색이 한 번 더 천천히 바뀐다. 누른 때만 끄는 까닭 — next-themes 의
// disableTransitionOnChange 는 쪽을 열 때마다 style 요소를 넣었다 빼서, 화면이 뜬 직후 문서 전체의 스타일을 두 번 다시 셈하게 했다(2026-12-28).
import { flushSync } from "react-dom";
import { adBoxes, calm, EASE, MS, rect } from "./core";

type ViewDocument = Document & { startViewTransition?: (update: () => void) => { ready: Promise<void> } };

/** apply 는 테마를 실제로 바꾸는 일. button 은 누른 단추 */
export function spreadTheme(button: Element, apply: () => void) {
  const page = document as ViewDocument;
  if (!page.startViewTransition || calm() || adBoxes().some((ad) => ad.bottom > 0 && ad.top < innerHeight)) return apply();
  const r = rect(button);
  const x = r.left + r.width / 2;
  const y = r.top + r.height / 2;
  const at = (reach: number) => "circle(" + reach + "px at " + x + "px " + y + "px)";
  page.startViewTransition(() => {
    const still = document.createElement("style");
    still.textContent = "*,::before,::after{transition:none!important}";
    document.head.append(still);
    flushSync(apply);
    void getComputedStyle(document.body).color;
    setTimeout(() => still.remove(), 1);
  }).ready.then(() => {
    document.documentElement.animate(
      { clipPath: [at(0), at(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)))] },
      { duration: MS.theme, easing: EASE, pseudoElement: "::view-transition-new(root)" },
    );
  }, () => {});
}
