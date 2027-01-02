// 2026-12-25 (y27 guides-14) — 반도체·주식 심층 가이드 본문과 광고 아래 보강의 사실 가드.
// 본문은 광고 위라 옛 문구보다 좁은 문장으로만 고쳤다. 수치는 계산기·조건 정본에서 가져와 맞춘다.
import { describe, expect, it } from "vitest";
import { OPI_ACTUAL_2025 } from "@/app/calc/samsung-bonus/opiData";
import { AGREEMENT_2026, PS_HISTORY } from "@/app/calc/sk-hynix-bonus/psData";
import { MINIMUM_WAGE_2027 } from "@/config/minimumWage";
import { calcBonusNet } from "@/lib/bonusTaxCalc";
import { koGuides } from "@/lib/guidesContent";
import { guideSupplements } from "@/lib/guides/supplements";

const body = (slug: string) => koGuides.find((g) => g.slug === slug)!.content.replace(/\s+/g, " ");

describe("반도체 가이드 본문 — 확정된 사실", () => {
  it("SK하이닉스 임금: 타결 인상률·새 PS 지급 비율이 계산기 정본과 같다", () => {
    const c = body("sk-hynix-wage-2026");
    const sp = AGREEMENT_2026.newSplit;
    expect(c).toContain(`기본급 ${AGREEMENT_2026.wageIncreasePct}% 인상, 새 PS는 현금 ${sp.cashNowPct}%, 자사주 ${sp.stockNowPct}%, 이연 ${100 - sp.cashNowPct - sp.stockNowPct}%`);
    expect(c).toContain("2025년 임단협에서는 6.0% 인상됐습니다");
  });

  it("삼성 OPI 2025년 실적분은 opiData 값이다", () => {
    const text = JSON.stringify(OPI_ACTUAL_2025);
    expect(text).toMatch(/47/);
    expect(text).toMatch(/50/);
    expect(body("samsung-wage-negotiation-2026")).toContain("2025년 실적분은 DS(반도체) 부문이 연봉의 47%, MX사업부가 50%");
  });

  it("비교표의 2024년 PS 는 기본급(연봉/20) 1,500% = 연봉의 75%", () => {
    const ps = PS_HISTORY.find((r) => r.year === 2024)!.psRatePct!;
    expect(ps / 20).toBe(75);
    expect(body("samsung-hynix-2026-deepdive")).toContain("연봉의 75%");
    expect(body("samsung-hynix-2026-deepdive")).not.toMatch(/연봉의 (30~45|5~15)%/);
  });

  it("우리사주 글의 PS 세후 예시는 성과급 세금 엔진 값(만원 십의 자리)이고 합계가 맞는다", () => {
    const net = Math.round(calcBonusNet(120_000_000, 60_000_000).net / 100_000) * 10;
    expect(net).toBe(3520);
    const c = body("chip-rsu-stock-tax-2026");
    // IRP 900만원 세액공제 13.2% = 118.8만원
    expect(net + Math.round(118.8 / 10) * 10).toBe(3640);
    for (const v of ["3,520만원", "5,520만원", "3,640만원", "5,640만원"]) expect(c).toContain(v);
    // 대주주: (2,000 - 250) × 22% = 385 → 7,000 - 385
    expect(7000 - (2000 - 250) * 0.22).toBe(6615);
    expect(c).toContain("6,615만원");
  });

  it("SK하이닉스 PS·PI 예시는 2025년분 지급률 × 기본급(연봉/20)", () => {
    const c = body("sk-hynix-employee-bonus-stock");
    const y = PS_HISTORY.find((r) => r.year === 2025)!;
    const eok = (man: number) => `${(man / 10_000).toFixed(2)}억원`;
    const ko = (man: number) => (man >= 10_000 ? eok(man) : `${Math.round(man).toLocaleString("en-US")}만원`);
    for (const pay of [5406, 8500, 12000]) {
      const ps = (pay / 20) * (y.psRatePct! / 100);
      const pi = (pay / 20) * (y.piTotalPct! / 100);
      for (const v of [ko(ps), ko(pi), eok(pay + ps + pi)]) expect(c, `${pay}`).toContain(`>${v}<`);
    }
    expect(c).not.toMatch(/연봉의 50%|10~20%/);
  });

  it("근거 없는 확률·백테스트·지난 전망 문구가 없다", () => {
    expect(body("hbm-supercycle-worker-2026")).not.toMatch(/확률 \d+%/);
    expect(body("kospi-leader-stock-strategy")).not.toMatch(/백테스트|2015~2025/);
    expect(body("semiconductor-cycle-2026")).not.toMatch(/현재 추정|역사적 평균/);
    expect(body("sk-hynix-stock-2026")).not.toContain("2026년 하반기 양산");
    expect(body("samsung-electronics-stock-2026")).toContain("2026년 2월 12일 HBM4 양산 출하를 발표");
  });
});

describe("광고 아래 보강 — 해가 바뀌어도 맞는 문장", () => {
  it("연말정산·최저임금 보강에 올해·내년·작년이 없고 날짜를 연도로 적는다", () => {
    for (const slug of ["year-end-tax-2026", "minimum-wage-impact-2026", "crypto-tax-2026", "isa-account-guide", "unemployment-insurance-2026"]) {
      expect(guideSupplements[slug], slug).not.toMatch(/올해|내년|작년/);
    }
    expect(guideSupplements["year-end-tax-2026"]).toContain("2027년 1월 15일부터");
  });

  it("구직급여 2027년 하한은 최저시급 × 80% × 8시간", () => {
    const lower = Math.round(MINIMUM_WAGE_2027.hourly * 0.8 * 8);
    expect(guideSupplements["unemployment-insurance-2026"]).toContain(`${lower.toLocaleString("en-US")}원(8시간 기준)`);
    // 상한은 고시가 아니라 시행령 제68조에서 정한다(대통령령 제37052호, 2026-12-31 공포) — 옛 문구가 돌아오지 않게
    expect(guideSupplements["unemployment-insurance-2026"]).toContain("70,568원 사이입니다(고용보험법 시행령 제68조, 2026년 12월 31일 공포)");
    expect(guideSupplements["unemployment-insurance-2026"]).not.toContain("고시로 확인");
  });

  it("고쳐진 본문을 옛 기준이라고 가리키는 문장이 남아 있지 않다", () => {
    for (const slug of ["samsung-special-bonus-q3-preview-2027", "samsung-bonus-treasury-stock-15-trillion-2026", "samsung-vs-sk-hynix-stock-bonus-2026"]) {
      expect(guideSupplements[slug], slug).not.toMatch(/9월 3일 기준|0~1% 논의|의 0\.15%는/);
    }
  });

  it("다주택 중과 완화는 공포된 소득세법 기준으로 적는다", () => {
    expect(guideSupplements["real-estate-capital-gains-2026"]).toContain("2027년 양도분 +5·10%p, 2028년 +10·15%p");
  });
});
