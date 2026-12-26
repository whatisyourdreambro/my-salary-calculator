// 서버가 그린 순위 표에서 업종과 이름으로 줄을 거른다 (2026-12-27). 방문자가 거르기 칸을 처음 쓸 때만 받는다(RankFilterRuntime).
import { flip } from "@/lib/motion/flip";

export interface RankRow {
  group: string;
  name: string;
  /** 거르기 전에는 숨겨 두는 줄(위 표에 이미 있는 1~30위) */
  top: boolean;
}

const plain = (text: string) => text.toLowerCase().replace(/\s+/g, "");

/** 보일 줄인가 — 고른 것도 친 것도 없으면 처음 모습(31위부터) */
export function rowShown(row: RankRow, group: string, query: string): boolean {
  const word = plain(query);
  if (!group && !word) return !row.top;
  return (!group || row.group === group) && plain(row.name + row.group).includes(word);
}

/** 줄에서 찾을 글 — 둘째 칸의 두 글(회사 이름, 업종)을 BigCompanyTable 이 이 차례로 그린다 */
const wordsOf = (row: HTMLElement) => Array.from((row as HTMLTableRowElement).cells[1].children, (el) => el.textContent ?? "");

/** 1~30위 줄은 위 표에 있다 — 처음 거를 때 베껴 와 숨겨 둔다(서버 HTML 에 같은 줄을 두 번 싣지 않는다) */
function bringTop(body: Element, above: Element | null) {
  if (!above || body.querySelector("[data-top]")) return;
  body.prepend(...Array.from(above.children, (row) => {
    const copy = row.cloneNode(true) as HTMLElement;
    copy.dataset.top = "";
    copy.dataset.msScene = ""; // 아직 움직이지 않은 줄을 베껴도 끝난 모습으로
    copy.hidden = true;
    return copy;
  }));
}

/** above 는 1~30위가 든 위 표의 tbody, from 은 누른 것이거나 글을 친 칸 */
export function filterRows(box: Element, body: Element, above: Element | null, from: Element) {
  bringTop(body, above);
  const input = box.querySelector("input")!;
  const chips = Array.from(box.querySelectorAll<HTMLElement>("[data-pick]"));
  const all = chips[0];
  const chip = from.closest<HTMLElement>("[data-pick]");
  const clear = from.closest("[data-clear]");
  if (clear) input.value = "";
  const now = chips.find((el) => el.getAttribute("aria-pressed") === "true") || all;
  // 고른 업종을 다시 누르면 전체로 돌아간다
  const next = clear ? all : chip ? (chip === now ? all : chip) : now;
  chips.forEach((el) => el.setAttribute("aria-pressed", String(el === next)));

  const group = next.dataset.pick || "";
  const picking = Boolean(group || plain(input.value));
  let shown = 0;
  flip(body, () => {
    for (const row of Array.from(body.children) as HTMLElement[]) {
      const [name, own] = wordsOf(row);
      row.hidden = !rowShown({ group: own, name, top: row.dataset.top !== undefined }, group, input.value);
      if (!row.hidden) shown++;
    }
  }, undefined, "hsl(var(--card))");
  box.querySelector("[data-count]")!.textContent = picking ? `${shown}곳` : "";
  box.querySelector<HTMLElement>("[data-clear]")!.hidden = !picking;
  box.querySelector<HTMLElement>("[data-none]")!.hidden = shown > 0;
  if (clear) input.focus();
}
