// R5 PAGES — N2-app-pages-17 (app-pages-b06-F05, verified confirmed_modified):
// /social-insurance-rates-2027 연봉별 시뮬 표의 '2026 대비' 칸은 연금 차이(diff2026)만이 아니라
// 같은 월급의 2026 합계 대비 2027 합계 차이(연금 + 장기요양 13.90% 인상분)를 보여 준다.
// 표와 캡션은 InArticleAd 와 GuideMidAd 사이 — 칸 값은 자릿수가 같고(tabular-nums), 캡션은 더 짧다.
// 장기요양 2027 = 건강보험료의 13.90%(소득 대비 0.9994%, 2026 0.9448%), 보건복지부 제5차 장기요양위원회 2026-10-30 의결.
import { createElement, type AnchorHTMLAttributes } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { calculateInsuranceRateExample } from "../insuranceRateExample";

// 정적 렌더만 — 외부 서비스 컴포넌트는 마운트하지 않는다.
vi.mock("@/components/AppLink", () => ({
  default: (props: AnchorHTMLAttributes<HTMLAnchorElement>) => createElement("a", props),
}));
vi.mock("@/components/AdPlacement", () => ({
  InArticleAd: () => null, HomeTopAd: () => null, GuideMidAd: () => null,
  CalcResultAd: () => null, MultiplexAd: () => null,
}));
vi.mock("@/components/CoupangBanner", () => ({ default: () => null }));
vi.mock("@/components/ShareSection", () => ({ default: () => null }));
vi.mock("@/components/RelatedCalculators", () => ({ default: () => null }));

import Rates2027 from "@/app/social-insurance-rates-2027/page";

const html = renderToStaticMarkup(createElement(Rates2027));
const text = (s: string) => s.replace(/<[^>]+>/g, "");
const rows = (() => {
  const table = /<tbody>([\s\S]*?)<\/tbody>/.exec(html)?.[1] ?? "";
  return [...table.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g)].map((m) =>
    [...m[1].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/g)].map((c) => text(c[1])),
  );
})();

const EXPECTED = [
  { label: "3,000만", monthly: 2_500_000, cell: "+6,940원", pensionOnly: "+6,250원" },
  { label: "5,000만", monthly: 4_166_667, cell: "+11,560원", pensionOnly: "+10,420원" },
  { label: "7,000만", monthly: 5_833_333, cell: "+16,180원", pensionOnly: "+14,590원" },
  { label: "10,000만", monthly: 8_333_333, cell: "+18,760원", pensionOnly: "+16,480원" },
];

describe("/social-insurance-rates-2027 '2026 대비' 칸 = 월 부담 합계 차이", () => {
  it.each(EXPECTED)("$label 행은 $cell (연금만이던 $pensionOnly 가 아님)", ({ label, monthly, cell, pensionOnly }) => {
    const row = rows.find((r) => r[0] === label);
    expect(row, label).toBeDefined();
    expect(row!.at(-1)).toBe(cell);
    expect(row!.at(-1)).not.toBe(pensionOnly);
    // 표의 합계 칸과 2026 합계의 차이 그대로
    const next = calculateInsuranceRateExample(monthly, 2027);
    const prev = calculateInsuranceRateExample(monthly, 2026);
    expect(row![4]).toBe(`${next.total.toLocaleString("ko-KR")}원`);
    expect(`+${(next.total - prev.total).toLocaleString("ko-KR")}원`).toBe(cell);
    // 바뀐 값은 연금만이던 값과 자릿수가 같다(tabular-nums 칸 폭 그대로)
    expect(cell.replace(/\d/g, "0")).toBe(pensionOnly.replace(/\d/g, "0"));
  });

  it("캡션은 합계 차이를 말하고 연금만이라는 옛 정의는 없다", () => {
    const visible = text(html);
    expect(visible).toContain("본인 부담 기준. “2026 대비”는 2027 요율 적용으로 늘어나는 월 부담 합계.");
    expect(visible).not.toContain("연금 본인 요율 5.0% 적용으로 늘어나는 월 부담분");
  });
});
