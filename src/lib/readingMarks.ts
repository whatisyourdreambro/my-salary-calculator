// src/lib/readingMarks.ts
//
// 읽는 글에서 눈이 먼저 가야 할 곳을 고른다 (2026-12-27) — 핵심 금액의 형광펜과, 표의 숫자 칸에 까는 막대. 순수 함수, 서버에서만 쓴다.
//   figureParts("과장 7,546만원(2024년 추정)")  → ["과장 ", false], ["7,546만원", true], ["(2024년 추정)", false]
//   markFigures(html)   금액·비율이 든 <strong> 에 data-ms-pen 을 단다
//   barTables(html)     같은 단위의 숫자가 나란한 칸 하나를 골라 막대(<i class="ms-cell-bar">)를 넣는다
//
// 지키는 것: 글자는 한 자도 바꾸지 않는다. 형광펜은 있는 태그에 속성만 달고, 막대는 칸 안에 떠 있는(absolute) 빈 태그라
// 줄바꿈도 높이도 그대로다 → 아래 광고가 움직이지 않는다. 막대 길이는 그 칸의 숫자를 가장 큰 값으로 나눈 몫 그대로다.

export type FigurePart = readonly [text: string, hit: boolean];

const NUMBER = String.raw`\d[\d,.]*(?:\s?[~∼-]\s?\d[\d,.]*)?\s?`;
const PERCENT = `${NUMBER}%`;
const WON = String.raw`${NUMBER}(?:(?:조|억|천만|만|천)(?:\s?\d[\d,.]*(?:억|천만|만|천))*(?:\s?원)?|원)`;
/** 금액 하나 — "1억 2,000만원", "4,135만", "150~200%", "3조 5,000억원". 같은 단위끼리면 둘 사이도 하나다 — "300만~500만원", "13.2%~16.5%" */
const AMOUNT = [PERCENT, WON].map((unit) => String.raw`${unit}(?:\s?[~∼]\s?${unit})?`).join("|");
const AMOUNT_RE = new RegExp(AMOUNT, "g");
/** 만·억으로 끝났는데 뒤에 세는 말이 오면 금액이 아니다 — "3만 명", "2억 배", "1천 곳", "10만 킬로". "1억부터"·"30억 자산"은 금액이다 */
const BIG_END = /[조억만천]$/;
const COUNTED = /^\s?(?:여?\s?명|곳|개(?!월|인|선)|건(?!강|물|설)|배(?!당|우)|가구|부(?!터|담|모|양|과|동)|주(?![가-힣]*식)|회(?!사)|번|톤|킬로|km|시간|편|쪽|자(?!산|금|녀|동|기|본))/;

/** 글 한 줄에서 금액·비율을 앞에서부터 max 개까지 짚는다. 하나만 더 있으면 그것까지(넷 가운데 셋만 칠하지 않는다). 조각을 이으면 언제나 원래 글이다 */
export function figureParts(text: string, max = 4): FigurePart[] {
  const out: FigurePart[] = [];
  let at = 0;
  // 낱말 가운데의 숫자(제3만…)나 금액이 아닌 것은 뺀다
  const all = [...text.matchAll(AMOUNT_RE)].filter(({ index, 0: hit }) => !/[A-Za-z가-힣\d]$/.test(text.slice(0, index)) && !(BIG_END.test(hit) && COUNTED.test(text.slice(index + hit.length))));
  for (const { index, 0: hit } of all.length > max + 1 ? all.slice(0, max) : all) {
    if (index > at) out.push([text.slice(at, index), false]);
    out.push([hit, true]);
    at = index + hit.length;
  }
  if (at < text.length || !out.length) out.push([text.slice(at), false]);
  return out;
}

/** figureParts 가 짚은 자리만 숫자로 — [시작, 끝, 시작, 끝, …]. 클라이언트 목록에 고르는 코드를 싣지 않으려고 서버에서 셈해 넘긴다 */
export function figureSpans(text: string, max?: number): number[] {
  let at = 0;
  return figureParts(text, max).flatMap(([part, hit]) => {
    const from = at;
    at += part.length;
    return hit ? [from, at] : [];
  });
}

const plain = (html: string) => html.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();

/** 굵은 글이 아니라 이름표인 것 — 질문, 차례, 끝에 쌍점이 붙은 머리말, 날짜만 */
const LABEL = /^(?:Q\.|[①-⑳]|\d+\s*(?:단계|[.)]\s)|D-|\d{4}\.\d{2}\.\d{2}$)|[:：]$/;
const HAS_AMOUNT = new RegExp(AMOUNT);
/** 이보다 길면 한 줄을 넘는다 — 칠하지 않는다 */
const LONGEST = 34;

/** 표·접힌 칸 제목 밖의 문단과 목록에서, 한 덩이에 하나·한 구역에 셋까지 형광펜 표시를 단다. 글자는 그대로다 */
export function markFigures(html: string, perSection = 3): string {
  return html
    .split(/(?=<h2\b)|(<table\b[\s\S]*?<\/table\s*>)/i)
    .filter((part) => part !== undefined)
    .map((part) => {
      if (/^<table\b/i.test(part)) return part;
      let left = perSection;
      return part.replace(/<(p|li)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, (block) => {
        if (!left) return block;
        let done = false;
        return block.replace(/<strong>([\s\S]*?)<\/strong>/gi, (whole, inner: string, offset: number) => {
          const text = plain(inner);
          const before = block.slice(0, offset);
          const inLink = before.lastIndexOf("<a") > before.lastIndexOf("</a");
          if (done || inLink || text.length > LONGEST || LABEL.test(text) || !HAS_AMOUNT.test(text)) return whole;
          done = true;
          left--;
          return `<strong data-ms-pen="">${inner}</strong>`;
        });
      });
    })
    .join("");
}

