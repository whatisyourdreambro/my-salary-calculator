// 휴대폰에서 글 속 표의 금액이 쪼개지지 않게 다는 클래스 (2026-12-25) — src/lib/phoneTables.ts
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { fitPhoneTables, phoneTableMinWidth } from "@/lib/phoneTables";
import { koGuides } from "@/lib/guidesContent";
import { guideSupplements } from "@/lib/guides/supplements";

const table = (rows: string[][], attributes = "") =>
  `<table${attributes}><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`;

describe("휴대폰 표 너비 어림", () => {
  it("칸마다 가장 긴 낱말만 센다 — 띄어쓰기로는 줄이 나뉜다", () => {
    const short = phoneTableMinWidth(table([["연봉 1억 원을 받는 사람", "2,515만원"]]))!;
    const long = phoneTableMinWidth(table([["연봉1억원을받는사람", "2,515만원"]]))!;
    expect(short).toBeLessThan(long);
    // "2,515만원" = 숫자 4 + 쉼표 1 + 한글 2, 13px 글자에 여백 12.5px
    expect(phoneTableMinWidth(table([["가", "2,515만원"]]))).toBeCloseTo((0.87 + 4 * 0.67 + 0.3 + 2 * 0.87) * 13 + 25, 5);
  });
  it("태그는 폭으로 세지 않고, 줄바꿈 태그는 띄어쓰기로 본다", () => {
    expect(phoneTableMinWidth(table([["<strong>2,515만원</strong>", "가"]]))).toBe(phoneTableMinWidth(table([["2,515만원", "가"]])));
    expect(phoneTableMinWidth(table([["서울<br/>부산", "가"]]))).toBe(phoneTableMinWidth(table([["서울 부산", "가"]])));
  });
  it("세로로 합친 칸이나 최소 너비를 정한 표는 건드리지 않는다", () => {
    expect(phoneTableMinWidth('<table><tr><td rowspan="2">가</td><td>나</td></tr></table>')).toBeNull();
    const scroll = table([["가", "나"]], ' class="min-w-[640px]"');
    expect(fitPhoneTables(scroll, 74)).toBe(scroll);
  });
});

describe("표에 다는 클래스", () => {
  it("들어가는 화면 폭에 따라 셋 가운데 하나, 넘치면 달지 않는다", () => {
    const word = (n: number) => "가".repeat(n);
    expect(fitPhoneTables(table([[word(5), word(5)]]), 74)).toContain('<table class="ms-tight-table">');
    expect(fitPhoneTables(table([[word(11), word(11)]]), 74)).toContain('<table class="ms-fit-360">');
    expect(fitPhoneTables(table([[word(12), word(13)]]), 74)).toContain('<table class="ms-fit-390">');
    expect(fitPhoneTables(table([[word(20), word(20)]]), 74)).not.toContain("class=");
  });
  it("있던 클래스와 글자는 그대로 두고, 두 번 달지 않는다", () => {
    const html = `<p>앞</p>${table([["가", "나"]], ' class="w-full text-sm"')}<p>뒤</p>`;
    const once = fitPhoneTables(html, 74);
    expect(once).toContain('<table class="ms-tight-table w-full text-sm">');
    expect(fitPhoneTables(once, 74)).toBe(once);
    expect(once.replace("ms-tight-table ", "")).toBe(html);
  });
  it("여백이 있는 상자 안의 표는 그만큼 좁게 본다", () => {
    const eleven = table([["가".repeat(10), "가".repeat(10)]]);
    expect(fitPhoneTables(eleven, 74)).toContain("ms-fit-360");
    expect(fitPhoneTables(`<div class="bg-secondary/30 p-6 border">${eleven}</div>`, 74)).not.toContain("ms-fit-360");
    expect(fitPhoneTables(`<div class="p-6 border">글</div>${eleven}`, 74)).toContain("ms-fit-360"); // 닫힌 상자는 세지 않는다
  });
  it("광고가 내려가서 그대로 두기로 한 네 표는 실제 글에 있고, 클래스를 달지 않는다", () => {
    for (const slug of ["salary-negotiation-secret", "monthly-rent-tax-credit", "individual-vs-corporate-tax", "couple-split-bonus-year-2026"]) {
      const content = koGuides.find((g) => g.slug === slug)!.content;
      const tables = [...content.matchAll(/<table\b[\s\S]*?<\/table>/g)].map(([t]) => t);
      const untouched = tables.filter((t) => fitPhoneTables(t, 74) === t && !/min-w-|rowspan/.test(t));
      expect(untouched.length, slug).toBeGreaterThan(0);
    }
  });
  it("모든 가이드 본문과 보강에서 글자와 표 수가 바뀌지 않는다", () => {
    const text = (html: string) => html.replace(/<[^>]*>/g, "");
    let tagged = 0;
    for (const html of [...koGuides.map((g) => g.content), ...Object.values(guideSupplements)]) {
      const out = fitPhoneTables(html, 74);
      if (text(out) !== text(html)) throw new Error(text(html).slice(0, 80));
      tagged += (out.match(/\bms-(?:tight-table|fit-3\d0)\b/g) ?? []).length;
    }
    expect(tagged).toBeGreaterThan(200);
  });
  it("세 클래스의 스타일이 globals.css 에 있고 640px 미만에서만 쓴다", () => {
    const css = readFileSync("src/app/globals.css", "utf8");
    expect(css).toMatch(/@media \(min-width: 360px\) and \(max-width: 639\.98px\) \{ \.ms-fit-360 :is\(th, td\) \{ word-break: keep-all; \} \}/);
    expect(css).toMatch(/@media \(min-width: 390px\) and \(max-width: 639\.98px\) \{ \.ms-fit-390 :is\(th, td\) \{ word-break: keep-all; \} \}/);
  });
});
