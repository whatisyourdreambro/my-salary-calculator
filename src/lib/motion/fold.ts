// 접힌 칸(details)이 부드럽게 열리고 닫힌다 (2026-12-26). 마크업은 그대로 두고 summary 를 누를 때만 움직인다.
//
// 높이는 브라우저가 한 번에 바꾸고(열 때는 먼저, 닫을 때는 나중), 그 차이만큼 아래 것들을 옮겨 두었다가 제자리로 미끄러뜨린다.
//  - 열린 상자와 그것을 품은 카드는 아래쪽부터 드러난다(clip-path).
//  - 아래에서 밀리는 것은 첫 광고 앞까지만, 화면에 보이는 것만 움직인다. 광고와 그 뒤는 브라우저가 옮긴 자리에 바로 있다
//    → 움직이는 것이 광고 위를 지나가거나 광고가 미끄러지는 일이 없다.
//  - 자바스크립트가 없거나 동작 줄이기면 원래 details 그대로다.
import { calm, holdsAd, move, MS } from "./core";

const INNER = "a[href],button,input,select,textarea";
/** 닫히는 중인 칸 — 그사이 다시 누르면 그대로 펼쳐 둔다 */
const closing = new WeakMap<Element, Array<Animation | null>>();

/** 이 칸 아래에서 밀리는 것들. 첫 광고를 만나면 거기서 끝낸다 */
export function below(box: Element, limit = 7): Element[] {
  const list: Element[] = [];
  for (let node: Element | null = box; node && node.id !== "main-content"; node = node.parentElement) {
    for (let next = node.nextElementSibling; next; next = next.nextElementSibling) {
      const r = next.getBoundingClientRect();
      if (holdsAd(next) || r.top > window.innerHeight || list.length >= limit) return list;
      if (r.height) list.push(next);
    }
  }
  return list;
}

export function fold(event: MouseEvent) {
  const target = event.target as Element;
  const summary = target.closest?.("summary");
  const box = summary?.parentElement;
  const inner = target.closest?.(INNER);
  if (!summary || !(box instanceof HTMLDetailsElement) || event.defaultPrevented || (inner && summary.contains(inner)) || calm() || holdsAd(box)) return;

  const held = closing.get(box);
  if (held) {
    event.preventDefault();
    closing.delete(box);
    for (const animation of held) animation?.cancel();
    return;
  }

  const list = below(box);
  // 함께 길어지는 카드 — 광고를 품고 있거나 아래쪽 끝이 화면 밖이면 자르지 않는다
  const card = box.parentElement?.closest("section,article,li,div[class*='rounded-']");
  const shells = [box, ...(card && card.id !== "main-content" && !holdsAd(card) && card.getBoundingClientRect().bottom < window.innerHeight ? [card] : [])];
  const measure = () => ({ tops: list.map((el) => el.getBoundingClientRect().top), heights: shells.map((el) => el.getBoundingClientRect().height) });
  type Layout = ReturnType<typeof measure>;
  const play = (shut: Layout, full: Layout, out: boolean) => {
    const way = <T,>(a: T, b: T) => (out ? [b, a] : [a, b]);
    const grown = full.heights[0] - shut.heights[0];
    const ms = (out ? MS.close : MS.open) + Math.min(120, Math.max(0, grown) / 5);
    // 닫을 때는 실제로 닫힐 때까지 마지막 모습을 붙들고, 닫는 순간 모두 지운다(아래 finish)
    const hold: KeyframeAnimationOptions = out ? { fill: "both" } : {};
    return [
      ...shells.map((el, i) => (full.heights[i] - shut.heights[i] > 1
        ? move(el, { clipPath: way(`inset(-24px -24px ${full.heights[i] - shut.heights[i]}px)`, "inset(-24px)") }, ms, hold) : null)),
      ...list.map((el, i) => (Math.abs(full.tops[i] - shut.tops[i]) > 1
        ? move(el, { translate: way(`0 ${shut.tops[i] - full.tops[i]}px`, "none") }, ms, hold) : null)),
      ...Array.from(box.children).filter((el) => el !== summary).slice(0, 2)
        .map((el) => move(el, { opacity: way(0, 1), translate: way("0 -6px", "none") }, ms, hold)),
    ];
  };

  if (!box.open) {
    const shut = measure();
    // 누른 뒤 브라우저가 칸을 열고, 화면을 그리기 전
    requestAnimationFrame(() => { if (box.open) play(shut, measure(), false); });
    return;
  }
  event.preventDefault();
  const full = measure();
  box.open = false;
  const shut = measure();
  box.open = true;
  const animations = play(shut, full, true);
  closing.set(box, animations);
  const finish = () => {
    if (closing.get(box) !== animations) return;
    closing.delete(box);
    box.open = false;
    for (const animation of animations) animation?.cancel();
  };
  const first = animations.find((animation) => animation);
  if (first) first.finished.then(finish, () => {});
  else finish();
}
