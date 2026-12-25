// Q&A 답변 사실 정정 회귀 가드 (2026-12-25, qna-02)
// 계산으로 나오는 금액은 정본 계산식과 맞는지, 제도 설명은 옛 규칙으로 되돌아가지 않는지 본다.
import { describe, expect, it } from "vitest";
import { MINIMUM_WAGE_2026 } from "@/config/minimumWage";
import { qnaData } from "@/data/qnaData";
import { calculateSalary2026 } from "@/lib/TaxLogic";
import { INSURANCE_RATES_2026 } from "@/lib/taxConstants2026";

const answer = (start: string) => {
  const item = qnaData.find((q) => q.question.startsWith(start));
  if (!item) throw new Error(`missing qna: ${start}`);
  const { conclusion, details, tip } = item.answer;
  return [conclusion, ...details, tip ?? ""].join("\n").replace(/<[^>]+>/g, "");
};
const net = (annual: number, nonTaxable: number) =>
  calculateSalary2026(annual, nonTaxable, 1, 0, INSURANCE_RATES_2026).netPay;

describe("Q&A 금액 예시가 계산식과 맞는다", () => {
  it("최저임금 월급의 실수령액 (2026년, 1인, 비과세 없음)", () => {
    const manwon = Math.round(net(MINIMUM_WAGE_2026.monthly * 12, 0) / 10_000);
    expect(answer("최저임금으로 일하면")).toContain(`실수령액은 약 ${manwon}만원`);
  });

  it("실수령 월 400만원의 세전 환산은 약 5,700만원", () => {
    expect(answer("연봉협상 때")).toContain("환산(약 5,700만원)");
    expect(net(56_000_000, 0)).toBeLessThan(4_000_000);
    expect(net(58_000_000, 0)).toBeGreaterThan(4_000_000);
  });

  it("식대 비과세 10만원의 효과는 연봉 3,000만~8,000만원에서 월 1~3만원대", () => {
    expect(answer("비과세 식대")).toContain("보통 월 1~3만원 정도");
    const saving = [30, 40, 50, 60, 70, 80].map((m) => net(m * 1_000_000, 200_000) - net(m * 1_000_000, 100_000));
    expect(Math.min(...saving)).toBeGreaterThanOrEqual(10_000);
    expect(Math.max(...saving)).toBeGreaterThan(20_000); // '1~2만원'으로는 모자란다
    expect(Math.max(...saving)).toBeLessThan(40_000);
  });

  it("국민연금 예상액: 국민연금법 제51조 산식(비례상수 1.29, 2026년 A값 3,193,511원)", () => {
    const monthly = (years: number) =>
      ((3_193_511 + 3_000_000) * 1.29 * (1 + 0.05 * (years - 20))) / 12;
    const text = answer("국민연금 얼마나");
    expect(Math.round(monthly(30) / 100_000) * 10).toBe(100);
    expect(Math.round(monthly(40) / 100_000) * 10).toBe(130);
    expect(text).toContain("30년 가입 시 노령연금 약 100만원/월");
    expect(text).toContain("40년 가입 시 약 130만원/월");
  });
});

describe("Q&A 제도 설명이 옛 규칙으로 돌아가지 않는다", () => {
  it("지역가입자 보험료는 자동차에 붙지 않는다 (2024년 2월분부터 폐지)", () => {
    expect(answer("건강보험 피부양자였는데")).not.toContain("자동차");
  });

  it("피부양자 재산 요건은 과세표준 5억 4,000만원과 소득 1,000만원을 함께 본다", () => {
    expect(answer("건강보험 피부양자였는데")).toContain("5억 4,000만원을 넘고 소득이 연 1,000만원을 넘으면");
  });

  it("국세가 항상 보증금보다 앞선다고 단정하지 않는다 (국세기본법 제35조: 확정일자와 법정기일을 비교)", () => {
    expect(answer("전세 계약 시")).not.toContain("보증금보다 우선합니다");
  });

  it("매월 현금으로 주는 식대·교통비는 최저임금에 들어간다 (2024년부터 전액 산입)", () => {
    expect(answer("최저임금으로 일하면")).not.toContain("산입에 제한");
  });

  it("퇴직금을 연금으로 받으면 30~50% 감면 (소득세법 제129조 제1항 제5호의3)", () => {
    expect(answer("퇴사하면서 받은 퇴직금")).toContain("30~50%를 감면");
  });

  it("근로장려금 반기 신청은 3월과 9월, 지난 해분 소급 신청은 없다", () => {
    const text = answer("근로장려금이 뭔가요");
    expect(text).toContain("3·9월(반기)");
    expect(text).toContain("기한 후 신청");
    expect(text).not.toContain("소급");
  });

  it("다른 세대 보증금 합계는 다가구주택에서 확인한다 (다세대주택은 집마다 등기가 따로다)", () => {
    expect(answer("전세 계약 시")).toContain("다가구주택은 동일 건물 내");
  });

  it("새해에 틀려지는 문장을 쓰지 않는다", () => {
    expect(answer("주휴수당이란")).not.toMatch(/10,320원 미만/);
    expect(answer("신용카드 많이")).not.toContain("대중교통"); // 2027년 사용분부터 대중교통 별도 공제 폐지
    for (const item of qnaData) {
      expect(JSON.stringify(item.answer), item.question).not.toMatch(/올해|내년|작년/);
    }
  });
});
