// 2026-12-25 두 번째 눈 점검 — 도구·간이 계산기·재미 쪽에서 눈에 걸린 것들이 되돌아오지 않게 한다.
import { createElement } from "react";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DutchPayCalculator, FuelCostCalculator } from "@/components/calculators/life/LifeCalculators";
import UnitConverter from "@/components/calculators/life/UnitConverter";
import { AgeCalculator, DDayCalculator, WorkDayCalculator } from "@/components/calculators/date/DateCalculators";
import { NumberGenerator, PercentCalculator } from "@/components/calculators/math/MathCalculators";
import { searchEntries } from "@/lib/searchIndex";

const read = (file: string) => readFileSync(file, "utf8").replace(/\r\n/g, "\n");

describe("두 번째 눈 점검 (y27)", () => {
  it("생활 도구의 입력칸은 버튼과 같은 파란 바탕을 쓰지 않는다", () => {
    for (const Tool of [DutchPayCalculator, FuelCostCalculator, UnitConverter, AgeCalculator, DDayCalculator, WorkDayCalculator, NumberGenerator, PercentCalculator]) {
      const inputs = renderToStaticMarkup(createElement(Tool)).match(/<input [^>]*>/g) ?? [];
      expect(inputs.length, Tool.name).toBeGreaterThan(0);
      for (const input of inputs) expect(input, Tool.name).not.toContain("bg-electric");
    }
  });

  it("검색 결과의 회사 업종은 한글로 보인다", () => {
    const companies = searchEntries("삼성전자").filter((entry) => entry.category === "회사");
    expect(companies.length).toBeGreaterThan(0);
    for (const entry of companies) expect(entry.description, entry.title).toMatch(/[가-힣]/);
  });

  it("휴대폰에서만 줄바꿈을 숨긴 문장은 낱말 사이 빈칸을 남긴다", () => {
    for (const file of ["src/app/not-found.tsx", "src/app/tools/loan/page.tsx", "src/app/year-end-tax/page.tsx"]) {
      expect(read(file), file).toMatch(/\{" "\}\s*<br className="hidden sm:block" \/>/);
    }
  });

  it("고정 머리글(68~78px) 뒤로 제목·판이 숨지 않게 위 여백을 둔다", () => {
    expect(read("src/app/fun/tetris/page.tsx")).toContain("h-full max-lg:pt-20");
    expect(read("src/app/fun/flappy/page.tsx")).toContain("px-4 pt-20 pb-32");
    expect(read("src/app/report/page.tsx")).toContain("pt-28 pb-12");
    expect(read("src/app/lotto/page.tsx")).toContain("pt-[84px]");
  });

  it("좁은 화면용 표 모양은 640px 미만에만 걸린다", () => {
    expect(read("src/app/globals.css")).toMatch(/@media \(max-width: 639\.98px\) \{\s*\.ms-tight-table/);
  });
});
