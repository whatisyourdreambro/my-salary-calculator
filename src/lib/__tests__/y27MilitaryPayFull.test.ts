// 군인 전체 호봉표(2026-12-26) — 별표 13 원문과 이미 쓰던 값이 같고, 표가 마지막 광고 아래에 있다.
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import MilitaryPayFullTable, { MILITARY_PAY_YEAR, militaryRaise } from "@/components/MilitaryPayFullTable";
import { MILITARY_OFFICER_STARTING_2026, MILITARY_PAY_2026 } from "@/lib/civilServantPay";
import { MILITARY_PAY_FULL, MILITARY_RANKS } from "@/lib/militaryPayFull";

const table = MILITARY_PAY_FULL[2026]!;
const at = (rank: (typeof MILITARY_RANKS)[number], hobong: number) => table.grid[hobong - 1][MILITARY_RANKS.indexOf(rank)];

describe("군인 봉급표 전체", () => {
  it("이미 쓰던 하사·소위 1호봉과 병사 봉급이 같다", () => {
    expect([at("하사", 1), at("소위", 1)]).toEqual(MILITARY_OFFICER_STARTING_2026.map((row) => row.pay));
    expect([table.extra.이등병, table.extra.일등병, table.extra.상등병, table.extra.병장]).toEqual(MILITARY_PAY_2026.map((row) => row.pay));
  });

  it("계급마다 별표 13 의 마지막 호봉까지 있다", () => {
    const last = Object.fromEntries(MILITARY_RANKS.map((rank, column) => [rank, table.grid.filter((row) => row[column] !== null).length]));
    expect(last).toEqual({ 소장: 13, 준장: 13, 대령: 15, 중령: 15, 소령: 14, 대위: 12, 중위: 7, 소위: 3, 준위: 27, 원사: 15, 상사: 19, 중사: 22, 하사: 10 });
    expect(at("원사", 15)).toBe(5_164_100);
  });

  it("지난해 표가 없는 해에는 인상률을 지어내지 않는다", () => {
    expect(militaryRaise(2026, ["하사"])).toBeNull();
    const html = renderToStaticMarkup(createElement(MilitaryPayFullTable));
    expect(html).toContain(`${MILITARY_PAY_YEAR}년 군인 봉급표 전체`);
    if (MILITARY_PAY_YEAR === 2026) expect(html).not.toContain("올랐습니다");
    expect(html.match(/<table/g)).toHaveLength(3);
  });

  it("표는 본문의 마지막 광고 아래에 있다", () => {
    const page = readFileSync("src/app/military-pay-2026/page.tsx", "utf8");
    expect(page.indexOf("<MilitaryPayFullTable />")).toBeGreaterThan(page.indexOf('<CoupangBanner responsive'));
    expect(page.indexOf("<MilitaryPayFullTable />")).toBeLessThan(page.indexOf("<Budget2027Section />"));
  });
});
