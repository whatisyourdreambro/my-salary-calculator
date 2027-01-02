// 사이트 전체의 움직임 엔진 — 쪽이 다 열리고 한가해진 뒤 한 번 받아 시작한다(src/components/motion/MotionRuntime.tsx). 2026-12-26
// 화면에 아무것도 그리지 않고, 이미 있는 요소를 element.animate 로만 움직인다. 규칙은 core.ts, 무엇이 언제 움직이는지는 각 파일 머리말.
// 루트 layout 은 사라지지 않으므로 멈추는 길은 두지 않는다.
import { hold } from "./core";
import { engine } from "./engine";
import { fold } from "./fold";
import { finishProgress, startProgress, stopProgress } from "./progress";
import { startReveal } from "./reveal";
import { roll, settleRolls } from "./roll";
import { answer, jump, press, slide } from "./touch";

/** 돌려주는 함수는 사이트 안에서 새 쪽이 그려졌을 때 부른다 */
export function startMotion() {
  engine.roll = roll;
  engine.settle = settleRolls;
  engine.hold = hold;
  // 고르기·입력 칸은 리액트보다 먼저(앞 모습을 봐 둔다), 나머지는 리액트 다음에(누른 것을 취소했는지 안다)
  document.addEventListener("click", ({ target }) => {
    if (!(target instanceof Element)) return;
    slide(target);
    answer(target);
  }, true);
  document.addEventListener("click", (event) => {
    const { target } = event;
    if (!(target instanceof Element)) return;
    press(target);
    fold(event, target);
    const link = target.closest<HTMLAnchorElement>("a[href]");
    if (!link || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.origin !== location.origin ||
      (link.target && link.target !== "_self") || link.hasAttribute("download")) return;
    if (link.pathname !== location.pathname) startProgress();
    else jump(link);
  });
  // 아이폰 사파리는 touchstart 를 듣는 쪽에서만 누른 모습(:active)을 보여 준다
  document.addEventListener("touchstart", () => {}, { passive: true });
  addEventListener("pageshow", stopProgress);
  const arrive = startReveal();
  // 그림(components/art)은 움직일 수 있는 그림이 있는 쪽에서만 받는다 — 손가락으로는 누르는 그림만, 마우스로는 올리는 그림도
  let asked = false;
  const pictures = () => {
    if (asked || !document.querySelector(matchMedia("(hover:hover)").matches ? "[data-art]" : "[data-art-tap]")) return;
    asked = true;
    import("./art").then(({ startArt }) => startArt(), () => { asked = false; });
  };
  pictures();
  return () => {
    finishProgress();
    arrive();
    pictures();
  };
}
