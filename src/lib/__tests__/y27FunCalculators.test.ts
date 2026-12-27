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
const fireSource = read("src/app/fire-calculator/Client.tsx"); // 2026-12-27 부터 계산기는 Client.tsx

/** 실제 라우트의 계산 함수를 꺼내 실행한다(fireLifeEvents.test.ts 와 같은 방식). 마지막 이름이 돌려줄 함수다. */
function loadFromPage<T>(source: string, names: string[]): T {
  const ast = ts.createSourceFile("page.tsx", source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const wanted = new Set(names);
  const picked = ast.statements.filter((s) => ts.isVariableStatement(s)
    && s.declarationList.declarations.some((d) => ts.isIdentifier(d.name) && wanted.has(d.name.text)));
  expect(picked).toHaveLength(wanted.size);
  const code = ts.transpileModule(picked.map((s) => s.getText(ast)).join("\n"), {
    compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.None },
  }).outputText;
  return new Function(`${code}\nreturn ${names.at(-1)};`)() as T;
}
const loadFireCalculation = () => loadFromPage<(inputs: Record<string, string>, events: unknown[]) => Record<string, number> | null>(
  fireSource, ["parseNumber", "strategyReturns", "calculateFireDate"]);

describe("FIRE 총 수익", () => {
  it("지출 이벤트는 투자 수익에서 빼지 않는다", () => {
    const calculate = loadFireCalculation();
    const inputs = {
      currentAge: "30", monthlySpending: "3,000,000", currentSavings: "890,000,000", monthlySavings: "1,000,000",
      salaryGrowthRate: "5", investmentStrategy: "balanced", customReturn: "", retirementIncome: "0", withdrawalRate: "4",
    };
    const plain = calculate(inputs, [])!;
    const spent = calculate(inputs, [{ year: 1, type: "oneTimeExpense", amount: "5,000,000", description: "" }])!;
    expect(plain.yearsToFire).toBe(1);
    expect(spent.yearsToFire).toBe(1);
    expect(plain.totalReturns).toBe(62_300_000); // 8억 9,000만원 x 7%
    expect(spent.totalReturns).toBe(plain.totalReturns);
    expect(spent.totalContributions).toBe(plain.totalContributions);
  });

  it("목표 생활비를 비우면(0원) '은퇴 가능'이 아니라 입력 안내, 추가 소득이 생활비를 덮으면 0년", () => {
    const calculate = loadFireCalculation();
    const inputs = {
      currentAge: "30", monthlySpending: "0", currentSavings: "50,000,000", monthlySavings: "1,500,000",
      salaryGrowthRate: "5", investmentStrategy: "balanced", customReturn: "", retirementIncome: "0", withdrawalRate: "4",
    };
    expect(calculate(inputs, [])).toBeNull();
    expect(calculate({ ...inputs, monthlySpending: "3,000,000", retirementIncome: "3,000,000" }, [])?.yearsToFire).toBe(0);
  });
});

describe("광고를 감싼 결과 상자는 투명·축소 상태로 시작하지 않는다 (BRAND-15)", () => {
  it.each([
    ["src/app/fun/financial-mbti/page.tsx", /key="result"\s+initial=\{false\}/],
    ["src/app/fun/fortune/page.tsx", /key="result"\s+initial=\{false\}/],
    ["src/app/fun/iq-test/IQTestClient.tsx", /key="result"\s+initial=\{false\}/],
  ])("%s", (file, pattern) => {
    expect(read(file)).toMatch(pattern);
  });
});

describe("FIRE 계산기 (2026-12-27 다시 지음)", () => {
  it("framer-motion 없이, 광고를 품은 상자들은 들어오는 움직임이 없다", () => {
    expect(fireSource).not.toMatch(/from "framer-motion"|<motion\.|<AnimatePresence/);
    const at = fireSource.indexOf("<CalcResultAd />");
    expect(at).toBeGreaterThan(0);
    // 광고보다 먼저 열리고 광고 뒤에 닫히는 상자 — 계산기 상자, 단계 안쪽 상자, 결과 상자
    for (const box of ['key="calculator"\n ref={card}\n className="bg-white rounded-[3rem] shadow-2xl border border-canvas overflow-hidden"',
      'className="px-6 py-8 sm:p-16 relative min-h-[600px] flex items-center"', '<div key="result" className="space-y-12 w-full">']) expect(fireSource.lastIndexOf(box, at), box).toBeGreaterThan(0);
  });
  it("성장 곡선의 마지막 점이 결과와 같은 해·같은 목표를 가리킨다(셈을 두 번 하지 않는다)", () => {
    const inputs = { currentAge: "30", monthlySpending: "3,000,000", currentSavings: "50,000,000", monthlySavings: "1,500,000", salaryGrowthRate: "5", investmentStrategy: "balanced", customReturn: "", retirementIncome: "0", withdrawalRate: "4" };
    const { yearsToFire, finalAge, finalTargetAmount, totalContributions, line } = loadFireCalculation()(inputs, []) as unknown as Record<string, number> & { line: number[][] };
    expect([yearsToFire, finalAge]).toEqual([21, 51]);
    expect(line).toHaveLength(yearsToFire + 1);
    expect(line[0]).toEqual([50_000_000, 900_000_000, 50_000_000]);
    const [assets, target, paid] = line[yearsToFire];
    expect(assets).toBeGreaterThanOrEqual(target);
    expect([Math.round(target), Math.round(paid)]).toEqual([finalTargetAmount, totalContributions]);
    expect(line[yearsToFire - 1][0]).toBeLessThan(line[yearsToFire - 1][1]);
  });
  it("알림은 가운데에 뜬다(공유 알림과 같은 움직임)", () => {
    expect(fireSource).toContain('className="share-toast fixed bottom-20 left-1/2 -translate-x-1/2 ');
  });
  it("첫 화면에 예시 조건의 답이 글로 있다", () => {
    const html = renderToStaticMarkup(createElement(FireCalculatorPage));
    expect(html).toContain('<span class="sr-only">51세</span>');
    expect(html.match(/type="range"/g)).toHaveLength(2);
    expect(html).toContain('aria-label="매달 모으는 돈 막대"');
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
  it.each([
    [1990, 1, "뱀", "토(土)"], // 기사년
    [1990, 2, "말", "금(金)"], // 경오년
    [1984, 6, "쥐", "목(木)"], // 갑자년
    [1900, 1, "돼지", "토(土)"], // 기해년 — 입력 하한
    [2026, 12, "말", "화(火)"], // 병오년 — 입력 상한
  ])("%i년 %i월생은 %s띠", (year, month, zodiac, element) => {
    const zodiacOf = loadFromPage<(y: number, m: number) => { zodiac: string; element: string }>(
      read("src/app/fortune-2026/page.tsx"), ["ZODIAC_NAMES", "ELEMENTS", "zodiacOf"]);
    expect(zodiacOf(year, month)).toEqual({ zodiac, element });
  });

  it("결과의 출생 연도는 누른 때의 값, 범위 밖 연도는 누를 수 없다, 해가 바뀌면 틀리는 '올해'가 없다", () => {
    const src = read("src/app/fortune-2026/page.tsx");
    expect(src).not.toContain("올해");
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
