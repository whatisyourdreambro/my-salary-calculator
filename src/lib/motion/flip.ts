// 목록의 순서나 개수가 바뀔 때 남은 것들이 제자리로 미끄러진다(정렬·거르기용, 2026-12-26). 쓰는 쪽에서만 불러온다.
//
//   flip(listRef.current, () => flushSync(() => setSort("pay")));
//
// 화면에 보이는 것만, 12개까지. 옛 자리와 새 자리 사이에 광고가 있으면 미끄러지지 않고 새 자리에 바로 있다(광고 위를 지나가지 않는다).
// 바탕이 비치는 것(표의 줄)은 서로 스칠 때 글이 겹쳐 보인다 → ground 에 바탕색을 주면 움직이는 동안만 깔아 준다: flip(tbody, change, undefined, "hsl(var(--card))")
// leave 를 켜면 보이던 것이 화면 밖으로 밀려날 때도 끝까지 따라간다 — 긴 답이 열리며 아래 질문들이 내려가는 모습(Q&A).
// 새로 나타난 것이 여럿이면 stagger(ms) 만큼 차례로 떠오른다(기본은 함께). 열린 창(dialog) 안에서는 뒤에 가려진 쪽의 광고를 보지 않는다.
import { adBoxes, calm, holdsAd, move, MS, nearAd, ROW_RISE } from "./core";

export function flip(list: Element | null, change: () => void, items = ":scope > *", ground?: string, stagger = 0, leave = false) {
  if (!list || calm()) return change();
  const seen = (r: DOMRect) => r.height > 0 && r.bottom > 0 && r.top < window.innerHeight;
  // 숨어 있던 것(hidden)은 자리가 없었다 — 새로 나타난 것으로 본다
  const before = new Map(Array.from(list.querySelectorAll(items), (el) => [el, el.getBoundingClientRect()] as const).filter((entry) => entry[1].height > 0));
  change();
  const ads = list.closest("dialog[open]") ? [] : adBoxes();
  let fresh = 0;
  // 화면 반보다 멀리서 오는 것은 화면 반 거리에서 출발한다 — 긴 칸이 접힐 때 한동안 빈 화면이 보이지 않게
  const near = (distance: number) => Math.max(-innerHeight / 2, Math.min(innerHeight / 2, distance));
  const under = ground ? { backgroundColor: [ground, ground] } : {};
  for (const el of list.querySelectorAll(items)) {
    const now = el.getBoundingClientRect();
    const was = before.get(el);
    const going = leave && was !== undefined && !seen(now) && seen(was);
    if ((!seen(now) && !going) || holdsAd(el)) continue;
    // 새로 나타난 것은 살짝 떠오르고, 남은 것은 옛 자리에서 온다
    const path = { top: Math.min(now.top, was?.top ?? now.top), bottom: Math.max(now.bottom, was?.bottom ?? now.bottom), left: Math.min(now.left, was?.left ?? now.left), right: Math.max(now.right, was?.right ?? now.right) };
    if (nearAd(path, ads, 0)) continue;
    if (!was) move(el, { opacity: [0, 1], translate: [`0 ${ROW_RISE}px`, "none"], ...under }, MS.row, { delay: Math.min(fresh++, 8) * stagger });
    else if (going) move(el, { translate: [`${was.left - now.left}px ${was.top - now.top}px`, "none"], ...under }, MS.enter);
    else if (Math.abs(was.top - now.top) > 0.9 || Math.abs(was.left - now.left) > 0.9) move(el, { translate: [`${near(was.left - now.left)}px ${near(was.top - now.top)}px`, "none"], ...under }, MS.enter);
  }
}
