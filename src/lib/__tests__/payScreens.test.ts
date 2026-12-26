// 홈·표·연봉 쪽에서 막대를 밀거나 눌러 답을 보는 칸들 (2026-12-27, 구역 A).
// 지키는 것: 화면의 금액은 모두 표·계산기와 같은 함수의 값이고, "표에서 보기"가 가리키는 줄이 정말 있고,
// 막대의 칸 수와 미리 만들어 둔 글의 수가 같다(하나라도 어긋나면 밀 때 undefined 가 찍힌다).
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

interface Slide { texts: Record<string, string[]>; say: string[]; cuts?: number[][]; label: string }
const seen = vi.hoisted(() => ({ slides: [] as unknown[] }));
vi.mock("@/components/pay/SlideBox", () => ({
  default: ({ children, ...props }: { children: ReactNode }) => { seen.slides.push(props); return createElement("div", { "data-slide-box": "" }, children); },
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }), usePathname: () => "/", useSearchParams: () => new URLSearchParams() }));
vi.mock("next/dynamic", () => ({ default: () => () => null }));
vi.mock("@/components/AdPlacement", () => new Proxy({}, { get: (_, name) => (name === "then" ? undefined : () => null), has: () => true }));

import Annual2026 from "@/app/table/2026/annual/page";
import Monthly2026 from "@/app/table/2026/monthly/page";
import Annual2027 from "@/app/table/2027/annual/page";
import Monthly2027 from "@/app/table/2027/monthly/page";
import InteractiveTable from "@/components/InteractiveTable";
import PayLadder from "@/components/pay/PayLadder";
import PayQuick, { payTable } from "@/components/pay/PayQuick";
import PayStubGenerator from "@/components/PayStubGenerator";
import SalaryRank from "@/components/SalaryRank";
import FutureSalaryCalculator from "@/components/FutureSalaryCalculator";
import WealthChart, { formatKRW } from "@/components/WealthChart";
import CurrencyInput from "@/components/CurrencyInput";
import { calculateFutureSalary } from "@/lib/futureCalculator";
import { calculateNetSalary2026 } from "@/lib/calculator";
import { generateAnnualSalaryTableData2026 } from "@/lib/generateData2026";
import { generateAnnualSalaryTableData2027 } from "@/lib/generateData2027";
import { formatManwonKorean } from "@/lib/manwonFormat";
import { readWon } from "@/lib/parseMoney";
import { ANNUAL_SCALE } from "@/lib/payScale";
import { calculateRank } from "@/lib/salaryData";
import { calculateSalary2026 } from "@/lib/TaxLogic";
import { calculateWealthProjection } from "@/lib/wealthCalculator";

const slides = () => seen.slides as Slide[];
/** 태그를 뺀 글. 드럼(Reels)은 읽어 주는 글이 sr-only 에 한 번 들어 있다 */
const words = (html: string) => html.replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ");
const maxOf = (html: string) => Number(/<input type="range"[^>]*?max="(\d+)"/.exec(html)![1]);

beforeEach(() => { seen.slides.length = 0; });

