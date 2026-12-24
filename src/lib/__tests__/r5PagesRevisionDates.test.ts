// R5 PAGES — 날짜 남은 일(n1 skeptic-facts dates-01(b)·dates-02·dates-03): 네 쪽의 수정일 세 필드
// (OG modifiedTime, Article JSON-LD modifiedDate, 화면 PublishedMeta updatedDate)는 함께 움직여 같은 날을 가리킨다.
// 날짜 값 자체는 쪽마다 따로인 커밋이 정하고(마지막 내용 정정일, git log 로 확인), 사이트맵 ROUTE_OVERRIDES·원장은 통합 단계가
// 맞춘다(verify:sitemap 이 그 정합을 본다). 이 파일은 값이 아니라 '세 필드가 같은 날'만 고정해, 쪽 하나의 날짜 커밋을
// 되돌려도(세 필드가 함께 옛 날로) 초록으로 남는다.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const PAGES = [
  { route: "/tax-rates-2026", article: false },
  { route: "/year-end-tax-2026", article: true },
  { route: "/year-end-tax-settlement-2026", article: true },
  { route: "/year-end-tax-mid-resign", article: true },
];

const read = (route: string) =>
  readFileSync(resolve(process.cwd(), `src/app${route}/page.tsx`), "utf8").replace(/\r\n/g, "\n");

// KST 날짜만 비교(필드에 T00:00:00+09:00 이 붙은 쪽이 있다)
const day = (v: string) => v.slice(0, 10);

describe("수정일 세 필드가 같은 날", () => {
  it.each(PAGES)("$route", ({ route, article }) => {
    const src = read(route);
    const og = [...src.matchAll(/\bmodifiedTime: "([^"]+)"/g)].map((m) => day(m[1]));
    const ld = [...src.matchAll(/\bmodifiedDate: "([^"]+)"/g)].map((m) => day(m[1]));
    const shown = [...src.matchAll(/<PublishedMeta publishedDate="(\d{4}-\d{2}-\d{2})" updatedDate="(\d{4}-\d{2}-\d{2})"/g)];
    expect(og, `${route} OG modifiedTime 1회`).toHaveLength(1);
    expect(shown, `${route} PublishedMeta 1회`).toHaveLength(1);
    expect(ld, `${route} Article modifiedDate`).toHaveLength(article ? 1 : 0);
    const updated = shown[0][2];
    expect(og[0]).toBe(updated);
    if (article) expect(ld[0]).toBe(updated);
    // 수정일은 발행일보다 이르지 않다
    expect(updated >= shown[0][1]).toBe(true);
  });
});
