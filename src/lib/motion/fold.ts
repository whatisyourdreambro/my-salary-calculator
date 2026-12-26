// 접힌 칸(details)이 부드럽게 열리고 닫힌다 (2026-12-26). 마크업은 그대로 두고 summary 를 누를 때만 움직인다.
//
// 높이는 브라우저가 한 번에 바꾸고(열 때는 먼저, 닫을 때는 나중), 그 차이만큼 아래 것들을 옮겨 두었다가 제자리로 미끄러뜨린다.
//  - 열린 상자와 그것을 품은 카드는 아래쪽부터 드러난다(clip-path).
//  - 아래에서 밀리는 것은 첫 광고 앞까지만, 화면에 보이는 것만 움직인다. 광고와 그 뒤는 브라우저가 옮긴 자리에 바로 있다
//    → 움직이는 것이 광고 위를 지나가거나 광고가 미끄러지는 일이 없다.
//  - 자바스크립트가 없거나 동작 줄이기면 원래 details 그대로다.
import { calm, holdsAd, move, MS, rect } from "./core";

/** 닫히는 중인 칸 — 그사이 다시 누르면 그대로 펼쳐 둔다 */
const closing = new WeakMap<Element, Animation[]>();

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

  const held = closing.get(box);
  if (held) {
    event.preventDefault();
    closing.delete(box);
    held.forEach((animation) => animation.cancel());
    return;
  }

  const list = below(box);
  // 함께 길어지는 카드 — 광고를 품고 있거나 아래쪽 끝이 화면 밖이면 자르지 않는다
  const card = box.parentElement!.closest("section,article,li,div[class*='rounded-']");
  const shells = card && !holdsAd(card) && rect(card).bottom < innerHeight ? [box, card] : [box];
  const n = list.length;
  const measure = () => list.map((el) => rect(el).top).concat(shells.map((el) => rect(el).height));
  const play = (shut: number[], full: number[], out: boolean) => {
    const made: Animation[] = [];
    const go = (el: Element, name: string, from: string, to: string) => {
      // 닫을 때는 실제로 닫힐 때까지 마지막 모습을 붙들고, 닫는 순간 모두 지운다(아래 finish)
      const animation = move(el, { [name]: out ? [to, from] : [from, to] }, (out ? MS.close : MS.open) + Math.min(120, Math.abs(full[n] - shut[n]) / 5), out ? { fill: "both" } : {});
      if (animation) made.push(animation);
    };
    shells.forEach((el, i) => go(el, "clipPath", "inset(-24px -24px " + Math.max(0, full[n + i] - shut[n + i]) + "px)", "inset(-24px)"));
    list.forEach((el, i) => { if (full[i] !== shut[i]) go(el, "translate", "0 " + (shut[i] - full[i]) + "px", "none"); });
    Array.from(box.children).slice(1, 3).forEach((el) => go(el, "opacity", "0", "1"));
    return made;
  };

  const before = measure();
  if (!box.open) {
    // 누른 뒤 브라우저가 칸을 열고, 화면을 그리기 전
    requestAnimationFrame(() => { if (box.open) play(before, measure(), false); });
    return;
  }
  event.preventDefault();
  box.open = false;
  const after = measure();
  box.open = true;
  const animations = play(after, before, true);
  closing.set(box, animations);
  const finish = () => {
    if (closing.get(box) !== animations) return;
    closing.delete(box);
    box.open = false;
    animations.forEach((animation) => animation.cancel());
  };
  if (animations[0]) animations[0].finished.then(finish, () => {});
  else finish();
}
