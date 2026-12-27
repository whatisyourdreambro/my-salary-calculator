// core-02 (2026-12-25) — 도구 계산기: 첫 HTML 결과, 이전 결과 잔류, 소수점 입력 10배 오류, 화면 낭독기 안내.
import { existsSync, readFileSync } from "node:fs";
import { Children, createElement, isValidElement, type ReactElement, type ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const state = vi.hoisted(() => ({ values: [] as unknown[], cursor: 0, mocked: false }));
vi.mock("react", async (original) => {
  const actual = await original<typeof import("react")>();
  return {
    ...actual,
    useState: (initial: unknown) => {
      if (!state.mocked) return actual.useState(initial);
      const i = state.cursor++;
      if (!(i in state.values)) state.values[i] = typeof initial === "function" ? (initial as () => unknown)() : initial;
      return [state.values[i], (next: unknown) => { state.values[i] = next; }];
    },
    useId: () => (state.mocked ? "y27" : actual.useId()),
  };
});
vi.mock("next/dynamic", () => ({ default: () => () => null }));

import NumberInput from "@/components/NumberInput";
import WonField from "@/components/calc/WonField";
import ToolAnswer, { type ToolAnswerProps } from "@/components/calculators/ToolParts";
import DepositCalculator from "@/components/calculators/DepositCalculator";
import LoanCalculator from "@/components/calculators/LoanCalculator";
import MathCalculators from "@/components/calculators/MathCalculators";
import { AgeCalculator, DDayCalculator, WorkDayCalculator } from "@/components/calculators/date/DateCalculators";
import { DutchPayCalculator, FuelCostCalculator, UnitConverter } from "@/components/calculators/life/LifeCalculators";
import DsrCalculator from "@/components/calculators/real-estate/DsrCalculator";
import LtvCalculator from "@/components/calculators/real-estate/LtvCalculator";

type El = ReactElement<Record<string, unknown>>;
function nodes(node: unknown): El[] {
  if (Array.isArray(node)) return node.flatMap(nodes);
  if (!isValidElement(node)) return [];
  const el = node as El;
  return [el, ...Children.toArray(el.props.children as ReactNode).flatMap(nodes)];
}
const text = (node: unknown): string =>
  typeof node === "string" || typeof node === "number" ? String(node)
    : Array.isArray(node) ? node.map(text).join("")
      : isValidElement(node) ? text((node as El).props.children) : "";

function draw(component: () => unknown) {
  state.cursor = 0;
  return component();
}
// 답 판(ToolAnswer)이 읽어 주는 문장 — 답이 없으면 빈 글, 잘못 넣었으면 그 까닭
const status = (tree: unknown) => {
  const answer = nodes(tree).find((n) => n.type === ToolAnswer)!.props as unknown as ToolAnswerProps;
  return answer.text === null ? (answer.wrong ? answer.hint : "") : answer.say ?? `${answer.label} ${answer.text}`;
};
beforeEach(() => { state.values = []; state.cursor = 0; state.mocked = false; });

describe("대출·예적금 계산기 — 첫 HTML 에 결과가 있다", () => {
  it("대출 1억·3.5%·10년 원리금균등", () => {
    const html = renderToStaticMarkup(createElement(LoanCalculator));
    expect(html).toContain("₩988,859"); // 월 납입금
    expect(html).toMatch(/총 상환 금액<\/div><div[^>]*><span data-ms-number="">₩118,663,\d{3}<\/span><\/div>/);
    expect(html).toContain('aria-label="대출 금액 1,000만원으로 설정"');
    expect(html).toContain(">1억</button>");
  });
  it("예금 1,000만원·3.5%·12개월: 이자 35만원에서 53,900원을 뗀다", () => {
    const html = renderToStaticMarkup(createElement(DepositCalculator));
    expect(html).toContain("₩10,296,100");
    expect(html).toContain("-₩53,900");
  });
});

describe("칸을 채우는 대로 답이 나오고, 0·빈칸이면 앞 답을 남기지 않는다", () => {
  beforeEach(() => { state.mocked = true; });
  const cases: [string, () => unknown, unknown[], string, number, string][] = [
    // 이름, 컴포넌트, 입력값(useState 순서), 낭독 문구, 비울 칸, 비운 값
    ["DSR", DsrCalculator, ["50000000", "10000000", "2000000"], "DSR 24.00%", 0, ""],
    ["LTV", LtvCalculator, ["500000000", "300000000"], "LTV 60.00%", 0, "0"],
    ["N빵", DutchPayCalculator, ["187000", "7"], "1인당 부담금 26,720원", 1, "0"],
    ["유류비", FuelCostCalculator, ["100", "10", "1700"], "예상 유류비 17,000원", 1, ""],
    ["단위", UnitConverter, ["10"], "변환 결과 3.94 inch / 0.33 feet", 0, ""],
  ];
  it.each(cases)("%s", (_name, component, inputs, expected, index, cleared) => {
    state.values = [...inputs];
    expect(status(draw(component))).toBe(expected);
    state.values[index] = cleared;
    expect(status(draw(component))).toBe("");
  });

  it.each([
    ["D-Day", DDayCalculator, ["2026-12-25"], "결과 D"],
    ["만 나이", AgeCalculator, ["1990-01-01"], "만 나이 "],
    ["영업일", WorkDayCalculator, ["2026-12-28", "2026-12-28"], "공휴일 0일"],
  ] as [string, () => unknown, string[], string][])("%s: 날짜를 지우면 앞 결과가 사라진다", (_name, component, dates, expected) => {
    state.values = [...dates];
    expect(status(draw(component))).toContain(expected);
    state.values[0] = "";
    expect(status(draw(component))).toBe("");
  });
  it("만 나이: 앞날 생년월일은 음수 나이 대신 까닭을 판에 적고 읽어 준다", () => {
    state.values = ["2999-01-01"];
    expect(status(draw(AgeCalculator))).toBe("생년월일은 오늘이거나 오늘보다 앞선 날짜여야 합니다");
  });
  it("영업일: 같은 날은 계산하고, 거꾸로 넣으면 앞 결과 대신 까닭을 적는다", () => {
    state.values = ["2026-12-28", "2026-12-28"];
    expect(status(draw(WorkDayCalculator))).toBe("공휴일 0일 제외 영업일수 1일");
    state.values[1] = "2026-12-27";
    expect(status(draw(WorkDayCalculator))).toBe("종료일은 시작일과 같거나 뒤여야 합니다");
  });
  it("대화상자(alert)도 '계산하기' 단추도 없다", () => {
    for (const f of ["date/DateCalculators", "life/LifeCalculators", "math/MathCalculators", "real-estate/LtvCalculator", "real-estate/DsrCalculator"]) {
      const src = readFileSync(`src/components/calculators/${f}.tsx`, "utf8");
      expect(src, f).not.toMatch(/alert\(|계산하기|변환하기/);
    }
  });
});

describe("원 단위 금액 칸", () => {
  it("소수점을 받지 않는다 — 종전에는 1234.5 가 12,345 가 됐다", () => {
    state.mocked = true;
    const trees = [DsrCalculator, LtvCalculator, DutchPayCalculator].map((c) => { state.values = []; return draw(c); });
    // 연소득·원금·이자, 집값·대출은 공용 금액 칸(소수 칸은 plain), N빵의 총 금액은 숫자 칸
    const shared = trees.flatMap((tree) => nodes(tree).filter((n) => n.type === WonField));
    expect(shared).toHaveLength(5);
    for (const field of shared) expect(field.props.plain).toBeUndefined();
    const amount = nodes(trees[2]).filter((n) => n.type === NumberInput && n.props.type === "text");
    expect(amount.map((n) => n.props.inputMode)).toEqual(["numeric"]);
    state.mocked = false;
    expect(renderToStaticMarkup(createElement(DsrCalculator))).not.toContain('inputMode="decimal"');
  });
});

describe("/tools/math·DSR·LTV 화면 효과", () => {
  it("첫 HTML 이 투명하지 않고 framer-motion 을 싣지 않는다", () => {
    expect(renderToStaticMarkup(createElement(MathCalculators))).not.toContain("opacity:0");
    for (const f of ["MathCalculators", "real-estate/DsrCalculator", "real-estate/LtvCalculator"]) {
      expect(readFileSync(`src/components/calculators/${f}.tsx`, "utf8")).not.toContain('from "framer-motion"');
    }
  });
});

describe("/salary·/monthly 의 표 링크는 요율 포인터 연도를 따른다 (YEARSWITCH-15)", () => {
  it.each([["src/app/salary/[amount]/page.tsx", "annual"], ["src/app/monthly/[amount]/page.tsx", "monthly"]])("%s", (file, unit) => {
    const src = readFileSync(file, "utf8");
    expect(src).toContain("path: `/table/${CURRENT_RATES_YEAR}/" + unit + "`");
    expect(src).not.toMatch(/["`]\/table\/20\d\d\/(?:annual|monthly)/);
    for (const year of [2026, 2027]) expect(existsSync(`src/app/table/${year}/${unit}/page.tsx`)).toBe(true);
  });
  it("월급 FAQ 가 가리키는 환산표는 FAQ 보다 위에 있다", () => {
    const src = readFileSync("src/app/monthly/[amount]/page.tsx", "utf8");
    expect(src).toContain("위의 상여금 포함 연봉 환산표에서 확인하세요.");
    expect(src.indexOf("상여금 포함 연봉 환산표 — 월급")).toBeLessThan(src.indexOf(">자주 묻는 질문</h2>"));
  });
});
