// 글 속의 어려운 말에 점선이 그어지고, 누르면 그 자리에 한 줄 뜻이 뜬다 (2026-12-27). 가이드에서만, 쪽이 한가해진 뒤 받는다(guides/ReadingBar.tsx).
//
//  - 태그를 넣지 않는다: 브라우저의 글자 칠하기(CSS Custom Highlight)로 점선만 긋는다 → 줄바꿈도 광고 자리도 그대로다. 없는 브라우저는 점선이 없다
//    (그래도 목차를 펼치면 '이 글에 나온 말'이 있다 — 자판과 화면 읽기 도구도 거기서 뜻을 본다).
//  - 뜻은 body 끝에 떴다가, 다른 곳을 누르거나 Esc 를 누르거나 멀리 스크롤하면 사라진다. 광고에서 24px 안쪽에는 띄우지 않는다.
import { placeBubble } from "./copyRow";
import { adBoxes, move, MS, rect } from "./core";

export interface Term {
  word: string;
  slug: string;
  meaning: string;
}

/** 손가락이 글자 옆에 조금 벗어나도 누른 것으로 본다(px) */
const SLACK = 8;
const FAR = 260;

const caretAt = (x: number, y: number): [Node, number] | null => {
  const doc = document as Document & { caretRangeFromPoint?: (x: number, y: number) => Range | null };
  if (doc.caretPositionFromPoint) {
    const spot = doc.caretPositionFromPoint(x, y);
    return spot && [spot.offsetNode, spot.offset];
  }
  const range = doc.caretRangeFromPoint && doc.caretRangeFromPoint(x, y);
  return range ? [range.startContainer, range.startOffset] : null;
};

/** 글에서 그 말이 처음 나온 자리들 — 제목·표·링크 안은 빼고, 말마다 하나 */
function findTerms(terms: readonly Term[]): { term: Term; range: Range }[] {
  const left = new Set(terms);
  const found: { term: Term; range: Range }[] = [];
  document.querySelectorAll("article .prose").forEach((prose) => {
    const walker = document.createTreeWalker(prose, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode() as Text | null; node && left.size; node = walker.nextNode() as Text | null) {
      if (!node.parentElement!.closest("p,li") || node.parentElement!.closest("a,table,summary,h2,h3")) continue;
      for (const term of left) {
        const at = node.data.indexOf(term.word);
        if (at < 0 || (at && /[가-힣A-Za-z0-9]/.test(node.data[at - 1]))) continue;
        const range = document.createRange();
        range.setStart(node, at);
        range.setEnd(node, at + term.word.length);
        found.push({ term, range });
        left.delete(term);
      }
    }
  });
  return found;
}

export function watchTerms(terms: readonly Term[]): () => void {
  if (!terms.length || !("highlights" in CSS)) return () => {};
  const found = findTerms(terms);
  CSS.highlights.set("ms-term", new Highlight(...found.map(({ range }) => range)));
  let bubble: HTMLElement | null = null;
  let y = 0;
  const close = () => {
    const old = bubble;
    bubble = null;
    if (!old) return;
    const gone = move(old, { opacity: [1, 0], translate: ["none", "0 -6px"] }, MS.close);
    if (gone) gone.finished.then(() => old.remove(), () => old.remove());
    else old.remove();
  };
  const open = (term: Term, range: Range, x: number) => {
    const el = document.createElement("div");
    el.className = "ms-term";
    el.setAttribute("role", "status");
    const name = document.createElement("b");
    name.textContent = term.word;
    const meaning = document.createElement("p");
    meaning.textContent = term.meaning;
    const link = document.createElement("a");
    link.href = "/glossary/" + encodeURIComponent(term.slug);
    link.textContent = "용어 사전에서 더 보기";
    el.append(name, meaning, link);
    document.body.append(el);
    const header = document.querySelector("header");
    const bar = document.querySelector(".ms-reading[data-bar=in]");
    const line = range.getBoundingClientRect();
    const spot = placeBubble(line, rect(range.startContainer.parentElement!.closest(".prose")!), { width: el.offsetWidth, height: el.offsetHeight }, x, rect(bar || header || document.body).bottom, adBoxes());
    if (!spot) return el.remove();
    el.style.left = spot.left + scrollX + "px";
    el.style.top = spot.top + scrollY + "px";
    // 말이 있는 쪽을 축으로 부풀어 오른다
    el.style.transformOrigin = x - spot.left + "px " + (spot.top < line.top ? "100%" : "0%");
    bubble = el;
    y = scrollY;
  };
  const click = (event: MouseEvent) => {
    const { target, clientX, clientY } = event;
    if (bubble && target instanceof Node && bubble.contains(target)) return;
    close();
    if (!(target instanceof Element) || target.closest("a,button")) return;
    const caret = caretAt(clientX, clientY);
    const hit = caret && found.find(({ range }) => range.isPointInRange(caret[0], caret[1]) && Array.from(range.getClientRects()).some((r) => clientX > r.left - SLACK && clientX < r.right + SLACK && clientY > r.top - SLACK && clientY < r.bottom + SLACK));
    if (hit) open(hit.term, hit.range, clientX);
  };
  const key = (event: KeyboardEvent) => { if (event.key === "Escape") close(); };
  const scroll = () => { if (bubble && Math.abs(scrollY - y) > FAR) close(); };
  document.addEventListener("click", click);
  document.addEventListener("keydown", key);
  addEventListener("scroll", scroll, { passive: true });
  return () => {
    CSS.highlights.delete("ms-term");
    if (bubble) bubble.remove();
    document.removeEventListener("click", click);
    document.removeEventListener("keydown", key);
    removeEventListener("scroll", scroll);
  };
}
