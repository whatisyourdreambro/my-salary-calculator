// 도구·대출 쪽의 새 화면 (2026-12-27, 구역 D) — 말하는 숫자를 따로 계산해 맞춰 보고, 광고에 걸리는 약속을 고정한다
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push: () => undefined }) }));

import CarFinder from "@/app/car-loan/Client";
import SlideField from "@/components/calc/SlideField";
import ToolAnswer from "@/components/calculators/ToolParts";
import HomeLoanSimulator from "@/components/HomeLoanSimulator";
import { TOOL_EXPLAINER_SLOTS } from "@/components/ToolExplainerAuto";
import { calculateCarLoan, recommendCarsBySalary } from "@/lib/carLoanCalculator";
import { TOOL_EXPLAINERS } from "@/lib/toolExplainers";

const read = (file: string) => readFileSync(file, "utf8").replace(/\r\n/g, "\n");
const words = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

describe("자동차 할부", () => {
  const html = renderToStaticMarkup(createElement(CarFinder)), text = words(html);
  // 기본 조건: 연봉 6,000만원 → 실수령 425만원(85%), 60개월 5.5%, 유지비 한 달 20만원 + 보험료 100만원 ÷ 12
  const ratio = (price: number) => (calculateCarLoan(price, { annualSalary: 60_000_000, loanTerm: 5, interestRate: 5.5 }).monthlyPayment + 200_000 + Math.floor(1_000_000 / 12)) / 4_250_000 * 100;
  const cars = recommendCarsBySalary(60_000_000), easy = cars.filter((car) => ratio(car.price) <= 20);

  it("실수령액의 20% 안쪽인 차의 수와 가장 비싼 차가 목록에서 다시 센 것과 같다", () => {
    expect(easy.length).toBeGreaterThan(5);
    expect(text).toContain("차에 드는 돈이 실수령액의 20% 안쪽인 차는");
    expect(text).toContain(`${easy.length}대 , 가장 비싼 차는 ${easy.at(-1)!.name}(`);
    expect(html.match(/>주의<\/b>/g)).toHaveLength(cars.length - easy.length);
  });
  it("차 84대가 모두 HTML 에 있고, 갈래마다 네 대까지만 펼쳐 둔다", () => {
    expect(html.match(/<h4 /g)).toHaveLength(84);
    for (const group of html.split("<h3 ").slice(3)) expect((group.split("<details")[0].match(/<h4 /g) ?? []).length).toBeLessThanOrEqual(4);
    expect(text).toMatch(/\d+대 더 보기/);
  });
  it("입력 카드를 화면에 붙이지 않는다 — 바로 아래 사이드바 광고를 덮었다", () => {
    expect(read("src/app/car-loan/Client.tsx").replace(/\/\/.*$/gm, "")).not.toMatch(/\bsticky\b|\bfixed\b/);
    expect(read("src/app/car-loan/Client.tsx").match(/<(SidebarAd|InArticleAd|GuideMidAd) \/>/g)).toEqual(["<SidebarAd />", "<InArticleAd />", "<GuideMidAd />"]);
  });
});

describe("주택담보대출", () => {
  const html = renderToStaticMarkup(createElement(HomeLoanSimulator)), text = words(html);
  it("몇 년째부터 원금을 더 많이 갚는지 — 달마다 푼 상환표와 같다 (4억 8,000만원·30년·4.5%)", () => {
    const r = 0.045 / 12, n = 360, pay = 480_000_000 * r / (1 - (1 + r) ** -n);
    let left = 480_000_000, turn = 0;
    for (let year = 1; year <= 30 && !turn; year++) {
      let interest = 0, principal = 0;
      for (let month = 0; month < 12; month++) { const i = left * r; interest += i; principal += pay - i; left -= pay - i; }
      if (principal > interest) turn = year;
    }
    expect(turn).toBe(16);
    expect(text).toContain(`${turn}년째부터 이자보다 원금을 더 많이 갚습니다`);
    expect(text).toContain(`${Math.round(pay).toLocaleString("ko-KR")}원`);
  });
  it("빌린 돈 + 이자 = 총 상환 금액", () => {
    const amount = (label: string) => Number(new RegExp(`${label} ([\\d,]+)원`).exec(text)![1].replace(/,/g, ""));
    expect(amount("빌린 돈") + amount("총 예상 이자")).toBe(amount("총 상환 금액"));
  });
});

describe("도구가 함께 쓰는 부품", () => {
  it("답 판은 답이 있든 없든 같은 높이이고, 처음부터 있던 답은 움직이지 않는다", () => {
    const with_ = renderToStaticMarkup(createElement(ToolAnswer, { label: "만 나이", text: "36세", hint: "생년월일을 고르세요" }));
    const without = renderToStaticMarkup(createElement(ToolAnswer, { label: "만 나이", text: null, hint: "생년월일을 고르세요" }));
    for (const html of [with_, without]) expect(html).toMatch(/^<div class="flex h-\[6\.5rem\] /);
    expect(with_).not.toContain("ms-turn-in");
    expect(without).toContain('<p role="status" class="sr-only"></p>');
    expect(renderToStaticMarkup(createElement(ToolAnswer, { label: "", text: null, wrong: true, hint: "종료일이 앞섭니다" }))).toContain('class="sr-only">종료일이 앞섭니다</p>');
  });
  it("밀기만 하는 칸은 이름표가 막대에 붙고, 이름을 두 번 읽지 않는다", () => {
    const html = renderToStaticMarkup(createElement(SlideField, { id: "car-rate", label: "이자율", value: 5.5, min: 0, max: 20, step: 0.1, text: "5.5%", onChange: () => undefined }));
    expect(html).toContain('<label for="car-rate"');
    expect(html).toMatch(/<input id="car-rate"[^>]*type="range"/);
    expect(html).toContain('aria-valuetext="5.5%"');
    expect(html).not.toContain("aria-label=");
  });
  it("도구 레이아웃의 설명 글은 등록된 도구 쪽에서만, 그 쪽의 글만 받는다", async () => {
    const paths = Object.keys(TOOL_EXPLAINERS).filter((path) => path.startsWith("/tools/"));
    expect(Object.keys(TOOL_EXPLAINER_SLOTS).sort()).toEqual(paths.sort());
    const auto = read("src/components/ToolExplainerAuto.tsx");
    expect(auto).not.toMatch(/^import (?!type)[^\n]*toolExplainers/m);
    for (const path of paths) {
      const file = new RegExp(`"${path}": dynamic\\(\\(\\) => import\\("@/lib/toolExplainers/([a-z-]+)"\\)`).exec(auto)![1];
      expect(((await import(`../toolExplainers/${file}.ts`)) as { default: unknown }).default, path).toBe(TOOL_EXPLAINERS[path]);
    }
  });
});
