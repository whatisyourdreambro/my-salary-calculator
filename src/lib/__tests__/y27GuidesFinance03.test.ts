// 2026-12-25 가이드 03 묶음(금융·부동산·직장·회사 연봉 24편) 사실 정정 고정
import { describe, expect, it } from "vitest";
import { koGuides } from "@/lib/guidesContent";
import { dartInjection } from "@/data/dart/dartInjection";

const body = (slug: string) => {
  const guide = koGuides.find((g) => g.slug === slug);
  if (!guide) throw new Error(`가이드 없음: ${slug}`);
  return `${guide.title}\n${guide.description}\n${guide.content}`;
};

describe("y27 가이드 03 — 금리·대출", () => {
  it("기준금리는 2026-11-26 연 3.25%, 세 차례 인상", () => {
    for (const slug of ["mortgage-refinance-guide-2026", "minus-loan-vs-credit-loan-2026"]) {
      expect(body(slug)).toContain("7월·8월·11월 세 차례");
      expect(body(slug)).toContain("연 3.25%");
      expect(body(slug)).not.toContain("3.00%");
    }
  });

  it("지방 스트레스 DSR 유예는 2027년 6월 말까지(금융위 2026-12-10)", () => {
    const text = body("mortgage-refinance-guide-2026");
    expect(text).toContain("2027년 6월 말까지 2단계 수준(실질 가산 0.75%p)");
    expect(text).toContain("지방 비규제지역 주담대는");
    expect(text).not.toContain("2026년 말까지 2단계");
  });

  it("정책대출 한도·주택가격과 LTV가 옛 값으로 돌아가지 않는다", () => {
    const text = body("first-home-2026-strategy");
    expect(text).toContain("주택가격 × 40~70%");
    expect(text).not.toMatch(/9억 이하|3\.6~5억|2\.5~4억/);
    expect(body("loan-types-comparison-2026")).not.toMatch(/연봉의 1~2배|월급의 5~10배|중기청/);
  });
});

describe("y27 가이드 03 — 절세", () => {
  it("연금계좌 공제는 확정 법만 말한다", () => {
    const text = body("irp-pension-year-end-2026");
    expect(text).toContain("2027년 납입분부터 청년의 퇴직연금 납입액 공제율이 15%");
    expect(text).toContain("20년 초과분은 50%");
    expect(text).not.toMatch(/9,200만|세제개편안|내년 한도/);
    expect(body("isa-vs-pension-savings")).not.toMatch(/200만원\+|100~200만원 절세/);
  });

  it("월세 세액공제 한도는 2027년 1,400만원", () => {
    const text = body("jeonse-vs-monthly-rent-2026");
    expect(text).toContain("한도 1,000만, 2027년 1,400만");
    expect(text).not.toContain("신용카드 공제 한도에 포함");
  });

  it("신용 조회·자동이체 가점 같은 틀린 안내가 없다", () => {
    expect(body("credit-score-up-2026")).not.toMatch(/자동이체|조회 이력|가점 신청|신용 등급/);
    expect(body("side-income-tax-pipeline")).not.toContain("분기별");
  });

  it("전세 보증금 안내 — 등기소는 대법원, 임대차 신고는 2021년부터", () => {
    const text = body("rent-deposit-protection");
    expect(text).toContain("대법원 인터넷등기소");
    expect(text).toContain("2021년부터 의무");
    expect(text).not.toMatch(/보증금 1억까지|2024년부터 의무/);
  });
});

describe("y27 가이드 03 — 회사 연봉", () => {
  it("HL만도·삼성메디슨 평균 급여는 주입된 2025년 공시와 같다", () => {
    for (const [id, slug] of [
      ["hl-mando", "hl-mando-salary-2026"],
      ["samsung-medison", "samsung-medison-salary-2026"],
    ] as const) {
      const entry = dartInjection[id];
      expect(entry.y).toBe("2025");
      expect(body(slug)).toContain(`1억${(entry.a - 10_000).toLocaleString("ko-KR")}만원`);
    }
    expect(body("hl-mando-salary-2026")).toContain("근속 18.4년");
    expect(body("hl-mando-salary-2026")).not.toMatch(/18\.1년|부품 1위/);
  });

  // 2026-12-26 그 글은 생산직·사무직 연봉 통계로 새로 썼다(y27PayStatPages.test.ts)
  it("출처 없는 직군별 추정 순위표로 돌아가지 않는다", () => {
    expect(body("industry-best-jobs-2026")).not.toMatch(/의료직|1\.5~3억|TOP 10/);
  });
});
