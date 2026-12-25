// src/lib/phoneTables.ts
// 휴대폰에서 글(가이드) 속 표의 금액·낱말이 "2,515만/원"처럼 두 줄로 쪼개지지 않게, 표마다 알맞은 클래스를 단다.
//
// 2026-12-25 실측(360px 화면, 867쪽): 311쪽의 표에서 숫자가 쪼개졌다. 모든 표에 word-break: keep-all 을 주면 넓은 표가
// 옆으로 넘친다(글 속 표는 옆으로 미는 상자가 없는 것이 많다). 그래서 낱말을 지킬 때 필요한 너비를 글꼴 폭으로 어림해
// 화면에 들어가는 표에만 단다. 어림은 넉넉한 쪽이다 — 띄어쓰기에서만 줄이 나뉘고 모든 글자가 굵다고 본다.
// 스타일은 globals.css 의 640px 미만 규칙(ms-tight-table·ms-fit-360·ms-fit-390). 넓은 화면은 그대로다.

/** 13px 글자, 좌우 여백 6px 씩(ms-tight-table 과 같은 값). 0.5px 는 반올림 여유 */
const FONT_PX = 13;
const CELL_PADDING_PX = 12.5;

/** 굵은 본문 글꼴의 글자 폭(em) — 사이트 글꼴 실측값을 위로 반올림 */
function charEm(ch: string): number {
  if (/[0-9]/.test(ch)) return 0.67;
  if (/[,.:;'!|·]/.test(ch)) return 0.3;
  if (/[()[\]/]/.test(ch)) return 0.4;
  if (/[-–]/.test(ch)) return 0.5;
  if (/[~+=×<>]/.test(ch)) return 0.67;
  if (/[a-z]/.test(ch)) return /[mw]/.test(ch) ? 0.9 : 0.6;
  if (/[A-Z]/.test(ch)) return /[MW]/.test(ch) ? 1.02 : 0.75;
  if (/[가-힣ㄱ-ㅎㅏ-ㅣ]/.test(ch)) return 0.87;
  return 1.02;
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\u00a0", middot: "·", ndash: "–", mdash: "—" };

/** 칸 안에서 줄이 나뉠 수 없는 가장 긴 조각의 폭(px) */
function widestWordPx(cellHtml: string): number {
  const text = cellHtml
    .replace(/<br\s*\/?>|<\/?(?:p|div|ul|ol|li)\b[^>]*>/gi, " ")
    .replace(/<[^>]*>/g, "")
    .replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (whole, code: string) => {
      if (!code.startsWith("#")) return ENTITIES[code.toLowerCase()] ?? whole;
      return String.fromCodePoint(code[1].toLowerCase() === "x" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10));
    });
  let widest = 0;
  for (const word of text.split(/[ \t\r\n]+/)) {
    let em = 0;
    for (const ch of word) em += charEm(ch);
    widest = Math.max(widest, em);
  }
  return widest * FONT_PX;
}

/** 낱말을 지키면 줄이 늘어 아래 광고가 4~30px 내려가는 표(2026-12-25 실측, 187편 가운데 4편) — 첫 줄 글자로 가리킨다 */
const AS_IS = new Set([
  "상대의질문피해야할답모범답안", // salary-negotiation-secret
  "총급여공제율최대공제액(한도연1,000만원)", // monthly-rent-tax-credit
  "구분세율(과세표준기준)", // individual-vs-corporate-tax
  "상황A가공제B가공제부부소득세차이", // couple-split-bonus-year-2026
]);
const headerKey = (tableHtml: string) => (/<tr\b[\s\S]*?<\/tr\s*>/i.exec(tableHtml)?.[0] ?? "").replace(/<[^>]*>/g, "").replace(/\s+/g, "");

/** 낱말을 하나도 쪼개지 않을 때 표가 필요로 하는 너비(px). 셀 수 없는 모양(rowspan·최소 너비 지정)이거나 그대로 두기로 한 표면 null */
export function phoneTableMinWidth(tableHtml: string): number | null {
  const open = /^<table\b[^>]*>/i.exec(tableHtml)?.[0] ?? "";
  if (/min-w-|min-width/i.test(open) || AS_IS.has(headerKey(tableHtml)) || /\browspan\s*=/i.test(tableHtml)) return null;
  const columns: number[] = [];
  for (const [, row] of tableHtml.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr\s*>/gi)) {
    let column = 0;
    for (const [, , attributes, inner] of row.matchAll(/<(td|th)\b([^>]*)>([\s\S]*?)<\/\1\s*>/gi)) {
      const span = Number(/\bcolspan\s*=\s*["']?(\d+)/i.exec(attributes)?.[1] ?? 1);
      if (span === 1) columns[column] = Math.max(columns[column] ?? 0, widestWordPx(inner) + CELL_PADDING_PX);
      column += span;
    }
  }
  if (columns.length < 2) return null;
  return columns.reduce((sum, width) => sum + (width ?? CELL_PADDING_PX), 0);
}

/** 표를 둘러싼 상자들의 좌우 여백과 테두리(px) — Tailwind p-*·px-* 만 본다(가이드 글에는 p-4~p-8 상자뿐) */
function enclosingPadding(before: string): number {
  const open: number[] = [];
  for (const [tag, attributes = ""] of before.matchAll(/<\/div\s*>|<div\b([^>]*)>/gi)) {
    if (tag.startsWith("</")) {
      open.pop();
      continue;
    }
    const names = /\bclass\s*=\s*"([^"]*)"/i.exec(attributes)?.[1] ?? "";
    const step = Number(/(?:^|\s)px-(\d+)(?=\s|$)/.exec(names)?.[1] ?? /(?:^|\s)p-(\d+)(?=\s|$)/.exec(names)?.[1] ?? 0);
    open.push(step * 8 + (/(?:^|\s)border(?=\s|$)/.test(names) ? 2 : 0));
  }
  return open.reduce((sum, px) => sum + px, 0);
}

/**
 * 글 HTML 속 표에 휴대폰용 클래스를 단다. inset 은 화면 너비에서 표가 놓이는 칸 너비를 뺀 값
 * (가이드 본문 74px, 광고 아래 보강 32px — 320~390px 화면 실측). 글자는 바꾸지 않는다.
 */
export function fitPhoneTables(html: string, inset: number): string {
  if (!/<table\b/i.test(html)) return html;
  return html.replace(/<table\b[^>]*>[\s\S]*?<\/table\s*>/gi, (table, offset: number) => {
    const width = phoneTableMinWidth(table);
    if (width === null) return table;
    const room = inset + enclosingPadding(html.slice(0, offset));
    const fits = (viewport: number) => width <= viewport - room;
    const name = fits(320) ? "ms-tight-table" : fits(360) ? "ms-fit-360" : fits(390) ? "ms-fit-390" : "";
    if (!name || /\bms-(?:tight-table|fit-)/.test(/^<table\b[^>]*>/i.exec(table)![0])) return table;
    return table.replace(/^<table\b([^>]*)>/i, (_open, attributes: string) =>
      /\bclass\s*=\s*"/i.test(attributes)
        ? `<table${attributes.replace(/\bclass\s*=\s*"/i, (start) => `${start}${name} `)}>`
        : `<table class="${name}"${attributes}>`,
    );
  });
}
