// 2026-12-25 전수 읽기에서 바로잡은 세금 안내 문구가 되돌아가지 않게 고정한다.
import { describe, expect, it } from "vitest";
import { koGuides } from "@/lib/guidesContent";
import { calculateSeveranceTax } from "@/lib/severanceCalculator";

const text = (slug: string) => {
  const g = koGuides.find((x) => x.slug === slug);
  if (!g) throw new Error(`guide not found: ${slug}`);
  return `${g.title}\n${g.description}\n${g.content}`;
};

describe("hot-news-2026-extended 사실관계", () => {
  it("외국인 단일세율은 2026년 19%, 2027년부터 21%(지방세 포함 20.9%·23.1%)", () => {
    const t = text("foreign-flat-tax-19-2026");
    expect((19 * 1.1).toFixed(1)).toBe("20.9");
    expect((21 * 1.1).toFixed(1)).toBe("23.1");
    for (const s of ["2027년부터 21%", "20.9%", "23.1%", "2029년 말까지 첫 근무 시작"]) expect(t).toContain(s);
    expect(t).not.toContain("약 2억+");
  });

  it("외화채권 환차익은 개인에게 비과세, 채권형 펀드 매매차익은 15.4%", () => {
    for (const slug of ["fx-gain-tax-2026", "bond-investment-tax-2026"]) {
      expect(text(slug)).toMatch(/외화채권 환차익<\/strong>: 비과세/);
      expect(text(slug)).not.toContain("일부 과세");
    }
    const f = text("bond-fund-distribution-tax-2026");
    expect(f).toContain("매매차익: 15.4%");
    expect(f).not.toContain("회피 가능");
    expect(text("fund-sell-timing-tax-2026")).not.toContain("회피 가능");
  });

  it("승계 입주권 차익 3억원(3년 보유)의 세금", () => {
    const tax = Math.round((300_000_000 - 2_500_000) * 0.38 - 19_940_000);
    expect(tax).toBe(93_110_000);
    const t = text("parcel-vs-occupancy-right-tax-2026");
    expect(t).toContain("9,311만원");
    expect(t).toContain("양도세·취득세 계산에 주택 수로 인정");
  });

  it("스톡옵션 1억 차익 비교는 같은 기준(지방세 포함)으로 계산한다", () => {
    const general = 100_000_000 * 0.38 * 1.1;
    const qualified = (100_000_000 - 2_500_000) * 0.22;
    expect(Math.round(general / 1e4)).toBe(4180);
    expect(Math.round(qualified / 1e4)).toBe(2145);
    const t = text("stock-option-exercise-timing-2026");
    for (const s of ["4,180만원", "2,145만원", "2,035만원"]) expect(t).toContain(s);
    expect(t).not.toContain("1,860만원");
  });

  it("부담부증여의 단순 증여 10억 세금은 2.25억", () => {
    expect((1_000_000_000 - 50_000_000) * 0.3 - 60_000_000).toBe(225_000_000);
    expect(text("burdened-gift-strategy-2026")).toContain("2.25억");
    expect(text("burdened-gift-strategy-2026")).not.toContain("2.4억");
  });

  it("퇴직금 1억 예시는 근속 5년 전제이고 연금 감면은 30~50%", () => {
    const r = calculateSeveranceTax(100_000_000, 5 * 365, 5);
    expect(Math.round((r.incomeTax + r.localTax) / 1e6)).toBe(10);
    const t = text("severance-lump-vs-irp-2026");
    expect(t).toContain("근속 5년");
    expect(t).toContain("30~50%");
  });

  it("2026년까지만 적용되는 공제에는 기한을 적는다", () => {
    expect(text("newlywed-child-birth-benefit-2026")).toContain("출산·입양 공제(2026년까지)");
    expect(text("newlywed-deduction-first-year-2026")).toContain("2026년 출산·입양분까지");
    expect(text("child-education-deduction-limit-2026")).toContain("2027년에 낸 영어학원비는 제외");
    expect(text("youth-k-pass-mass-transit-2026")).not.toContain("대중교통 40%");
  });

  it("고용촉진장려금은 회사가 받고, 주재원 자녀 학비는 비과세가 아니다", () => {
    expect(text("career-gap-rehire-benefit-2026")).toContain("고용촉진장려금은 회사가 받음");
    expect(text("child-tuition-tax-free-2026")).not.toContain("학비 비과세");
    expect(text("tax-free-meal-commute-2026")).not.toContain("1일 5만원");
  });

  it("임대소득 무신고는 7년까지 부과할 수 있다(국세기본법 제26조의2)", () => {
    const t = text("rental-report-obligation-2026");
    expect(t).toContain("7년까지 추징");
    expect(t).not.toContain("2~3배");
  });
});
