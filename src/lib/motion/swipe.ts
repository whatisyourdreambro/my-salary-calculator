// 화면을 덮은 메뉴를 오른쪽으로 밀어 닫는다 (2026-12-27). 메뉴를 처음 열 때 flip 과 함께 받는다(Header.tsx).
//  - 손가락을 그대로 따라온다. 80px 넘게 밀었거나 빠르게 튕겼으면 닫히고, 아니면 제자리로 돌아온다.
//  - 위아래로 미는 것은 브라우저의 스크롤이 맡는다(touch-action: pan-y — 세로로 움직이면 pointercancel 이 온다). 마우스에는 걸지 않는다.
import { calm, EASE, MS, SPRING } from "./core";
export { flip } from "./flip";

/** 이만큼 밀면 닫는다(px) / 이보다 빠르면 짧게 밀어도 닫는다(px/ms) */
const FAR = 80;
const FAST = 0.55;
/** 옆으로 민다고 볼 만큼의 거리 — 그전에는 누르는 손가락의 떨림이다 */
const SLOP = 12;

/** 손을 뗐을 때 닫을 것인가 */
export const letGo = (dx: number, ms: number) => dx > FAR || (dx > SLOP * 2 && dx / Math.max(ms, 1) > FAST);

export function swipeAway(dialog: HTMLDialogElement, close: () => void): () => void {
  let start: { x: number; y: number; at: number; id: number } | null = null;
  let dragging = false;
  let dx = 0;
  const down = (event: PointerEvent) => {
    if (event.pointerType !== "touch" || !event.isPrimary) return;
    start = { x: event.clientX, y: event.clientY, at: event.timeStamp, id: event.pointerId };
    dragging = false;
    dx = 0;
  };
  const move = (event: PointerEvent) => {
    if (!start || event.pointerId !== start.id) return;
    dx = Math.max(0, event.clientX - start.x);
    if (!dragging) {
      if (dx < SLOP || dx < Math.abs(event.clientY - start.y) * 1.4) return;
      dragging = true;
      dialog.setPointerCapture(start.id);
    }
    dialog.style.translate = Math.max(0, dx - SLOP) + "px 0";
  };
  const up = (event: PointerEvent) => {
    if (!start || event.pointerId !== start.id) return;
    const gone = event.type === "pointerup" && letGo(dx, event.timeStamp - start.at);
    const from = dialog.style.translate;
    start = null;
    if (!dragging) return;
    dialog.style.translate = "";
    if (!gone) {
      if (!calm()) dialog.animate({ translate: [from, "none"] }, { duration: MS.press, easing: SPRING });
      return;
    }
    // 화면 밖으로 마저 나간 뒤 닫는다. 단추로 접히는 움직임은 건너뛴다(globals.css [data-ms-gone])
    dialog.dataset.msGone = "";
    dialog.style.translate = "100% 0";
    const leave = () => {
      close();
      setTimeout(() => {
        delete dialog.dataset.msGone;
        dialog.style.translate = "";
      }, 300);
    };
    if (calm()) leave();
    else dialog.animate({ translate: [from, "100% 0"] }, { duration: MS.close, easing: EASE }).onfinish = leave;
  };
  dialog.addEventListener("pointerdown", down);
  dialog.addEventListener("pointermove", move);
  dialog.addEventListener("pointerup", up);
  dialog.addEventListener("pointercancel", up);
  return () => {
    start = null;
    dialog.removeEventListener("pointerdown", down);
    dialog.removeEventListener("pointermove", move);
    dialog.removeEventListener("pointerup", up);
    dialog.removeEventListener("pointercancel", up);
  };
}
