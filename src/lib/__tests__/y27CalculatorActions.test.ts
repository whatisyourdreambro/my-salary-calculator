// 값을 넣고 버튼을 눌러 본 결과를 확인한다 — 소스 문장 비교가 아니다 (2026-12-25 bonus-07·tools-02 검토)
// 화면 없이 훅 대역으로 컴포넌트 함수를 직접 부른다(calcResultEditingShape.test.ts 와 같은 방식).
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactElement } from "react";

const fixture = vi.hoisted(() => ({ slots: [] as { value: unknown }[], cursor: 0 }));
vi.mock("react", async (original) => ({
  ...(await original<typeof import("react")>()),
  useState: (initial: unknown) => {
    const slot = (fixture.slots[fixture.cursor++] ??= { value: typeof initial === "function" ? initial() : initial });
    return [slot.value, (next: unknown) => { slot.value = typeof next === "function" ? next(slot.value) : next; }];
  },
  useMemo: (create: () => unknown) => create(),
  useEffect: () => undefined,
}));
vi.mock("next/navigation", () => ({ usePathname: () => "/" }));

import MultiYearBonusSimulator from "@/app/calc/samsung-bonus/MultiYearBonusSimulator";
import { defaultDivisionCounts, defaultDivisionRatios } from "@/app/calc/samsung-bonus/model";
import AnswerHead from "@/components/calc/AnswerHead";
import WonField from "@/components/calc/WonField";
import StockTaxPage from "@/app/tools/finance/stock-tax/page";
import SeveranceCalculatorPage from "@/app/tools/finance/severance/page";

type Element = ReactElement<Record<string, unknown>>;
type Handler = (event?: unknown) => void;
const nodes = (value: unknown): Element[] => {
  if (Array.isArray(value)) return value.flatMap(nodes);
  if (!value || typeof value !== "object" || !("props" in value)) return [];
  const node = value as Element;
  return [node, ...nodes(node.props.children)];
};
const text = (value: unknown): string => {
  if (Array.isArray(value)) return value.map(text).join("");
  if (value && typeof value === "object" && "props" in value) {
    const { type, props } = value as Element;
    // 공용 답 판은 글을 속성으로 받는다
    return (type === AnswerHead ? [props.label, props.text, props.sub].join(" ") : "") + text(props.children);
  }
  return typeof value === "string" || typeof value === "number" ? String(value) : "";
};
const render = (component: () => unknown) => { fixture.cursor = 0; return component(); };
const button = (tree: unknown, label: string) =>
  nodes(tree).find((n) => n.type === "button" && text(n).includes(label))!;
const field = (tree: unknown, key: "id" | "aria-label", name: string) =>
  nodes(tree).find((n) => n.props[key] === name && typeof n.props.onChange === "function")!;
const type = (node: Element, value: string) => (node.props.onChange as Handler)(node.type === WonField ? value : { target: { value } });

beforeEach(() => { fixture.slots = []; fixture.cursor = 0; });

describe("다년도 누적 성과급 시뮬레이터", () => {
  const view = () => render(() => MultiYearBonusSimulator({
    counts: defaultDivisionCounts(), ratios: defaultDivisionRatios(), salary: 80_000_000,
    creditRate: 0, applyInsurance: true, defaultDivId: "memory",
  }));
  const years = (tree: unknown) => nodes(tree).filter((n) => Array.isArray(n.props.takenYears))
    .map((n) => (n.props.row as { year: number }).year);
  const press = (label: string) => (button(view(), label).props.onClick as Handler)();
  const setLastYear = (year: number) => {
    const cards = nodes(view()).filter((n) => Array.isArray(n.props.takenYears));
    (cards.at(-1)!.props.onUpdate as (patch: object) => void)({ year });
  };

  it("마지막 행이 2035년이어도 '연도 추가'는 앞쪽 빈 해를 채우고, 열 해가 다 차면 꺼진다", () => {
    expect(years(view())).toEqual([2026, 2027, 2028]);
    setLastYear(2035);
    press("연도 추가");
    expect(years(view())).toEqual([2026, 2027, 2035, 2028]);
    for (let i = 0; i < 6; i++) {
      expect(button(view(), "연도 추가").props.disabled).toBe(false);
      press("연도 추가");
    }
    const all = years(view());
    expect([...all].sort()).toEqual([2026, 2027, 2028, 2029, 2030, 2031, 2032, 2033, 2034, 2035]);
    expect(button(view(), "연도 추가").props.disabled).toBe(true);
    press("연도 추가");
    expect(years(view())).toEqual(all);
  });

  it("일괄 입력의 시작 연도가 끝 연도를 넘으면 끝 연도도 올라가고, 그 해가 만들어진다", () => {
    press("영업이익 일괄 입력");
    type(field(view(), "aria-label", "시작 연도"), "2031");
    (field(view(), "aria-label", "시작 연도").props.onBlur as Handler)();
    expect(field(view(), "aria-label", "끝 연도").props.value).toBe(2031);
    press("연도 자동 생성");
    expect(years(view())).toEqual([2031]);
  });
});

describe("도구 계산기", () => {
  it("주식 양도세: 손실이 이익보다 크면 세금은 0원, 순수익은 실제 손실", () => {
    type(field(render(StockTaxPage), "id", "stock-tax-profit"), "1000000");
    type(field(render(StockTaxPage), "id", "stock-tax-loss"), "6000000");
    const all = text(render(StockTaxPage));
    expect(all).toContain("순수익 -5,000,000원");
    expect(all).toContain("세금 0.0%");
  });

  it("주식 양도세: 국내 대주주 1년 이상은 과세표준 3억 초과분에 25%", () => {
    (button(render(StockTaxPage), "국내 대주주").props.onClick as Handler)();
    expect(text(button(render(StockTaxPage), "1년 이상"))).toBe("1년 이상 (20~25%)");
    type(field(render(StockTaxPage), "id", "stock-tax-profit"), "402500000"); // 공제 뒤 과세표준 4억
    // 3억 × 20% + 1억 × 25% = 8,500만, 지방소득세 850만
    expect(text(render(StockTaxPage))).toContain("93,500,000원");
  });

  it("퇴직금: 1년 미만이면 산식 대신 0원인 이유가 나오고, 1년이면 다시 산식", () => {
    const note = "입·퇴사일 확인: 1년 미만은 0원";
    const formula = "1일 평균임금 × 30일 × 재직일수 ÷ 365";
    expect(text(render(SeveranceCalculatorPage))).toContain(formula);
    type(field(render(SeveranceCalculatorPage), "id", "severance-start-date"), "2025-10-02");
    let all = text(render(SeveranceCalculatorPage));
    expect(all).toContain(note);
    expect(all).not.toContain(formula);
    type(field(render(SeveranceCalculatorPage), "id", "severance-start-date"), "2025-10-01");
    all = text(render(SeveranceCalculatorPage));
    expect(all).toContain(formula);
    expect(all).not.toContain(note);
  });
});
