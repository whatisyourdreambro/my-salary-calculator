// /unemployment-benefit — 검색 설명·SoftwareApplication 설명에 2026 1일 상·하한 (2026-11-15 SEASONB, app-pages ideas[6]).
// '실업급여 상한액'·'하한액' 검색에 설명에서 바로 답한다. 금액은 정본 상수(config/unemploymentBenefit)에서 만든다 —
// 1월 고시·최저임금 전환 때 상수만 바꾸면 설명도 따라간다. 제목·H1·화면은 그대로(설명은 보이지 않는 메타).
// 근거(2026-11-15): 고용보험법 시행령 [대통령령 제36588호] 제68조 제1항 임금일액 상한 113,500원(개정 2025. 12. 23.) × 60%
// (고용보험법 제46조 제1항 제1호) = 68,100원, 최저구직급여일액 = 최저시급 10,320원 × 80% × 8시간 = 66,048원(같은 조 제1항 제2호).
// 35일 규칙: 이 쪽 설명의 직전 변경은 2026-08-07(0e331686a) — 그 뒤 35일 넘게 손대지 않았다. 기록은 docs/gsc-sniping-log.md.
import { createElement, type AnchorHTMLAttributes, type InputHTMLAttributes } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/components/AppLink", () => ({
  default: (props: AnchorHTMLAttributes<HTMLAnchorElement>) => createElement("a", props),
}));
vi.mock("@/components/NumberInput", () => ({
  default: (props: InputHTMLAttributes<HTMLInputElement>) => createElement("input", props),
}));
vi.mock("@/components/AdPlacement", () => ({
  HomeTopAd: () => null,
  InArticleAd: () => null,
  CalcResultAd: () => null,
  GuideMidAd: () => null,
}));
vi.mock("@/components/CoupangBanner", () => ({ default: () => null }));
vi.mock("@/components/RelatedCalculators", () => ({ default: () => null }));
vi.mock("@/components/ShareSection", () => ({ default: () => null }));

import UnemploymentBenefitPage, { metadata } from "@/app/unemployment-benefit/page";
import { MINIMUM_WAGE_2027 } from "@/config/minimumWage";
import { UNEMPLOYMENT_BENEFIT_2027, unemploymentDailyLowerBound, WAGE_CAP_MULTIPLE_2027 } from "@/config/unemploymentBenefit";

const EXPECTED =
  "2027년 실업급여(구직급여) 수령액을 즉시 계산. 2027년 퇴사자는 8시간 근무 기준 1일 68,480~70,568원. 월급·가입기간 입력 → 예상 지급액과 지급 일수 자동 계산. 자진 퇴사 예외 조건, 신청 방법까지 정리.";

describe("/unemployment-benefit 검색 설명 (SEASONB ideas[6])", () => {
  it("메타 설명은 2027년 하한액과 상한액을 담고, 금액은 정본 상수와 같다", () => {
    expect(metadata.description).toBe(EXPECTED);
    expect(Math.round(unemploymentDailyLowerBound(8, MINIMUM_WAGE_2027))).toBe(68_480);
    // 고용보험법 시행령 제68조 제1항(대통령령 제37052호, 2026-12-31 공포): 임금일액 상한 = 최저시급 × 8시간 × 1.374배, 그 60%
    expect(WAGE_CAP_MULTIPLE_2027).toBe(1.374);
    expect(UNEMPLOYMENT_BENEFIT_2027.DAILY_UPPER).toBe(Math.floor(MINIMUM_WAGE_2027.hourly * 8 * 1.374 * 0.6));
    expect(UNEMPLOYMENT_BENEFIT_2027.DAILY_UPPER).toBe(70_568);
    expect(EXPECTED.length).toBeLessThanOrEqual(130);
  });

  it("OG·Twitter 설명과 SoftwareApplication JSON-LD 설명도 같은 문장", () => {
    expect(metadata.openGraph?.description).toBe(EXPECTED);
    expect(metadata.twitter?.description).toBe(EXPECTED);
    const html = renderToStaticMarkup(createElement(UnemploymentBenefitPage));
    const app = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
      .map((m) => JSON.parse(m[1]) as Record<string, unknown>)
      .find((d) => d["@type"] === "SoftwareApplication");
    expect(app?.description).toBe(EXPECTED);
  });

  it("제목은 연도만 2027", () => {
    const title = typeof metadata.title === "string" ? metadata.title : (metadata.title as { absolute?: string })?.absolute;
    expect(String(title)).toContain("실업급여 계산기 2027 — 수령액·기간·신청 조건 즉시 계산");
  });
});