describe("표 첫머리의 줄 찾기", () => {
  const annual26 = generateAnnualSalaryTableData2026(), annual27 = generateAnnualSalaryTableData2027();
  it.each([
    ["2026 연봉", Annual2026, annual26, 1],
    ["2026 월급", Monthly2026, annual26, 12],
    ["2027 연봉", Annual2027, annual27, 1],
    ["2027 월급", Monthly2027, annual27, 12],
  ] as const)("%s 표: 모든 칸이 표에 있는 줄이고 금액도 그 줄의 값이다", (_name, Page, rows, months) => {
    const html = renderToStaticMarkup(createElement(Page));
    expect(slides()).toHaveLength(1);
    const { texts, say } = slides()[0];
    const stops = maxOf(html) + 1;
    expect(stops).toBeGreaterThan(90);
    for (const [name, list] of Object.entries(texts)) expect(list, name).toHaveLength(stops);
    for (const name of ["amount", "net"]) expect(say).toContain(name);
    const byAnnual = new Map(rows.map((row) => [row.preTax / 10_000, row]));
    texts.card.forEach((hash, i) => {
      const manwon = Number(hash.replace("#row-", ""));
      const row = byAnnual.get(manwon)!;
      expect(row, hash).toBeDefined();
      expect(texts.line[i]).toBe(`#tr-${manwon}`);
      expect(texts.net[i]).toBe(Math.round(row.monthlyNet / 10_000).toLocaleString("ko-KR"));
      expect(texts.amount[i]).toBe(formatManwonKorean(Math.round(Math.floor(row.preTax / months) / 10_000)));
      // 이름표는 휴대폰 카드와 데스크톱 줄에 하나씩
      expect(html.split(`id="row-${manwon}"`)).toHaveLength(2);
      expect(html.split(`id="tr-${manwon}"`)).toHaveLength(2);
    });
    // 처음 자리는 연봉 5,000만원 줄이고, 스크립트가 없어도 그 줄로 간다
    expect(html).toContain('href="#row-5000"');
    expect(html).toContain('href="#tr-5000"');
  });
});

describe("홈 첫 화면의 막대", () => {
  it("모든 칸의 금액이 계산기와 같은 함수의 값이고 몫은 차례대로 이어진다", () => {
    const { annual, net, cuts } = payTable();
    expect(annual).toHaveLength(ANNUAL_SCALE.amounts.length);
    ANNUAL_SCALE.amounts.forEach((manwon, i) => {
      const tax = calculateSalary2026(manwon * 10_000);
      expect(annual[i]).toBe(formatManwonKorean(manwon));
      expect(net[i]).toBe(Math.round(tax.netPay / 10_000).toLocaleString("ko-KR"));
      expect(cuts[i][0]).toBeGreaterThan(0.5);
      expect(cuts[i][1]).toBeGreaterThan(cuts[i][0]);
      expect(cuts[i][1]).toBeLessThanOrEqual(1);
    });
  });
  it("첫 HTML 에 답이 들어 있다 — 연봉 5,000만원이면 한 달에 약 357만원", () => {
    const html = renderToStaticMarkup(createElement(PayQuick));
    expect(words(html)).toContain("연봉 5,000만원이면 한 달에 약");
    expect(html).toContain('aria-valuetext="연봉 5,000만원, 한 달에 약 357만원"');
    expect(slides()[0].texts.net).toHaveLength(maxOf(html) + 1);
    expect(slides()[0].cuts).toHaveLength(maxOf(html) + 1);
  });
});

describe("둘레 연봉 사다리", () => {
  it("적은 연봉부터 놓고, 지금 보는 연봉은 링크가 아니며 차이를 부호와 함께 적는다", () => {
    const html = renderToStaticMarkup(createElement(PayLadder, {
      here: { href: "/salary/50000000", label: "연봉 5,000만원", net: 3_571_546 },
      steps: [{ href: "/salary/52000000", label: "연봉 5,200만원", net: 3_698_523 }, { href: "/salary/48000000", label: "연봉 4,800만원", net: 3_440_000 }],
    }));
    const order = [...html.matchAll(/연봉 (\d,\d{3})만원/g)].map((match) => match[1]);
    expect(order).toEqual(["4,800", "5,000", "5,200"]);
    expect(html).not.toContain('href="/salary/50000000"');
    expect(html).toContain('aria-current="page"');
    expect(words(html)).toContain("−13만원");
    expect(words(html)).toContain("+13만원");
  });
});

