// 글 위에 떴다가 사라지는 작은 상자 (2026-12-27) — 표 복사(copyRow.ts)와 낱말 뜻(terms.ts)이 함께 쓴다.
// body 끝에 붙였다 지운다 → 글도 높이도 그대로다. 광고에서 24px 안쪽에는 띄우지 않는다.
import { adBoxes, move, MS, nearAd, rect } from "./core";

/** 상자와 광고 사이 / 상자와 줄 사이(px) */
const CLEAR = 24;
const GAP = 6;

/** 줄 위(머리글에 가리면 아래)에서 광고와 떨어진 자리. 없으면 null */
export function placeBubble(row: DOMRect, box: DOMRect, size: { width: number; height: number }, x: number, ceiling: number, ads: readonly DOMRect[]) {
  const left = Math.min(Math.max(x - size.width / 2, Math.max(8, box.left)), Math.min(innerWidth - 8, box.right) - size.width);
  for (const top of [row.top - size.height - GAP, row.bottom + GAP]) {
    const spot = { top, bottom: top + size.height, left, right: left + size.width };
    if (top > ceiling && !nearAd(spot, ads, CLEAR)) return { left, top };
  }
  return null;
}

/** el 을 near 바로 위나 아래에 띄운다(가로는 box 안, 손가락 x 가 가운데). 자리가 없으면 도로 치우고 null */
export function float(el: HTMLElement, near: DOMRect, box: Element, x: number) {
  document.body.append(el);
  const ceiling = document.querySelector(".ms-reading[data-bar=in]") || document.querySelector("header") || document.body;
  const spot = placeBubble(near, rect(box), { width: el.offsetWidth, height: el.offsetHeight }, x, rect(ceiling).bottom, adBoxes());
  if (!spot) {
    el.remove();
    return null;
  }
  el.style.left = spot.left + scrollX + "px";
  el.style.top = spot.top + scrollY + "px";
  return spot;
}

/** 조금 떠오르며 사라진다 */
export function dismiss(el: HTMLElement) {
  const gone = move(el, { opacity: [1, 0], translate: ["none", "0 -6px"] }, MS.close);
  if (gone) gone.finished.then(() => el.remove(), () => el.remove());
  else el.remove();
}
