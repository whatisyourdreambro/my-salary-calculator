import { describe, expect, it } from "vitest";
import { hotNewsMay2026 } from "@/lib/guides/hot-news-2026-may";

// 2026-12-25 사실 정정(guides-07). 2026년 12월에 공포된 세법과 어긋나거나 근거가 없던 문장이 되돌아오지 않게 막는다.
const guide = (slug: string) => {
  const g = hotNewsMay2026.find((x) => x.slug === slug);
  if (!g) throw new Error(`가이드 없음: ${slug}`);
  return g;
};
const bySlugPart = (part: string) => {
  const hits = hotNewsMay2026.filter((x) => x.slug.includes(part));
  expect(hits, part).toHaveLength(1);
  return hits[0];
};

describe("2026년 5월 가이드 묶음 — 12월 세법·사실 정정", () => {
  it("가상자산 과세는 2029년 시행으로 적고 옛 2027년 시행 안내가 없다", () => {
    const g = bySlugPart("crypto");
    expect(g.title).toContain("2029년");
    expect(g.content).toContain("2029년 1월 1일 양도분부터");
    expect(g.content).toContain("2028년 12월 31일 시가");
    expect(g.content).not.toContain("현행 법률은 2027년 1월 시행");
    expect(g.content).not.toContain("다음 해로 넘어가지 않음");
  });

  it("다주택 중과 예시 세액은 세율표로 다시 계산한 값이다", () => {
    const g = bySlugPart("multi-home");
    const base = (n: number) => Math.round(n * 0.4 - 25_940_000);
    const before = base(500_000_000 * 0.9 - 2_500_000);
    const heavyBase = 500_000_000 - 2_500_000;
    const after = Math.round(heavyBase * 0.6 - 25_940_000);
    expect(Math.round(before / 1e7) / 10).toBe(1.5);
    expect(Math.round(after / 1e7) / 10).toBe(2.7);
    expect(g.content).toContain("약 1.5억 (기본세율 40%)");
    expect(g.content).toContain("약 2.7억 (40% + 20%p = 60%)");
    expect(g.content).not.toContain("국회 통과 전");
    expect(g.description).not.toContain("국회 통과 전");
  });

  it("청년 상품 소득공제 환급은 소득 요건에 맞는 15% 세율로 계산한다", () => {
    const dream = bySlugPart("youth-housing-dream");
    expect(dream.content).toContain(`약 ${(120 * 0.15 * 5).toFixed(0)}만원`);
    expect(dream.content).toContain("총 혜택: 약 440만원");
    expect(dream.title).toContain("440만원");
    const invest = bySlugPart("youth-investment");
    expect(invest.content).toContain(`연 약 ${600 * 0.4 * 0.15}만원`);
    for (const g of [dream, invest]) expect(g.content).not.toContain("24%");
  });

  it("6+6 육아휴직은 상한 합계(1인 2,000만원)와 맞고 나이 요건을 18세로 적지 않는다", () => {
    const g = bySlugPart("6plus6");
    expect([250, 250, 300, 350, 400, 450].reduce((a, b) => a + b, 0)).toBe(2000);
    expect(g.content).toContain("부모 합산 최대 4,000만원");
    expect(g.description).toContain("1인 최대 2,000만원, 부모 합산 최대 4,000만원");
    expect(g.content).not.toContain("만 18세");
    expect(g.content).toContain("생후 18개월");
  });

  it("쿠팡 일용직에 종합소득세 신고 의무가 있다고 적지 않는다", () => {
    const g = bySlugPart("coupang");
    expect(g.content).not.toContain("3.3% 원천징수");
    expect(g.content).toContain("종합소득세 신고 없음");
  });

  it("신용점수 글에 근거 없는 점수 숫자가 없다", () => {
    const g = bySlugPart("credit-score");
    expect(g.content).not.toMatch(/[+-]\d+(~\d+)?점/);
  });

  it("ISA 서민형 종합소득 기준은 3,800만원이다", () => {
    const g = hotNewsMay2026.find((x) => x.slug.startsWith("isa"));
    expect(g?.content).toContain("종합소득 3,800만원");
  });

  it("1주택 종부세 공제는 연도를 밝혀 적는다", () => {
    const g = guide("one-home-prop-tax-12eok-2026");
    expect(g.content).toContain("2026년분까지");
    expect(g.content).toContain("거주하면 14억원");
  });
});
