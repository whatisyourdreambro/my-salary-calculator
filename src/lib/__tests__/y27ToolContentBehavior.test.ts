// 2026-12-25 simple-07: /tools/* 설명 글이 실제 계산기 동작과 같은지 확인한다.
import { describe, expect, it } from "vitest";
import { getToolContent, toolContent } from "@/lib/toolContent";
import { sampleUniqueIntegers } from "@/lib/randomIntegers";
import { countWorkdays } from "@/lib/koreanHolidays";

const answer = (path: string, question: string) =>
  getToolContent(path)!.faqs.find((f) => f.question === question)!.answer;
const body = (path: string) =>
  getToolContent(path)!.sections.flatMap((s) => [...(s.paragraphs ?? []), ...(s.list?.items ?? [])]).join("\n");

describe("도구 설명 글 = 계산기 동작", () => {
  it("모든 경로에 섹션과 질문이 있고 질문이 겹치지 않는다 (질문이 React key 로 쓰인다)", () => {
    for (const [path, c] of Object.entries(toolContent)) {
      expect(c.sections.length, path).toBeGreaterThanOrEqual(2);
      expect(new Set(c.faqs.map((f) => f.question)).size, path).toBe(c.faqs.length);
    }
  });

  it("랜덤 숫자: 중복 제거 옵션은 없고 항상 서로 다른 숫자, 양 끝 값 포함", () => {
    expect(body("/tools/math/number-gen")).not.toContain("'중복 제거' 옵션");
    expect(sampleUniqueIntegers(1, 6, 6)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it("영업일: 시작일과 종료일을 둘 다 센다 (2026-03-03 화 ~ 03-06 금 = 4일)", () => {
    expect(countWorkdays(new Date(2026, 2, 3), new Date(2026, 2, 6)).workdays).toBe(4);
    expect(body("/tools/date/work-days")).toContain("시작일과 종료일은 둘 다 포함됩니다.");
  });

  it("더치페이 예시: 100,000원 ÷ 3명 → 10원 단위 올림 33,340원, 합계 100,020원", () => {
    const perPerson = Math.ceil(100_000 / 3 / 10) * 10;
    expect(perPerson).toBe(33_340);
    expect(perPerson * 3).toBe(100_020);
    expect(answer("/tools/life/dutch-pay", "금액이 인원수로 나누어떨어지지 않으면 어떻게 하나요?")).toContain("33,340원, 합계 100,020원");
  });

  it("할부: 카드(원금 균등·잔액 수수료)와 계산기(원리금균등)의 예시 금액", () => {
    const [p, r, n] = [2_000_000, 0.15 / 12, 12];
    const card = Array.from({ length: n }, (_, i) => p * (1 - i / n) * r).reduce((a, b) => a + b, 0);
    const level = (p * r * n) / (1 - (1 + r) ** -n) - p;
    expect(Math.round(card)).toBe(162_500);
    expect(Math.round(level / 100) * 100).toBe(166_200);
    const a = answer("/tools/finance/installment", "할부 수수료율과 연 이자율은 같은 건가요?");
    expect(a).toContain("약 162,500원");
    expect(a).toContain("약 166,200원");
  });

  it("프리랜서: 지급일 기준 3.3%(2026년)·2.2%(2027-01-01~)와 2026년 소득 정산", () => {
    const a = answer("/tools/finance/freelance-tax", "3.3%를 이미 뗐는데 또 신고해야 하나요?");
    expect(a).toContain("2026년 지급분 3.3%, 2027년 1월 1일 지급분부터 2.2%");
    expect(a).toContain("2026년 소득은 이미 뗀 3.3%로 정산");
  });
});
