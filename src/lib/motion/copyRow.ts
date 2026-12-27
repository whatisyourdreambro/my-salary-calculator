// 표의 줄을 누르면 그 줄에 색이 남고, 바로 위에 "이 줄 복사 · 표 복사"가 뜬다 (2026-12-27). 표를 처음 누를 때 받는다(components/TableTools.tsx).
//
//  - 색이 남은 줄은 넓은 표를 옆으로 밀어도 내 줄을 놓치지 않게 한다. 한 번 더 누르면 지워진다.
//  - 복사하면 단추가 ✓ 로 바뀌고, 담긴 줄들이 위에서 아래로 한 번 빛난다. 글에는 출처가 함께 담긴다(CopyAttribution 과 같은 말).
//  - 단추는 body 끝에 떴다가 사라진다 → 표와 글은 그대로이고 높이도 바뀌지 않는다. 광고에서 24px 안쪽에는 띄우지 않는다.
//  - 링크를 누르거나 글을 끌어 고르는 중이면 아무 일도 없다.
import { trackEvent } from "@/lib/analytics";
import { publicShareUrl } from "@/lib/sharePolicy";
import { adBoxes, move, MS, nearAd, rect, STAGGER } from "./core";

const PICKED = "data-ms-picked";
/** 단추와 광고 사이 / 단추와 줄 사이(px) / 저절로 사라지는 시간(ms) */
const CLEAR = 24;
const GAP = 6;
const STAY = 6000;
const DONE = 1500;

const words = (el: Element) => (el instanceof HTMLElement ? el.innerText : el.textContent || "").replace(/\s+/g, " ").trim();
const cells = (row: Element) => Array.from(row.children).map(words);

/** 줄 하나를 말로 — "과장: 평균 연봉 9,146만원 · 세후 월급 603만원". 칸 이름이 없으면 값만 잇는다 */
export function rowText(head: readonly string[], row: readonly string[]): string {
  const rest = row.slice(1).map((value, i) => [head[i + 1], value].filter(Boolean).join(" ")).filter((_, i) => row[i + 1]);
  return rest.length ? `${row[0]}: ${rest.join(" · ")}` : row[0];
}

/** 표 전체를 붙여 넣기 좋은 글로 — 칸은 탭, 줄은 줄바꿈(엑셀·구글 시트가 칸으로 읽는다) */
export const tableText = (rows: readonly (readonly string[])[]) => rows.map((row) => row.join("\t")).join("\n");

const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
/** 블로그 편집기와 문서에는 표 모양 그대로 */
export const tableHtml = (rows: readonly (readonly string[])[], source: string) =>
  `<table border="1">${rows.map((row, i) => `<tr>${row.map((cell) => (i ? `<td>${escape(cell)}</td>` : `<th>${escape(cell)}</th>`)).join("")}</tr>`).join("")}</table><p>${escape(source)}</p>`;

let bubble: HTMLElement | null = null;
let timer = 0;

function close() {
  clearTimeout(timer);
  const old = bubble;
  bubble = null;
  if (!old) return;
  const gone = move(old, { opacity: [1, 0], translate: ["none", "0 -6px"] }, MS.close);
  if (gone) gone.finished.then(() => old.remove(), () => old.remove());
  else old.remove();
}

const later = (ms: number) => {
  clearTimeout(timer);
  timer = window.setTimeout(close, ms);
};

async function copy(text: string, html: string) {
  const { clipboard } = navigator;
  if (html && "ClipboardItem" in window && typeof clipboard.write === "function") {
    try {
      await clipboard.write([new ClipboardItem({ "text/plain": new Blob([text], { type: "text/plain" }), "text/html": new Blob([html], { type: "text/html" }) })]);
      return;
    } catch {
      // 표 모양을 담지 못하는 브라우저 — 글로 담는다
    }
  }
  await clipboard.writeText(text);
}

const COPY = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>';
const TICK = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" data-ms-enter="pop"><path d="M20 6 9 17l-5-5"/></svg>';

const label = (button: Element, icon: string, text: string) => {
  const span = document.createElement("span");
  span.textContent = text;
  button.replaceChildren(document.createRange().createContextualFragment(icon), span);
};

