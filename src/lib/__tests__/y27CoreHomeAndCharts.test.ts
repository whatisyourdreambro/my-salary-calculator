// 홈·연봉 계산기·차트 정리(2026-12-25)가 되돌아가지 않게 지킨다.
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import SalaryTierCard from "@/components/SalaryTierCard";
import HomeSeoSection from "@/components/home/HomeSeoSection";
import { CURRENT_RATES_YEAR } from "@/config/currentRates";

const read = (file: string) => readFileSync(file, "utf8").replace(/\r\n/g, "\n");

describe("홈 바로가기", () => {
  it("현행 연도 표와 2027 표를 모두 잇고 같은 주소를 두 번 쓰지 않는다", () => {
    const html = renderToStaticMarkup(createElement(HomeSeoSection));
    expect(html).toContain(`href="/table/${CURRENT_RATES_YEAR}/annual"`);
    expect(html.match(/href="\/table\/2027\/annual"/g)).toHaveLength(1);
  });
  it("월급 시계 안내문은 추가 글꼴이 필요한 글자를 쓰지 않는다", () => {
    expect(read("src/components/home/HomeWorkClockSection.tsx")).not.toContain("켠");
  });
});

describe("연봉 순위 카드", () => {
  const src = read("src/components/calculators/SalaryRankCalculator.tsx");
  it("광고를 감싼 결과 칸에 움직임이 없고, 결과는 단추를 누른 뒤에만 기다림 없이 나온다", () => {
    expect(src).not.toMatch(/framer-motion|setTimeout|animate-|opacity-0/);
    expect(src).toContain("if (annual > 0) setResult({ annual, meal });");
    expect(src.indexOf("{result && (")).toBeLessThan(src.indexOf("<InArticleAd />"));
  });
  it("연봉이 없으면 단추를 누를 수 없다", () => {
    expect(src).toContain('type="submit" disabled={annual <= 0}');
  });
});

it("티어 카드의 연봉은 소수점 없는 만원으로 적는다(시급·주급 표에서 온 /salary/26835600 같은 금액)", () => {
  const card = (annualSalary: number) => renderToStaticMarkup(createElement(SalaryTierCard, { annualSalary }));
  expect(card(26_835_600)).toContain(">2,684만원<");
  expect(card(50_000_000)).toContain(">5,000만원<");
});

describe("차트 글자", () => {
  it("툴팁 값 줄은 선·조각 색이 아니라 상자 글자색을 쓴다", () => {
    // MemeCoinChart 는 2026-12-27 부터 툴팁이 없는 작은 SVG 다(금액은 옆에 글로 있다)
    for (const name of ["MbtiSalaryChart", "ReportCharts"]) {
      const tooltips = read(`src/components/charts/${name}.tsx`).match(/<Tooltip\b[\s\S]*?\/>/g) ?? [];
      expect(tooltips.length, name).toBeGreaterThan(0);
      for (const block of tooltips) expect(block, name).toMatch(/itemStyle=\{\{ color: "inherit" \}\}/);
    }
  });
});

it("프리랜서·알바 입력 칸은 월 금액임을 밝힌다", () => {
  expect(read("src/components/SalaryCalculator.tsx")).toContain('"월 지급 총액"');
});