describe("시급·주급 표의 고리", () => {
  it("막대 바로 위에서 같은 계산의 답을 말한다", () => {
    const result = calculateNetSalary2026(15_000 * 2_508, 200_000 * 12, 1, 0, { isSmeYouth: false, disabledDependents: 0, seniorDependents: 0 });
    const html = renderToStaticMarkup(createElement(InteractiveTable, {
      allData: [], tableHeaders: [{ key: "preTax", label: "시급" }], highlightRows: [], linkColumnBaseHref: "/salary", linkValueMultiplier: 2_508,
      calculationFn: (salary, nonTaxable, dependents, children, settings) => calculateNetSalary2026(salary * 2_508, nonTaxable * 12, dependents, children, settings),
      toMonthly: (salary) => salary * 209,
      pageConfig: { title: "시험", basePath: "/table/test", searchPlaceholder: "", salaryLabel: "시급", salaryMin: 9_500, salaryMax: 100_000, salaryStep: 500, defaultSalary: 15_000 },
    }));
    expect(html).toMatch(/role="img" aria-label="실수령 \d+%, 4대보험 \d+%, 세금 \d+%"/);
    expect(words(html)).toContain(`${Math.round(result.monthlyNet / 10_000)}만원`);
    expect(html.indexOf("공제 비율 분석")).toBeLessThan(html.indexOf("예상 월 실수령액"));
    expect(html).toContain('aria-valuetext="시급 15,000원"');
    // 막대의 칸은 종전 막대와 같은 최소·최대·간격이다
    expect(maxOf(html)).toBe((100_000 - 9_500) / 500);
  });
});

describe("다른 탭의 답", () => {
  it("미래 연봉: 그래프 위의 금액이 표의 마지막 해와 같다", () => {
    const last = calculateFutureSalary(50_000_000, 10, 5, [], null).at(-1)!;
    const text = words(renderToStaticMarkup(createElement(FutureSalaryCalculator)));
    expect(text).toContain(`10년 뒤${formatManwonKorean(Math.round(last.salary / 10_000))}`);
    expect(text).toContain(`+${formatManwonKorean(Math.round((last.salary - 50_000_000) / 10_000))}`);
  });
  it("연봉 순위: 100명으로 바꿔 말한 자리가 상위 비율과 같다", () => {
    const { rank } = calculateRank(50_000_000, "all-all-all-all");
    expect(words(renderToStaticMarkup(createElement(SalaryRank)))).toContain(`직장인 100명이라면 앞에서 ${rank}번째`);
  });
  it("자산 그래프: 30년 뒤 금액은 그래프의 마지막 점이다", () => {
    const last = calculateWealthProjection(3_571_546 / 2, 0.08, 30, 30).at(-1)!;
    const html = renderToStaticMarkup(createElement(WealthChart, { monthlyNetSalary: 3_571_546 }));
    expect(words(html)).toContain(`30년 뒤${formatKRW(last.compoundGrowth)}원`);
    expect(html).toContain('aria-label="저축률 막대"');
    expect(html).toContain('aria-valuetext="기대 수익률 (연) 8%"');
  });
  it("급여명세서: 저장할 때는 줄이지 않은 크기로 되돌렸다가 찍는다", async () => {
    const { readFileSync } = await import("node:fs");
    const src = readFileSync("src/components/PayStubGenerator.tsx", "utf8");
    expect(src.indexOf('paper.style.setProperty("zoom", "1")')).toBeGreaterThan(0);
    expect(src.indexOf('paper.style.setProperty("zoom", "1")')).toBeLessThan(src.indexOf("html2canvas(element"));
    expect(words(renderToStaticMarkup(createElement(PayStubGenerator)))).toContain("실 수령액 (Net Pay)");
  });
});

describe("금액 칸", () => {
  const field = (amounts: number[]) => renderToStaticMarkup(createElement(CurrencyInput, { label: "자산", value: "0", onValueChange() {}, quickAmounts: amounts }));
  it("억 단위 단추는 억으로, 나머지는 만으로 적는다", () => {
    expect(field([100_000_000, 1_000_000_000])).toContain(">+1억</button>");
    expect(field([1_000_000_000])).toContain(">+10억</button>");
    expect(field([5_000_000])).toContain(">+500만</button>");
    expect(field([150_000_000])).toContain(">+15,000만</button>");
  });
  it("큰 금액 칸은 글로 적은 금액을 원으로 읽고, 숫자만 적으면 그대로 둔다", () => {
    expect(readWon("5천만")).toBe("50000000");
    expect(readWon("3억")).toBe("300000000");
    expect(readWon("5000")).toBeNull();
    expect(readWon("백")).toBeNull();
  });
});
