// 2026-12-25 가이드 12 묶음(라이프 사이클 10편·협상 6편) 사실 정정 고정
import { describe, expect, it } from "vitest";
import { koGuides } from "@/lib/guidesContent";
import { UNEMPLOYMENT_BENEFIT_2027 } from "@/config/unemploymentBenefit";
import { calcBonusNet } from "@/lib/bonusTaxCalc";
import { INSURANCE_RATES_2026 } from "@/lib/taxConstants2026";

const body = (slug: string) => {
  const guide = koGuides.find((g) => g.slug === slug);
  if (!guide) throw new Error(`가이드 없음: ${slug}`);
  return `${guide.title}\n${guide.description}\n${guide.content}`;
};
const man = (won: number) => Math.round(won / 10_000);

describe("y27 가이드 12 — 실업·공제·투자", () => {
  // 2027-01-02: 2027년 이직자의 상한(고용보험법 시행령, 대통령령 제37052호)으로 바꿨다. 종전 "하루 최대 6.8만(월 약 204만)"은 2026년 이직자
  it("실업급여 금액은 2027년 상한(정본 상수)과 같다", () => {
    const text = body("unemployment-insurance-2026");
    const upper = UNEMPLOYMENT_BENEFIT_2027.DAILY_UPPER;
    expect(text).toContain(`2027년 하루 최대 ${upper.toLocaleString("ko-KR")}원, 최대 270일`);
    expect(text).toContain(`하루 상한 ${upper.toLocaleString("ko-KR")}원(30일이면 약 ${man(upper * 30)}만원)`);
    expect(text).not.toMatch(/6\.8만|204만/);
    // 받은 돈 신고는 금액과 무관하고, 구직활동 횟수는 차수마다 다르다
    expect(text).not.toMatch(/일급 6만|최저 약 90만|월 50만 초과|4주 4회|100% 지원|6개월\+/);
  });

  it("혼인·출산입양 공제는 2026년분까지로 적는다(조특법 제92조, 소득세법 부칙 제21조)", () => {
    const text = body("marriage-tax-benefits-2026");
    expect(text).toContain("<td>2027년 이후</td><td>공제 적용 종료</td>");
    expect(text).toContain("2026년까지 출산·입양한 공제 대상 자녀");
    expect(text).not.toMatch(/향후 법령 확인|올해/);
  });

  it("놓친 공제 글은 새해에도 맞는 점검표다", () => {
    const text = body("tax-refund-mistakes-2026");
    expect(text).toContain("제출 전 마지막 점검</h2>");
    expect(text).toContain("2026년분은 어느 카드로 내도 40% 공제");
    expect(text).not.toMatch(/평균 50만|12월 31일 전|부족분 채우기/);
  });

  it("P2P 이자 세율은 15.4% 하나이고 결론이 표와 어긋나지 않는다", () => {
    const text = body("p2p-investment-risk");
    expect(text).toContain("이자소득 15.4% 원천징수");
    expect(text).not.toMatch(/27\.5%|피플펀드|연 1~3% 실 수익/);
  });
});

describe("y27 가이드 12 — 이직·협상 숫자", () => {
  it("첫 연봉 격차는 연 5% 인상 계산과 같다", () => {
    const text = body("first-job-salary-negotiation");
    expect(man(50_000_000 * 1.05 ** 5)).toBe(6381);
    expect(man(55_000_000 * 1.05 ** 5)).toBe(7020);
    expect(text).toContain("5년 후 약 7,020만 — <strong>640만 차이</strong>");
    expect(text).not.toContain("±20% 격차");
  });

  it("RSU·사이닝 세금 예시는 엔진 값이다(2026 요율)", () => {
    const rsu = calcBonusNet(50_000_000, 25_000_000, undefined, true, INSURANCE_RATES_2026);
    expect(Math.round(man(rsu.incomeTaxDelta + rsu.localTaxDelta) / 10) * 10).toBe(400);
    expect(body("stock-options-rsu-valuation")).toContain("RSU에 세금 약 400만");
    const signing = calcBonusNet(80_000_000, 50_000_000, undefined, true, INSURANCE_RATES_2026);
    expect(Math.round(man(signing.totalDeductions) / 10) * 10).toBe(1670);
    expect(Math.round(man(signing.net) / 10) * 10).toBe(3330);
    expect(body("signing-bonus-strategy")).toContain("약 1,670만 공제");
  });

  it("출처 없는 '평균'으로 쓰지 않는다", () => {
    expect(body("job-change-salary-jump-2026")).not.toContain("평균 인상률");
    // 근거 없는 직급별 범위 대신 정부의 2024년 직급별 추정 — 추정이라는 말과 직급 이름이 우리 풀이라는 것을 밝힌다(2026-12-26 새로 씀)
    expect(body("career-change-mid-level")).toContain("부장급 9,255만원</strong>으로 추정됩니다(고용노동부, 2024년)");
    expect(body("career-change-mid-level")).toContain("직급 이름은 저희가 붙였습니다");
    expect(body("career-change-mid-level")).not.toMatch(/추정 연봉|영끌|\+25~35%/);
  });
});
