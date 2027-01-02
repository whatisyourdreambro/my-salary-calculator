// /national-pension-estimate-2026 — 2027 보험료율 안내 한 줄 (2026-11-15 SEASONB, app-pages ideas[5]).
// 마지막 광고(MultiplexAd) 아래 맨 끝 한 줄(운영자 결정 2번). 광고 위 상자는 운영자 결정 2026-11-17 14번(N2-app-pages-21)대로
// 2027-01-02 에 '7월 급여명세서 체크'에서 '1월 급여명세서 체크'로 글만 바꿨다.
// 근거: 국민연금법 [법률 제22096호, 시행 2026. 10. 20.] 부칙 <법률 제20903호, 2025. 4. 2.> 제4조 제1항(사업장가입자 기여금·부담금
// 2026년 1만분의 475, 2027년 1만분의 500)·제2항(지역·임의·임의계속 2026년 1천분의 95, 2027년 1천분의 100) — 2026-11-15 확인.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { INSURANCE_RATES_2026, PENSION_BASE_2026 } from "@/lib/taxConstants2026";
import { INSURANCE_RATES_2027 } from "@/lib/taxConstants2027";

const src = readFileSync(resolve(process.cwd(), "src/app/national-pension-estimate-2026/page.tsx"), "utf8");
const AD_TAG = /<(HomeTopAd|InArticleAd|CalcResultAd|GuideMidAd|MultiplexAd|Display2Ad|CoupangBanner|OfferSlot)\b/g;

describe("/national-pension-estimate-2026 — 2027 보험료율 한 줄 (SEASONB ideas[5])", () => {
  const at = src.indexOf('href="/social-insurance-rates-2027"');

  it("모든 광고 태그보다 아래(맨 끝)에 한 번만", () => {
    expect(at).toBeGreaterThan(-1);
    const ads = [...src.matchAll(AD_TAG)].map((m) => m.index ?? Infinity);
    expect(ads.length).toBeGreaterThanOrEqual(6);
    for (const a of ads) expect(a).toBeLessThan(at);
    expect(src.match(/href="\/social-insurance-rates-2027"/g)).toHaveLength(1);
  });

  it("요율은 법정 일정 그대로 — 9.5% -> 10%, 본인 4.75% -> 5%", () => {
    const flat = src.replace(/\s+/g, " ");
    expect(flat).toContain(
      "2027년 1월부터 국민연금 보험료율은 9.5%에서 10%(직장가입자 본인 4.75% → 5%)로 올랐습니다(국민연금법 부칙 제4조, 법률 제20903호).",
    );
  });

  it("광고 위 상자는 1월의 요율 인상을 답하고, 금액은 두 해 요율의 차이와 같다(운영자 결정 2026-11-17 14번)", () => {
    const flat = src.replace(/\s+/g, " ");
    const box = flat.slice(flat.indexOf("1월 급여명세서 체크"), flat.indexOf("<NationalPensionClient />"));
    for (const s of ["보험료율이 9.5%에서 10%로", "직장인은 절반인 5%를 냅니다(2026년 4.75%)", "월급이 300만원이면", "월 7,500원", "월 16,475원", "상한 659만원과 하한 41만원은 2027년 6월까지", 'href="#july-pension-change"']) expect(box, s).toContain(s);
    const more = (pay: number) => Math.round(pay * INSURANCE_RATES_2027.NATIONAL_PENSION) - Math.round(pay * INSURANCE_RATES_2026.NATIONAL_PENSION);
    expect(more(3_000_000)).toBe(7_500);
    expect(more(PENSION_BASE_2026.MAX_MONTHLY)).toBe(16_475);
    expect([PENSION_BASE_2026.MAX_MONTHLY, PENSION_BASE_2026.MIN_MONTHLY]).toEqual([6_590_000, 410_000]);
    expect(src).not.toContain("7월 급여명세서 체크");
    // 7월 상한 인상 설명은 결과 광고 아래에 그대로 남는다
    expect(flat.indexOf('id="july-pension-change"')).toBeGreaterThan(flat.indexOf("<CalcResultAd />"));
  });

  it("쪽 날짜는 마지막 내용 정정일(2027-01-02)", () => {
    expect(src).toContain('modifiedTime: "2027-01-02"');
  });
});
