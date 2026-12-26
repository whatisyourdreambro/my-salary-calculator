// 사이트 전체의 움직임 엔진 — 쪽이 다 열리고 한가해진 뒤 한 번 받아 시작한다(src/components/motion/MotionRuntime.tsx). 2026-12-26
// 화면에 아무것도 그리지 않고, 이미 있는 요소를 element.animate 로만 움직인다. 규칙은 core.ts, 무엇이 언제 움직이는지는 각 파일 머리말.
import { engine } from "./engine";
import { fold } from "./fold";
import { finishProgress, startProgress, stopProgress } from "./progress";
import { startReveal } from "./reveal";
import { roll, settleRolls } from "./roll";
import { spreadTheme } from "./theme";
import { jump, press, slide } from "./touch";

export type MotionRuntime = ReturnType<typeof startMotion>;

export function startMotion() {
  const reveal = startReveal();
  Object.assign(engine, { roll, settle: settleRolls, spread: spreadTheme });
  // 고르기는 리액트보다 먼저(앞서 고른 것을 봐 둔다), 나머지는 리액트 다음에(누른 것을 취소했는지 안다)
  const before = (event: MouseEvent) => { if (event.target instanceof Element) slide(event.target); };
  const after = (event: MouseEvent) => {
    const { target } = event;
    if (!(target instanceof Element)) return;
    press(target);
    fold(event);
    const link = target.closest<HTMLAnchorElement>("a[href]");
    if (!link || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.origin !== location.origin ||
      (link.target && link.target !== "_self") || link.hasAttribute("download")) return;
    if (link.pathname !== location.pathname) startProgress();
    else jump(link);
  };
  // 아이폰 사파리는 touchstart 를 듣는 쪽에서만 누른 모습(:active)을 보여 준다
  const touch = () => {};
  document.addEventListener("click", before, true);
  document.addEventListener("click", after);
  document.addEventListener("touchstart", touch, { passive: true });
  window.addEventListener("pageshow", stopProgress);
  reveal.scan();

  return {
    /** 새 쪽이 그려졌다 */
    arrive() {
      finishProgress();
      reveal.arrive();
    },
    stop() {
      reveal.stop();
      stopProgress();
      document.removeEventListener("click", before, true);
      document.removeEventListener("click", after);
      document.removeEventListener("touchstart", touch);
      window.removeEventListener("pageshow", stopProgress);
    },
  };
}
