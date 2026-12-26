// 밝은 화면 ↔ 어두운 화면이 누른 단추에서 동그랗게 번진다 (2026-12-26). View Transitions 가 없는 브라우저는 종전처럼 바로 바뀐다.
//
// 번지는 동안 브라우저는 화면 전체의 그림을 덮어 보여 준다 → 광고가 화면에 조금이라도 보이면 쓰지 않는다(광고를 덮지도, 움직이지도 않는다).
import { flushSync } from "react-dom";
import { adBoxes, calm, EASE, MS } from "./core";

type ViewDocument = Document & { startViewTransition?: (update: () => void) => { ready: Promise<void> } };

/** apply 는 테마를 실제로 바꾸는 일. button 은 누른 단추 */
export function spreadTheme(button: Element, apply: () => void) {
  const page = document as ViewDocument;
  const adInView = () => adBoxes().some((ad) => ad.bottom > 0 && ad.top < window.innerHeight);
  if (!page.startViewTransition || calm() || adInView()) return apply();
  const r = button.getBoundingClientRect();
  const x = r.left + r.width / 2;
  const y = r.top + r.height / 2;
  const reach = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  page.startViewTransition(() => flushSync(apply)).ready.then(() => {
    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
      { duration: MS.theme, easing: EASE, pseudoElement: "::view-transition-new(root)" },
    );
  }, () => {});
}
