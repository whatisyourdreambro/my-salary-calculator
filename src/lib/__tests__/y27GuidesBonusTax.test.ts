// 성과급 세금 가이드(hot-bonus-tax-complete) 2026-12-25 정정 회귀 가드.
import { describe, expect, it } from "vitest";
import { TAI_LATEST } from "@/app/calc/samsung-bonus/taiData";
import { hotBonusTaxComplete } from "@/lib/guides/hot-bonus-tax-complete";

const guide = (slug: string) => {
  const g = hotBonusTaxComplete.find((x) => x.slug === slug);
  if (!g) throw new Error(`missing guide ${slug}`);
  return g;
};

describe("건강보험 정산보험료 분할 납부 기준", () => {
  // 2026-10-01 부터 '그달 보험료 이상'이 '최저 보험료(2026년 근로자 몫 10,080원) 이상'으로 완화됐다.
  it("옛 기준이 이 파일의 어느 글에도 없다", () => {
    for (const g of hotBonusTaxComplete) expect(g.content, g.slug).not.toContain("그달 보험료 이상");
  });

  it.each(["samsung-opi-tai-complete-2026", "bonus-1eok-net-payment-2026", "bonus-health-4-percent-2026"])("%s 는 최저 보험료 기준으로 안내한다", (slug) => {
    expect(guide(slug).content).toContain("최저 보험료 이상이면");
  });

  it("건강보험 글은 금액까지 적는다", () => {
    expect(guide("bonus-health-4-percent-2026").content).toContain("1만 80원(2026년) 이상이면");
  });
});

describe("삼성전자 TAI 는 계산기의 최신 반기를 따른다", () => {
  const g = guide("samsung-opi-tai-complete-2026");

  it("소제목·발표일·지급률 범위가 TAI_LATEST 와 같다", () => {
    const rates = TAI_LATEST.rates.map((r) => r.rate);
    expect(g.content).toContain(`<h2>${TAI_LATEST.periodLabel} TAI 사업부별 지급률</h2>`);
    expect(g.content).toContain(`<p>${TAI_LATEST.announcedDate} 언론 보도`);
    // 표 칸은 좁아 최고값만 적는다(범위를 적으면 324px 등에서 아래 광고가 내려간다). 최저값은 바로 아래 사업부별 표에 있다
    expect(g.content).toContain(`${TAI_LATEST.shortLabel} 최대 ${Math.max(...rates)}%`);
    expect(g.content).toContain(`${Math.min(...rates)}%`);
  });

  it("하반기 지급률이 아직 없다는 옛 문장이 없다", () => {
    for (const bad of ["발표되지 않았습니다", "나오지 않았으므로", "2026년 9월 26일"]) expect(g.content, bad).not.toContain(bad);
    expect(`${g.description}${g.metaDescription}`).not.toContain("2026년 상반기 TAI");
  });
});

describe("회사 소식과 작은 정정", () => {
  it("SK하이닉스 2025년 실적분 이연 20%는 받은 것으로 적는다", () => {
    const c = guide("sk-hynix-ps-history-2026-prospect").content;
    expect(c).toContain("2026년 안에 앞당겨 받았습니다");
    for (const bad of ["앞당겨 지급됩니다", "앞당겨 받습니다"]) expect(c, bad).not.toContain(bad);
  });

  it("포스코는 2026년 임금협상 타결 내용을 적는다", () => {
    const c = guide("lg-hyundai-posco-bonus-2026").content;
    expect(c).toContain("일시금 620만원 + 특별조정분 60만원");
    expect(c).toContain("11월 28일 타결");
  });

  it("서로 어긋나거나 틀린 설명이 없다", () => {
    expect(guide("retention-bonus-3year-split-2026").content).not.toContain("3~5년 후 일시 지급");
    expect(guide("december-vs-january-bonus-2026").content).not.toContain("연간 합산이므로");
    const gift = guide("gift-children-with-bonus-2026");
    expect(gift.content).not.toContain("본인 절세");
    expect(gift.description).not.toContain("본인 성과급 절세");
  });
});

describe("4대보험 상한 글의 2027년 국민연금 요율", () => {
  it("2026년 요율 옆에 2027년 10%를 함께 적는다", () => {
    const g = guide("four-insurance-ceiling-summary-2026");
    expect(g.content).toContain("2027년 10%, 2033년 13%로 매년 0.5%p씩");
    expect(g.metaDescription).toContain("2027년 국민연금 요율은 10%");
  });
});
