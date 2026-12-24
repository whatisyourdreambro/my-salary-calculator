// 회사 분류 라벨 보정 — 광고 위 문구라 원래 라벨보다 길어지지 않는다 (COMPANY-15, 2026-12-25)
import { describe, expect, it } from "vitest";
import {
  companyDisplayTier,
  displayTierBadge,
  displayTierInsightsParts,
  displayTierNarrative,
} from "@/lib/companyDisplayTier";
import { insightsTierPhrase } from "@/lib/companyTierPhrase";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";

const companies = companyRepository.getAll();
const byId = (id: string) => companies.find((company) => company.id === id)!;

const ORIGINAL: Record<string, { badge: string; narrative: string }> = {
  startup: { badge: "스타트업", narrative: "성장 단계 스타트업" },
  unicorn: { badge: "유니콘", narrative: "유니콘 IT/스타트업" },
  conglomerate: { badge: "대기업", narrative: "대기업 계열" },
  public: { badge: "공기업", narrative: "공기업/공공기관" },
};
/** 한글 음절은 폭이 모두 같다 — 한글을 '가'로 바꿔 글자 배열이 같은지 본다 */
const shape = (text: string) => text.replace(/[가-힣]/g, "가");

describe("companyDisplayTier", () => {
  const corrected = companies.filter((company) => companyDisplayTier(company));

  it("배지·본문 문구는 원래 문구와 폭이 같고, 요약 문구는 더 길지 않다", () => {
    expect(corrected.length).toBeGreaterThan(60);
    for (const company of corrected) {
      const original = ORIGINAL[company.tier];
      expect(shape(displayTierBadge(company)!), company.id).toBe(shape(original.badge));
      expect(shape(displayTierNarrative(company)!), company.id).toBe(shape(original.narrative));
      expect(displayTierInsightsParts(company)!.join("").length, company.id).toBeLessThanOrEqual(
        insightsTierPhrase(company.tier).length,
      );
    }
  });

  it("스타트업이 아닌 곳은 바뀌고 실제 스타트업 6곳은 그대로다", () => {
    expect(displayTierBadge(byId("daishin-securities"))).toBe("금융기관");
    expect(displayTierBadge(byId("severance-hospital"))).toBe("의료기관");
    expect(displayTierBadge(byId("sbs"))).toBe("상장기업");
    expect(displayTierBadge(byId("naver"))).toBe("상장사");
    expect(displayTierBadge(byId("kepco"))).toBe("공기업");
    expect(displayTierBadge(byId("mbc"))).toBe("방송사");
    const stillStartup = companies.filter((c) => c.tier === "startup" && !companyDisplayTier(c)).map((c) => c.id).sort();
    expect(stillStartup).toEqual(["bespin-global", "class101", "fastcampus", "megazone-cloud", "moloco", "myrealtrip"]);
  });

  it("원래 tier 가 다르면 보정하지 않는다", () => {
    expect(companyDisplayTier({ id: "naver", tier: "startup" })).toBeNull();
    expect(companyDisplayTier({ id: "samsung-electronics", tier: "conglomerate" })).toBeNull();
  });
});
