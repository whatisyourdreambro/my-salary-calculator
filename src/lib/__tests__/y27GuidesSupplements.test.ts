// 2026-12-25 가이드 광고 아래 보강·검색 설명의 2027년 사실 고정 (guides-15).
// 근거: 소득세법 법률 제22151호·조세특례제한법 제22152호·종합부동산세법 제22153호(2026-12-22 공포), 최저임금 고시 2026-08-05.
import { describe, expect, it } from "vitest";
import { koGuides } from "@/lib/guidesContent";
import { guideSupplements } from "@/lib/guides/supplements";
import { MINIMUM_WAGE_2027 } from "@/config/minimumWage";

const meta = (slug: string) => koGuides.find((g) => g.slug === slug)?.metaDescription ?? "";

describe("광고 아래 보강 — 2027년 1월 1일부터 바뀌는 값", () => {
  it("실업급여 하한은 2027년 최저시급에서 나온다", () => {
    expect((MINIMUM_WAGE_2027.hourly * 8 * 80) / 100).toBe(68_480);
    expect(guideSupplements["unemployment-benefits-complete"]).toContain(
      "8시간 근무자는 하루 68,480원에서 70,568원 사이입니다. 하한은 최저시급의 80% × 8시간이고",
    );
  });
  it("프리랜서 원천징수·근로장려금·4대보험·임의가입 보험료", () => {
    expect(guideSupplements["coupang-fulfillment-night-pay-2026"]).toContain("3.3%(2027년 1월 1일 지급분부터 2.2%)");
    // 근로장려금의 2027년 기준(180·310·360만원)은 2026-12-27 부터 계산기 쪽이 맡는다(eitc2027.test.ts) — 글은 그 쪽으로 이어 준다
    expect(guideSupplements["earned-income-credit-2026"]).toContain('2027년 소득부터 오르는 금액은 <a href="/earned-income-credit#amounts">근로장려금 산정표</a>');
    expect(guideSupplements["four-major-insurance-complete"]).toContain(
      "국민연금 근로자 요율은 5.0%, 장기요양보험료는 건보료의 13.90%",
    );
    expect(1_013_000 * 0.1).toBe(101_300);
    expect(guideSupplements["national-pension-strategy-2026"]).toContain("2027년 1~3월은 101,300원");
  });
  it("삼성 하반기 TAI 는 삼성 글에만, 보도 기준으로 적는다", () => {
    expect(guideSupplements["samsung-opi-forecast-2027"]).toContain("<h2>연봉별 OPI 세후 금액</h2>"); // TAI 는 /guides/samsung-opi-tai-complete-2026 이 맡는다(2026-12-26)
    expect(guideSupplements["sk-hynix-ps-forecast-2027"]).not.toContain("하반기 TAI");
  });
});

describe("검색 설명 — 2027년 날짜·한도", () => {
  it("연말정산 개통일·월세·종부세·자동차세·국민연금", () => {
    expect(meta("year-end-tax-2026")).toContain("2027년 1월 15일");
    expect(meta("monthly-rent-tax-credit")).toContain("2027년에 낸 월세부터 한도는 1,400만원");
    expect(meta("real-estate-tax-comprehensive")).toContain("2027년분부터 실거주 1주택은 14억원");
    expect(meta("car-tax-annual-payment")).toContain("1월 16~31일");
    expect(meta("salary-guide-2026")).toContain("2027년 5.0%로 오른 국민연금 근로자 요율");
  });
  it("임금체불 설명에 지난 추석 기한이 없다", () => {
    expect(meta("wage-delayed-claim-2026")).not.toContain("추석");
  });
});
