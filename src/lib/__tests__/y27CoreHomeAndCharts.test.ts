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
  it("광고를 감싼 결과 칸은 처음부터 투명도·회전 없이 나타난다", () => {
    const wrapper = src.slice(src.indexOf('key="result"'), src.indexOf("{/* 결과 카드 */}"));
    expect(wrapper).toContain("initial={false}");
    expect(wrapper).not.toMatch(/opacity|rotateY|scale:|animate=/);
  });
  it("빈칸은 0 으로 바꾸지 않고, 연봉이 없으면 단추를 누를 수 없다", () => {
    expect(src).toContain('setSalary(val ? Number(val).toLocaleString("ko-KR") : "")');
    expect(src).toContain("disabled={isCalculating || !salaryVal}");
  });
});

it("티어 카드의 연봉은 소수점 없는 만원으로 적는다(시급·주급 표에서 온 /salary/26835600 같은 금액)", () => {
  const card = (annualSalary: number) => renderToStaticMarkup(createElement(SalaryTierCard, { annualSalary }));
  expect(card(26_835_600)).toContain(">2,684만원<");
  expect(card(50_000_000)).toContain(">5,000만원<");
});

describe("차트 글자", () => {
  it("툴팁 값 줄은 선·조각 색이 아니라 상자 글자색을 쓴다", () => {
    for (const name of ["MbtiSalaryChart", "MemeCoinChart", "ReportCharts"]) {
      const tooltips = read(`src/components/charts/${name}.tsx`).match(/<Tooltip\b[\s\S]*?\/>/g) ?? [];
      expect(tooltips.length, name).toBeGreaterThan(0);
      for (const block of tooltips) expect(block, name).toMatch(/itemStyle=\{\{ color: "inherit" \}\}/);
    }
  });
});

it("프리랜서·알바 입력 칸은 월 금액임을 밝힌다", () => {
  expect(read("src/components/SalaryCalculator.tsx")).toContain('"월 지급 총액"');
});
