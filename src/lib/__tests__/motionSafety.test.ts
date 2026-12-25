// 움직임 효과(2026-12-25)가 광고를 건드리지 않는지 지킨다: 움직이는 목록 안에 광고가 없고, 효과는 자리를 차지하지 않는다.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/components/AdPlacement", () => ({ InArticleAd: () => null }));
import SalaryResultCard from "@/components/SalaryResultCard";

const css = readFileSync("src/app/globals.css", "utf8").replace(/\r\n/g, "\n");
const files = readdirSync("src", { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".tsx") && !f.includes("__tests__"));
const AD = /<(?:\w*Ad|\w*AdSlot|AdUnit|CoupangBanner\w*|ins)\b/;

describe("움직임 효과", () => {
  it("떠오르는 목록(ms-rise-list)을 쓰는 파일에는 광고 자리가 없고, 링크 카드만 움직인다", () => {
    const users = files.filter((f) => readFileSync(join("src", f), "utf8").includes("ms-rise-list"));
    expect(users.length).toBeGreaterThanOrEqual(12);
    for (const f of users) expect(readFileSync(join("src", f), "utf8"), f).not.toMatch(AD);
    expect(css).toContain(".ms-rise-list > :is(a, li) {");
  });

  it("새 키프레임은 투명도와 이동·크기만 바꾸고 끝난 뒤 변형을 남기지 않는다", () => {
    for (const name of ["ms-rise", "ms-logo-bar-in", "ms-result-tick", "ms-icon-rise"]) {
      const body = css.match(new RegExp(`@keyframes ${name} \\{(.+)\\}\\n`))?.[1] ?? "";
      expect(body, name).not.toBe("");
      expect(body.replace(/from|to|opacity|transform|translateY?|scaleX|none|px|[\s{}();:,.\d-]/g, ""), name).toBe("");
    }
    const rules = css.match(/animation(?:-fill-mode)?:[^;}]+/g) ?? [];
    expect(rules.length).toBeGreaterThanOrEqual(10);
    for (const rule of rules) expect(rule).not.toMatch(/\b(?:both|forwards)\b/);
  });

  it("공제 비율 줄은 절대 위치라 결과 카드 높이가 그대로고, 몫의 합은 1 이다", () => {
    expect(css).toMatch(/\.ms-share-row > dt > div::after \{\n {2}content: ""; position: absolute;/);
    expect(css).not.toContain(".ms-share-row::after"); // 글자의 조상에 두면 CI 대비 검사가 판정하지 못한다
    const props = { monthlyNet: 2_900_000, totalDeduction: 400_000, breakdown: { pension: 150_000, health: 110_000, longTermCare: 15_000, employment: 27_000, incomeTax: 89_000, localTax: 9_000 } };
    const html = renderToStaticMarkup(createElement(SalaryResultCard, props));
    const shares = [...html.matchAll(/--share:([\d.]+)/g)].map((m) => Number(m[1]));
    expect(shares).toHaveLength(5);
    expect(shares.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 2);
    expect(html).not.toContain("ms-result-tick"); // 서버 렌더 쪽(/salary/[amount])은 금액 효과가 없다
    expect(renderToStaticMarkup(createElement(SalaryResultCard, { ...props, stale: false }))).toContain('class="ms-result-tick"');
    const zero = renderToStaticMarkup(createElement(SalaryResultCard, { ...props, totalDeduction: 0 }));
    expect([...zero.matchAll(/--share:([\d.]+)/g)].every((m) => m[1] === "0")).toBe(true);
  });
});
