// 회사별 성과급 한 표(/insights/bonus-payout-history-2026, 2026-12-26)
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import BonusSeasonTable, { BONUS_CONVERT, PublicBonusTable, bonusNetAt60m } from "@/app/insights/bonus-payout-history-2026/BonusSeasonTable";
import PayoutHistoryTables from "@/app/insights/bonus-payout-history-2026/PayoutHistoryTables";
import { BONUS_SEASON_GROUPS, BONUS_SEASON_NEWS, BONUS_SEASON_ROWS, PUBLIC_BONUS_ROWS } from "@/data/bonusSeason2027";
import { COMPANY_BONUS_LINES } from "@/data/companyBonusLines";
import { getReportBySlug } from "@/data/reportsRegistry";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";

const PAGE = readFileSync("src/app/insights/bonus-payout-history-2026/page.tsx", "utf8");
const html = renderToStaticMarkup(createElement(BonusSeasonTable));

describe("회사별 성과급 한 표", () => {
  it("줄마다 회사 쪽과 출처가 있고, 채우지 않은 빈칸이 없다", () => {
    expect(BONUS_SEASON_ROWS.length).toBeGreaterThanOrEqual(45);
    for (const row of BONUS_SEASON_ROWS) {
      for (const [id] of row.companies) expect(companyRepository.getById(id), id).toBeDefined();
      expect(row.sourceUrl).toMatch(/^https?:\/\//);
      expect(row.sourceLabel).toMatch(/ 20\d\d-\d\d-\d\d$/);
      expect(BONUS_SEASON_GROUPS).toContain(row.group);
    }
    for (const row of PUBLIC_BONUS_ROWS) expect(companyRepository.getById(row.id), row.id).toBeDefined();
    expect(BONUS_SEASON_NEWS).toHaveLength(5);
    expect(html).not.toMatch(/⟦|⟧|undefined|NaN/);
  });

  it("삼성SDS — 받은 비율은 2025년분 8%, 2026년분 2~3%는 '예상'으로만 적는다(블로터·조선비즈 2026-12-31)", () => {
    const sds = BONUS_SEASON_ROWS.find((row) => row.companies.some(([id]) => id === "samsung-sds"))!;
    expect(sds.rate).toBe("연봉의 8%");
    expect(sds.status).toBe("1월 말, 2~3% 예상");
    expect(BONUS_SEASON_NEWS.find((item) => item.text.includes("삼성SDS"))!.text).toContain("2~3% 예상");
    expect(html).not.toMatch(/삼성SDS[^<]*(?:확정|지급했)/);
  });

  it("세후는 계산기와 같은 함수로 셈한다 — 삼성 47% 와 SK하이닉스 2,964%", () => {
    expect(html).toContain(`${Math.round(bonusNetAt60m(28_200_000) / 10_000).toLocaleString("ko-KR")}만원<span class="text-xs font-normal text-muted-blue"> (47%)</span>`);
    expect(html).toContain(`${Math.round(bonusNetAt60m(88_920_000) / 10_000).toLocaleString("ko-KR")}만원`);
    expect(BONUS_CONVERT.map((row) => row.percent)).toEqual([100, 200, 300, 400, 500, 700, 1000]);
    expect(PAGE).toContain('id="bonus-convert"');
  });

  it("공공기관 표는 2025년 금액이 큰 차례이고, 회사 쪽 한 줄의 금액과 같다", () => {
    const amounts = PUBLIC_BONUS_ROWS.map((row) => row.paid2025);
    expect(amounts).toEqual([...amounts].sort((a, b) => b - a));
    const table = renderToStaticMarkup(createElement(PublicBonusTable));
    for (const row of PUBLIC_BONUS_ROWS) {
      const line = COMPANY_BONUS_LINES[row.id];
      const label = `${Math.round(row.paid2025 / 10_000).toLocaleString("ko-KR")}만원`;
      expect(table, row.id).toContain(label);
      if (line?.meta.includes("(2025년") && line.meta.includes("경영평가 성과급")) expect(line.meta, row.id).toContain(label);
    }
  });

  it("종전의 세 표는 본문에 없고 마지막 광고 아래 자리에만 있다", () => {
    expect(PAGE).not.toMatch(/<PayoutTable|<PayoutHistoryTables/);
    const layout = readFileSync("src/app/insights/layout.tsx", "utf8");
    expect(layout.indexOf("{below}")).toBeGreaterThan(layout.indexOf("<PageFooterAds"));
    expect(renderToStaticMarkup(createElement(PayoutHistoryTables)).match(/<table/g)).toHaveLength(3);
  });

  it("검색 제목은 34자 이하이고, 내려받는 자료의 이름은 종전 그대로다", () => {
    const report = getReportBySlug("bonus-payout-history-2026")!;
    expect(report.seoTitle!.length).toBeLessThanOrEqual(34);
    // 54 → 55곳: 삼성SDS 줄을 더했다(2027-01-02)
    expect(report.description).toContain("회사 55곳");
    expect(report.datasetTitle).toMatch(/지급률 기록 — \d+개사 \d+건$/);
  });
});
