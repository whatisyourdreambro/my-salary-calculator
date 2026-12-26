// 접힌 칸(details)이 부드럽게 열리고 닫힌다 (2026-12-26). 마크업도, 여닫는 일도 브라우저 그대로다 — 누르는 즉시 open 이 바뀌고(화면 읽기
// 도구·시험·화살표가 바로 안다), 여기서는 바뀐 자리의 차이만 미끄러뜨린다.
//
//  - 열 때: 상자와 그것을 품은 카드가 위에서 아래로 드러나고(clip-path), 아래 것들은 옛 자리에서 밀려 내려온다.
//  - 닫을 때: 아래 것들이 빈자리로 올라온다. 광고는 벌써 새 자리에 있으므로, 그 위를 지나가게 되면 움직이지 않는다.
//  - 따라 움직이는 것은 첫 광고 앞까지, 화면에 보이는 것만. 자바스크립트가 없거나 동작 줄이기면 원래 details 그대로다.
import { adBoxes, calm, holdsAd, move, MS, rect } from "./core";

/** 이 칸이 여닫히며 만든 움직임 — 그사이 다시 누르면 지우고 처음부터 잰다 */
const running = new WeakMap<Element, (Animation | null)[]>();

/** 이 칸 아래에서 밀리는 것들(7개까지). 첫 광고를 만나면 거기서 끝낸다 */
export function below(box: Element): Element[] {
  const list: Element[] = [];
  for (let node: Element | null = box; node && node.id !== "main-content"; node = node.parentElement) {
    for (let next = node.nextElementSibling; next; next = next.nextElementSibling) {
      const r = rect(next);
      if (holdsAd(next) || r.top > innerHeight || list.length > 6) return list;
      if (r.height) list.push(next);
    }
  }
  return list;
}

export function fold(event: MouseEvent, target: Element) {
  const summary = target.closest("summary");
  const box = summary && summary.parentElement;
  const inner = target.closest("a[href],button,input,select,textarea");
  if (!(box instanceof HTMLDetailsElement) || event.defaultPrevented || (inner && box.contains(inner)) || calm() || holdsAd(box)) return;
  (running.get(box) || []).forEach((animation) => animation && animation.cancel());

  const was = box.open;
  const list = below(box);
  const n = list.length;
  // 함께 길어지는 카드 — 광고를 품고 있거나 아래쪽 끝이 화면 밖이면 자르지 않는다
  const card = box.parentElement!.closest("section,article,li,div[class*='rounded-']");
  const shells = card && !holdsAd(card) && rect(card).bottom < innerHeight ? [box, card] : [box];
  const measure = () => list.map((el) => rect(el).top).concat(shells.map((el) => rect(el).height));
  const before = measure();
  // 누른 뒤 브라우저가 칸을 여닫고, 화면을 그리기 전
  requestAnimationFrame(() => {
    const after = measure();
    if (box.open === was) return;
    // 닫을 때 길에 광고가 있거나, 품은 카드의 바탕이 벌써 짧아져 있으면 그대로 둔다
    const top = rect(box).top;
    if (was && ((card && shells[1] && card.matches("[class*='rounded-']")) || adBoxes().some((ad) => ad.bottom > top && ad.top < innerHeight))) return;
    const ms = (was ? MS.close : MS.open) + Math.min(120, Math.abs(after[n] - before[n]) / 5);
    const made = list.map((el, i) => (after[i] === before[i] ? null : move(el, { translate: ["0 " + (before[i] - after[i]) + "px", "none"] }, ms)));
    if (!was) {
      shells.forEach((el, i) => made.push(move(el, { clipPath: ["inset(-24px -24px " + Math.max(0, after[n + i] - before[n + i]) + "px)", "inset(-24px)"] }, ms)));
      Array.from(box.children).slice(1, 3).forEach((el) => made.push(move(el, { opacity: [0, 1] }, ms)));
    }
    running.set(box, made);
  });
}