/** 줄 위(머리글에 가리면 아래)에서 광고와 떨어진 자리. 없으면 null */
export function placeBubble(row: DOMRect, box: DOMRect, size: { width: number; height: number }, x: number, ceiling: number, ads: readonly DOMRect[]) {
  const left = Math.min(Math.max(x - size.width / 2, Math.max(8, box.left)), Math.min(innerWidth - 8, box.right) - size.width);
  for (const top of [row.top - size.height - GAP, row.bottom + GAP]) {
    const spot = { top, bottom: top + size.height, left, right: left + size.width };
    if (top > ceiling && !nearAd(spot, ads, CLEAR)) return { left, top };
  }
  return null;
}

function float(el: HTMLElement, row: Element, table: Element, x: number): boolean {
  document.body.append(el);
  const header = document.querySelector("header");
  const bar = document.querySelector(".ms-reading[data-bar=in]");
  const spot = placeBubble(rect(row), rect(table.parentElement!), { width: el.offsetWidth, height: el.offsetHeight }, x, rect(bar || header || document.body).bottom, adBoxes());
  if (!spot) {
    el.remove();
    return false;
  }
  el.style.left = spot.left + scrollX + "px";
  el.style.top = spot.top + scrollY + "px";
  bubble = el;
  return true;
}

/** 표를 처음 만난 사람에게 한 번 알려 준다 — 줄 하나가 살짝 빛나고 그 위에 말이 뜬다 */
export function hintRow(table: HTMLTableElement) {
  if (bubble) return;
  const row = Array.from(table.tBodies[0]?.rows ?? []).filter((line) => rect(line).top > innerHeight * 0.25 && rect(line).bottom < innerHeight * 0.8)[1];
  if (!row) return;
  const el = document.createElement("div");
  el.className = "ms-copy";
  el.dataset.hint = "";
  el.setAttribute("aria-hidden", "true");
  el.textContent = "줄을 누르면 복사할 수 있어요";
  if (!float(el, row, table, innerWidth / 2)) return;
  move(row, { backgroundColor: ["transparent", "hsl(var(--link) / 0.18)", "transparent"] }, 760);
  later(3400);
}

/** 표의 줄 하나를 눌렀다 */
export function tapRow(row: Element, x: number) {
  const table = row.closest("table")!;
  const was = row.hasAttribute(PICKED);
  document.querySelectorAll(`[${PICKED}]`).forEach((el) => el.removeAttribute(PICKED));
  close();
  if (was) return;
  row.setAttribute(PICKED, "");

  const el = document.createElement("div");
  el.className = "ms-copy";
  el.setAttribute("role", "group");
  el.setAttribute("aria-label", "표 복사");
  const one = document.createElement("button");
  const all = document.createElement("button");
  one.type = all.type = "button";
  label(one, COPY, "이 줄 복사");
  label(all, COPY, "표 복사");
  el.append(one, all);
  if (!float(el, row, table, x)) return;
  later(STAY);

  const lines = Array.from(table.rows);
  const head = table.tHead ? cells(table.tHead.rows[table.tHead.rows.length - 1]) : [];
  const url = publicShareUrl(location.pathname);
  const source = "출처: 머니샐러리" + (url ? " " + url : "");
  const take = (button: Element, other: Element, text: string, html: string, shine: Element[]) => {
    copy(text, html).then(() => {
      if (bubble !== el) return;
      other.remove();
      label(button, TICK, "복사했어요");
      button.setAttribute("role", "status");
      trackEvent("copy_with_source", { page_path: location.pathname, text_length: text.length });
      shine.slice(0, 9).forEach((line, i) => move(line, { backgroundColor: ["transparent", "hsl(var(--link) / 0.22)", "transparent"] }, 620, { delay: i * STAGGER }));
      later(DONE);
    }, () => {
      label(button, "", "복사하지 못했어요");
      later(DONE);
    });
  };
  one.addEventListener("click", () => take(one, all, rowText(head, cells(row)) + "\n" + source, "", [row]));
  all.addEventListener("click", () => {
    const rows = lines.map(cells);
    take(all, one, tableText(rows) + "\n\n" + source, tableHtml(rows, source), lines.filter((line) => rect(line).bottom > 0 && rect(line).top < innerHeight));
  });
}
