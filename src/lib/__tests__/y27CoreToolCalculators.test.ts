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
const status = (tree: unknown) => text(nodes(tree).find((n) => n.props.role === "status"));
const press = (tree: unknown, label: string) =>
  (nodes(tree).find((n) => n.type === "button" && text(n).trim() === label)!.props.onClick as () => void)();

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

describe("0·빈칸으로 다시 계산하면 앞 결과를 남기지 않는다", () => {
  beforeEach(() => { state.mocked = true; });
  const cases: [string, () => unknown, string, unknown[], string, number, string][] = [
    // 이름, 컴포넌트, 버튼, 입력값(useState 순서), 낭독 문구, 비울 칸, 비운 값
    ["DSR", DsrCalculator, "계산하기", ["50000000", "10000000", "2000000"], "DSR 24.00%", 0, ""],
    ["LTV", LtvCalculator, "계산하기", ["500000000", "300000000"], "LTV 60.00%", 0, "0"],
    ["N빵", DutchPayCalculator, "계산하기", ["187000", "7"], "1인당 부담금 26,720원", 1, "0"],
    ["유류비", FuelCostCalculator, "계산하기", ["100", "10", "1700"], "예상 유류비 17,000원", 1, ""],
    ["단위", UnitConverter, "변환하기", ["10"], "변환 결과 3.94 inch / 0.33 feet", 0, ""],
  ];
  it.each(cases)("%s", (_name, component, button, inputs, expected, index, cleared) => {
    state.values = [...inputs];
    press(draw(component), button);
    expect(status(draw(component))).toBe(expected);
    state.values[index] = cleared;
    press(draw(component), button);
    expect(status(draw(component))).toBe("");
  });

  it.each([
    ["D-Day", DDayCalculator, ["2026-12-25"], "결과 D"],
    ["만 나이", AgeCalculator, ["1990-01-01"], "만 나이 "],
    ["영업일", WorkDayCalculator, ["2026-12-28", "2026-12-28"], "공휴일 0일"],
  ] as [string, () => unknown, string[], string][])("%s: 날짜를 지우고 다시 누르면 앞 결과가 사라진다", (_name, component, dates, expected) => {
    state.values = [...dates];
    press(draw(component), "계산하기");
    expect(status(draw(component))).toContain(expected);
    state.values[0] = "";
    press(draw(component), "계산하기");
    expect(status(draw(component))).toBe("");
  });
  it("만 나이: 앞날 생년월일은 음수 나이 대신 안내", () => {
    const alert = vi.fn();
    vi.stubGlobal("alert", alert);
    state.values = ["2999-01-01"];
    press(draw(AgeCalculator), "계산하기");
    expect(alert).toHaveBeenCalledTimes(1);
    expect(status(draw(AgeCalculator))).toBe("");
    vi.unstubAllGlobals();
  });
  it("영업일: 같은 날은 계산하고, 거꾸로 넣으면 앞 결과를 지운다", () => {
    const alert = vi.fn();
    vi.stubGlobal("alert", alert);
    state.values = ["2026-12-28", "2026-12-28"];
    press(draw(WorkDayCalculator), "계산하기");
    expect(status(draw(WorkDayCalculator))).toBe("공휴일 0일 제외 영업일수 1일");
    state.values[1] = "2026-12-27";
    press(draw(WorkDayCalculator), "계산하기");
    expect(alert).toHaveBeenCalledTimes(1);
    expect(status(draw(WorkDayCalculator))).toBe("");
    vi.unstubAllGlobals();
  });
});

describe("원 단위 금액 칸", () => {
  it("소수점을 받지 않는다 — 종전에는 1234.5 가 12,345 가 됐다", () => {
    state.mocked = true;
    const fields = [DsrCalculator, LtvCalculator, DutchPayCalculator].flatMap((c) => {
      state.values = [];
      return nodes(draw(c)).filter((n) => n.type === NumberInput && n.props.type === "text");
    });
    expect(fields).toHaveLength(6);
    for (const field of fields) expect(field.props.inputMode).toBe("numeric");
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
