// R5 TABLES — 공시기업 연봉 밴드 표 라벨 정정 고정 (RL-40 335a8f26096a 의 라벨 절반, SG-04·CL-04②)
//
// 밴드 표 값은 DART 사업보고서 직원 현황의 Σ연간급여총액 ÷ Σ인원(dartDisclosed avgSalaryManwonRaw)이다.
// 회사가 공시한 1인평균급여액이 아니므로 '추정이 아닌 공식 수치'·'공시 평균연봉' 으로 부르지 않는다.
// 행·링크·괴리 필터(dartReport.ts)는 이 묶음에서 바꾸지 않는다 — 12/1 구글 판독 뒤 GRID 몫.
import fs from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import ListedSalaryBandTable from "@/components/ListedSalaryBandTable";
import { dartReportStats, getListedBySalaryBand } from "@/lib/salary-data/dartReport";

const SRC = "src/components/ListedSalaryBandTable.tsx";

describe("밴드 표 설명·머리글", () => {
  it("산정치에 '공식' 라벨을 붙이지 않고 산식과 사업연도를 밝힌다", () => {
    const src = fs.readFileSync(SRC, "utf8");
    expect(src).not.toContain("추정이 아닌 공식");
    expect(src).not.toContain(">공시 평균연봉</th>");
    expect(src).toContain('<th className="whitespace-nowrap py-2.5 px-2 font-bold sm:px-3">급여총액÷인원</th>');
    expect(src).toContain("{dartReportStats.rankYear} 사업연도 DART 사업보고서 직원 현황의 연간 급여총액을 인원으로 나눈 값이");
    // 공시기업 명칭은 그대로(10/4 명칭)
    expect(src).toContain("인 공시기업입니다.");
  });

  it("렌더 결과: 사업연도가 데이터 기준 연도로 찍히고 행은 그대로 나온다", () => {
    const annualWon = 50_000_000;
    const rows = getListedBySalaryBand(annualWon);
    expect(rows.length).toBeGreaterThanOrEqual(3);
    const html = renderToStaticMarkup(createElement(ListedSalaryBandTable, { annualWon }));
    expect(html).toContain(`${dartReportStats.rankYear} 사업연도 DART 사업보고서 직원 현황`);
    expect(html).toContain(">급여총액÷인원</th>");
    expect(html).not.toContain("공식");
    // 행 수 = 데이터 함수 결과 그대로 (행·링크 무변경)
    expect(html.split("<tr ").length - 1 - 1).toBe(rows.length);
    const linked = rows.filter((r) => r.href);
    expect(linked.length).toBeGreaterThan(0);
    for (const r of linked) expect(html).toContain(`href="${r.href}"`);
  });
});
