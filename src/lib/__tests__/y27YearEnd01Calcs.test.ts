// 자동차세·연말정산 보조 계산기 정비 (2026-12-25) — 새 계산 함수와 공포된 개정법 안내를 고정한다.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));

import AutoTaxClient from "@/app/auto-tax-2026/AutoTaxClient";
import AutoTax2026Page from "@/app/auto-tax-2026/page";
import { calcAutoTax, ccTier } from "@/lib/autoTax";

const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8").replace(/\r\n/g, "\n");

describe("calcAutoTax — 지방세법 제127조·제128조", () => {
  it("배기량 구간 경계", () => {
    expect([1000, 1001, 1600, 1601].map((cc) => ccTier(cc).rate)).toEqual([80, 140, 140, 200]);
  });

  it("2,000cc 신차 52만원, 4년차 46만 8천원, 12년차부터 절반", () => {
    expect(calcAutoTax({ cc: 2000, years: 1 }).annualTotal).toBe(520_000);
    expect(calcAutoTax({ cc: 2000, years: 4 }).annualTotal).toBeCloseTo(468_000, 6);
    expect(calcAutoTax({ cc: 2000, years: 12 }).annualTotal).toBe(260_000);
    expect(calcAutoTax({ cc: 2000, years: 15 }).annualTotal).toBe(260_000);
  });

  it("전기차는 차령과 관계없이 13만원", () => {
    for (const years of [1, 3, 12]) expect(calcAutoTax({ cc: 2000, years, electric: true }).annualTotal).toBe(130_000);
  });

  it("1월 연납 공제는 11개월분의 5%", () => {
    expect(Math.round(calcAutoTax({ cc: 2000, years: 4 }).annualPaymentDiscount)).toBe(21_450);
  });

  it("경감 뒤 본세 10만원 이하만 6월 한 번 부과 대상이고 0원은 아니다", () => {
    expect(calcAutoTax({ cc: 998, years: 1 }).singleBill).toBe(true);
    expect(calcAutoTax({ cc: 0, years: 1, electric: true }).singleBill).toBe(true);
    expect(calcAutoTax({ cc: 2000, years: 3 }).singleBill).toBe(false);
    expect(calcAutoTax({ cc: 0, years: 1 }).singleBill).toBe(false);
  });

  it("6월에 한 번에 부과되면 하반기분의 5%를 뺀다 — 전기차 13만원 → 12만 6,750원", () => {
    // 상반기 65,000 + 하반기 65,000 × 95%
    expect(calcAutoTax({ cc: 0, years: 1, electric: true }).singleBillTotal).toBeCloseTo(65_000 + 61_750, 6);
    // 998cc: 본세 79,840 + 교육세 23,952 = 103,792원
    expect(Math.round(calcAutoTax({ cc: 998, years: 1 }).singleBillTotal)).toBe(101_197);
  });
});

describe("/auto-tax-2026", () => {
  const page = read("src/app/auto-tax-2026/page.tsx");

  it("첫 화면 값은 종전과 같다(2,000cc·3년차 494,000원, 247,000원 × 2회)", () => {
    const html = renderToStaticMarkup(createElement(AutoTaxClient)).replace(/<!-- -->/g, "");
    expect(html).toContain("494,000원");
    expect(html).toContain("분납 시 6월·12월 각각 납부");
    expect(html).toContain("247,000원 × 2회");
    expect(html).toContain('for="auto-tax-years"');
  });

  it("제목에 '연납', 설명에 2027년 신청 기간", () => {
    expect(page).toContain('title: "자동차세 연납 계산기 — 1월 신청 공제·배기량별 세액"');
    expect(page).toContain("2027년 연납 신청은 1월 16일~2월 1일");
  });

  it("배기량별 연납 표는 마지막 광고 아래", () => {
    expect(page.indexOf("배기량별 1월 연납 금액")).toBeGreaterThan(page.indexOf("<CoupangBanner\n"));
  });

  it("연납 표는 줄마다 1년 세금 − 공제액 = 1월 연납 금액이 맞는다", () => {
    const html = renderToStaticMarkup(createElement(AutoTax2026Page)).replace(/<!-- -->/g, "");
    const table = html.slice(html.indexOf("배기량별 1월 연납 금액"));
    const rows = [...table.slice(0, table.indexOf("</table>")).matchAll(/<th scope="row"[^>]*>([^<]+)<\/th>((?:<td[^>]*>[^<]+<\/td>){3})/g)];
    expect(rows.map((r) => r[1])).toEqual(["1,000cc", "1,600cc", "2,000cc", "3,000cc", "전기차"]);
    for (const [, label, cells] of rows) {
      const [year, paid, off] = [...cells.matchAll(/>([\d,]+)원</g)].map((m) => Number(m[1].replace(/,/g, "")));
      expect(year - off, label).toBe(paid);
    }
  });

  it("FAQ 의 전기차 6월 일괄 금액이 계산기와 같다", () => {
    expect(Math.round(calcAutoTax({ cc: 0, years: 1, electric: true }).singleBillTotal)).toBe(126_750);
    expect(page).toContain("3,250원을 뺀 12만 6,750원입니다.");
  });
});

describe("2026-12-22 공포된 개정법 안내", () => {
  it("부양가족: 300만원은 2027년 귀속부터, 판정 기준은 100만원 그대로", () => {
    const page = read("src/app/calc/dependent-check/page.tsx");
    const client = read("src/app/calc/dependent-check/Client.tsx");
    for (const src of [page, client]) {
      expect(src).not.toContain("세제개편안");
      expect(src).not.toMatch(/국회 통과가 필요|통과해야/);
    }
    expect(client).toMatch(/300만원 완화<\/strong>는 <strong[^>]*>2027년 귀속분\(2028년 초 정산\)부터/);
    expect(page).toContain("종전대로 소득금액 100만원(근로소득만 있으면 총급여 500만원)");
  });

  it("자녀공제: 출산·입양 세액공제는 2026년분까지", () => {
    const page = read("src/app/calc/child-deduction/page.tsx");
    expect(page).toContain("2027년 1월 1일 이후 출산·입양에는 이 세액공제가 없습니다");
    expect(page).not.toMatch(/올해 출산/);
  });

  it("월세 한도: 2026년 지급분 1,000만원, 2027년 이후 지급분 1,400만원", () => {
    expect(read("src/app/calc/jeonse-loan/page.tsx")).toContain("한도는 2026년에 낸 월세가 연 1,000만원, 2027년 1월 1일 이후 낸 월세가 연 1,400만원입니다.");
  });

  it("맞벌이: 해가 바뀌면 틀리는 '연말까지 남은 기간' 표현이 없다", () => {
    for (const f of ["page", "Client"]) expect(read(`src/app/calc/dual-income-year-end/${f}.tsx`)).not.toMatch(/남은\s+기간|연말까지/);
  });
});