type Unit = "won" | "percent";

/** 칸 하나에 금액이나 비율 하나만 있을 때 그 값 — "약 2억 9,000만원", "16.5%", "2,236,300원". 다른 말이 섞이면 null */
export function cellValue(text: string): { unit: Unit; value: number } | null {
  const s = text.trim().replace(/^(?:약|연|월|세후)\s*/, "");
  const number = (digits: string | undefined) => (digits ? Number(digits.replace(/,/g, "")) : 0);
  const percent = /^(\d[\d,]*(?:\.\d+)?)\s?%$/.exec(s);
  if (percent) return { unit: "percent", value: number(percent[1]) };
  const won = /^(\d[\d,]*)\s?원$/.exec(s);
  if (won) return { unit: "won", value: number(won[1]) };
  const big = /^(?:(\d[\d,]*(?:\.\d+)?)억)?\s?(?:(\d[\d,]*(?:\.\d+)?)만)?\s?원?$/.exec(s);
  if (big && (big[1] || big[2])) return { unit: "won", value: number(big[1]) * 1e8 + number(big[2]) * 1e4 };
  return null;
}

/** 표에서 답이 되는 칸이 앞선다 — 세후, 그다음 평균·합계, 그다음 금액·한도, 끝으로 비율 */
const PREFERENCE = [/세후|실수령|환급|돌려받/, /평균|가운데|중위|합계|총액|연봉/, /금액|한도|상한|세금|보험료|부담|공제/, /율|비율|%/];
const rankOf = (head: string) => {
  // 세율표의 누진공제는 셈에 쓰는 값이지 답이 아니다 — 세율 칸이 앞선다
  const at = /누진/.test(head) ? -1 : PREFERENCE.findIndex((word) => word.test(head));
  return at < 0 ? PREFERENCE.length : at;
};

/**
 * 막대를 깔 칸 하나와 줄마다의 몫(0~1). 첫 칸(줄 이름)은 보지 않는다.
 * 숫자가 셋 넘게 같은 단위로 나란하고, 가장 작은 값이 가장 큰 값의 85% 를 넘지 않을 때만 — 다 비슷하면 막대가 말해 주는 것이 없다.
 */
export function barColumn(head: readonly string[], rows: readonly (readonly string[])[]): { column: number; shares: (number | null)[] } | null {
  const width = Math.max(0, ...rows.map((row) => row.length));
  let best: { column: number; shares: (number | null)[]; rank: number } | null = null;
  for (let column = 1; column < width; column++) {
    const values = rows.map((row) => cellValue(row[column] ?? ""));
    const known = values.filter((v) => v !== null);
    if (known.length < 3 || known.length < rows.length * 0.75 || new Set(known.map((v) => v.unit)).size > 1) continue;
    const top = Math.max(...known.map((v) => v.value));
    const low = Math.min(...known.map((v) => v.value));
    if (!(top > 0) || low > top * 0.85) continue;
    const rank = rankOf(head[column] ?? "");
    // 차례가 같으면 오른쪽 칸 — 표는 대개 왼쪽 조건에서 오른쪽 답으로 읽는다
    if (!best || rank <= best.rank) best = { column, rank, shares: values.map((v) => (v ? v.value / top : null)) };
  }
  return best && { column: best.column, shares: best.shares };
}

/** 칸 안에 떠 있는 막대 하나 — 값이 0 이면 두지 않는다 */
export const cellBar = (share: number | null) => (share ? `<i class="ms-cell-bar" data-ms-bar="" style="--v:${share.toFixed(3)}"></i>` : "");

const ROW = /<tr\b[^>]*>([\s\S]*?)<\/tr\s*>/gi;
const CELL = /<(td|th)\b[^>]*>([\s\S]*?)<\/\1\s*>/gi;

/** 글 속 표의 숫자 칸 하나에 막대를 깐다. 칸을 합친 표(rowspan·colspan)는 그대로 둔다 */
export function barTables(html: string): string {
  if (!/<table\b/i.test(html)) return html;
  return html.replace(/<table\b[^>]*>[\s\S]*?<\/table\s*>/gi, (table) => {
    if (/\b(?:row|col)span\s*=/i.test(table)) return table;
    const rows = [...table.matchAll(ROW)].map((row) => [...row[1].matchAll(CELL)].map((cell) => plain(cell[2])));
    if (rows.length < 4) return table;
    const picked = barColumn(rows[0], rows.slice(1));
    if (!picked) return table;
    let line = -1;
    return table
      .replace(ROW, (row) => {
        const bar = cellBar(line < 0 ? null : picked.shares[line]);
        line++;
        if (!bar) return row;
        let column = -1;
        return row.replace(CELL, (cell) => (++column === picked.column ? cell.replace(/^(<t[dh]\b[^>]*>)/i, `$1${bar}`) : cell));
      })
      .replace(/^<table\b/i, '<table data-ms-bars=""');
  });
}

/** 본문 HTML 에 두 표시를 모두 단다 — 광고 자리는 이미 정해진 뒤라 나누는 곳이 바뀌지 않는다 */
export const readingMarks = (html: string) => barTables(markFigures(html));

/** 표가 든 구역의 h2 id — 목차에 "표"라고 적어 준다 */
export function sectionsWithTable(html: string): Set<string> {
  const ids = new Set<string>();
  for (const section of html.split(/(?=<h2\b)/i)) {
    const id = /^<h2\b[^>]*\sid="([^"]+)"/i.exec(section)?.[1];
    if (id && /<table\b/i.test(section)) ids.add(id);
  }
  return ids;
}
