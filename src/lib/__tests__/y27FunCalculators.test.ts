// FIRE·노비 탈출·운세·게임 쪽 회귀 가드 (2026-12-25 전수 읽기, fun-01)
import { readFileSync } from "node:fs";
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";
import { describe, expect, it, vi } from "vitest";

const stub = vi.hoisted(() => () => null);
vi.mock("@/components/AppLink", () => ({ default: ({ children }: { children: ReactNode }) => createElement("a", null, children) }));
vi.mock("@/components/AdPlacement", () => ({ InArticleAd: stub, GuideMidAd: stub, CalcResultAd: stub }));
vi.mock("@/components/PageFooterAds", () => ({ default: stub }));
vi.mock("@/components/RelatedCalculators", () => ({ default: stub }));
vi.mock("@/components/ResultSharePanel", () => ({ default: stub }));
vi.mock("@/components/ToolExplainerSection", () => ({ default: stub }));

import FireCalculatorPage from "@/app/fire-calculator/page";
import FinancialFortunePage from "@/app/fortune-2026/page";
import EscapePlanPage from "@/app/fun/escape-plan/page";
import FinancialMBTIPage from "@/app/fun/financial-mbti/page";
import IQTestClient from "@/app/fun/iq-test/IQTestClient";

const read = (file: string) => readFileSync(file, "utf8").replace(/\r\n/g, "\n");
const fireSource = read("src/app/fire-calculator/page.tsx");

/** 실제 라우트의 계산 함수를 꺼내 실행한다(fireLifeEvents.test.ts 와 같은 방식). */
function loadFireCalculation() {
  const ast = ts.createSourceFile("page.tsx", fireSource, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const wanted = new Set(["parseNumber", "strategyReturns", "calculateFireDate"]);
  const picked = ast.statements.filter((s) => ts.isVariableStatement(s)
    && s.declarationList.declarations.some((d) => ts.isIdentifier(d.name) && wanted.has(d.name.text)));
  expect(picked).toHaveLength(wanted.size);
  const code = ts.transpileModule(picked.map((s) => s.getText(ast)).join("\n"), {
    compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.None },
  }).outputText;
  return new Function(`${code}\nreturn calculateFireDate;`)() as (inputs: Record<string, string>, events: unknown[]) => Record<string, number>;
}

describe("FIRE 총 수익", () => {
  it("지출 이벤트는 투자 수익에서 빼지 않는다", () => {
    const calculate = loadFireCalculation();
    const inputs = {
      currentAge: "30", monthlySpending: "3,000,000", currentSavings: "890,000,000", monthlySavings: "1,000,000",
      salaryGrowthRate: "5", investmentStrategy: "balanced", customReturn: "", retirementIncome: "0", withdrawalRate: "4",
    };
    const plain = calculate(inputs, []);
    const spent = calculate(inputs, [{ year: 1, type: "oneTimeExpense", amount: "5,000,000", description: "" }]);
    expect(plain.yearsToFire).toBe(1);
    expect(spent.yearsToFire).toBe(1);
    expect(plain.totalReturns).toBe(62_300_000); // 8억 9,000만원 x 7%
    expect(spent.totalReturns).toBe(plain.totalReturns);
    expect(spent.totalContributions).toBe(plain.totalContributions);
  });
});

describe("광고를 감싼 결과 상자는 투명·축소 상태로 시작하지 않는다 (BRAND-15)", () => {
  it.each([
    ["src/app/fire-calculator/page.tsx", /\{step === "result" && result && \([\s\S]*?<motion\.div\s+initial=\{false\}/],
    ["src/app/fun/financial-mbti/page.tsx", /key="result"\s+initial=\{false\}/],
    ["src/app/fun/fortune/page.tsx", /key="result"\s+initial=\{false\}/],
    ["src/app/fun/iq-test/IQTestClient.tsx", /key="result"\s+initial=\{false\}/],
  ])("%s", (file, pattern) => {
    expect(read(file)).toMatch(pattern);
  });
});

describe("첫 화면은 서버 HTML 에서 바로 보인다", () => {
  it.each([
    ["/fire-calculator", FireCalculatorPage, "시뮬레이션 시작"],
    ["/fun/escape-plan", EscapePlanPage, "예상 탈출 시점"],
    ["/fun/financial-mbti", FinancialMBTIPage, "금융 정보를 주로 어디서 얻나요?"],
    ["/fun/iq-test", IQTestClient, "2, 4, 8, 16"],
  ])("%s", (_route, Page, visibleText) => {
    const html = renderToStaticMarkup(createElement(Page));
    const end = html.indexOf(visibleText);
    expect(end).toBeGreaterThan(0);
    expect(html.slice(0, end)).not.toMatch(/opacity:\s*0(?:[;"}]|$)/);
  });

  it("노비 탈출 계산기의 H1 은 도구 이름이다", () => {
    const html = renderToStaticMarkup(createElement(EscapePlanPage));
    const h1 = /<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html)?.[1].replace(/<[^>]+>/g, "");
    expect(h1).toBe("노비 탈출 계산기");
  });
});

describe("운세 입력", () => {
  it("1월생은 앞 해의 띠, 결과의 출생 연도는 누른 때의 값, 범위 밖 연도는 누를 수 없다", () => {
    const src = read("src/app/fortune-2026/page.tsx");
    expect(src).toContain("birthMonth === 1 ? birthYear - 1 : birthYear");
    expect(src).toContain("{result.birthYear}년생");
    expect(src).toContain("disabled={!validYear}");
    expect(renderToStaticMarkup(createElement(FinancialFortunePage))).toMatch(/<label for="ms-fortune-2026-field-1"/);
  });
});

describe("게임 속도는 화면 주사율과 무관하다", () => {
  it("움직임에 지난 시간(frames)을 곱한다", () => {
    const flappy = read("src/app/fun/flappy/page.tsx");
    expect(flappy).toContain("velocity += GRAVITY * frames");
    expect(flappy).toContain("obs.x -= OBSTACLE_SPEED * frames");
    expect(read("src/app/fun/asset-allocator/page.tsx")).toContain("item.y += item.speed * frames");
  });

  it("플래피는 검색창·링크·버튼의 스페이스바를 가로채지 않는다", () => {
    const flappy = read("src/app/fun/flappy/page.tsx");
    const guard = flappy.indexOf('closest("a, button, input');
    expect(guard).toBeGreaterThan(0);
    expect(guard).toBeLessThan(flappy.indexOf("e.preventDefault();"));
  });
});
