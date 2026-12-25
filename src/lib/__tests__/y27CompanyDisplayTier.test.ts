// 회사 분류 라벨 보정 — 광고 위 문구라 원래 라벨보다 길어지지 않는다 (COMPANY-15, 2026-12-25)
import { describe, expect, it } from "vitest";
import {
  companyDisplayTier,
  displayTierBadge,
  displayTierNarrative,
} from "@/lib/companyDisplayTier";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";

const companies = companyRepository.getAll();
const byId = (id: string) => companies.find((company) => company.id === id)!;

const ORIGINAL: Record<string, { badge: string; narrative: string }> = {
  startup: { badge: "스타트업", narrative: "성장 단계 스타트업" },
  unicorn: { badge: "유니콘", narrative: "유니콘 IT/스타트업" },
  conglomerate: { badge: "대기업", narrative: "대기업 계열" },
  public: { badge: "공기업", narrative: "공기업/공공기관" },
  foreign: { badge: "외국계", narrative: "외국계" },
};
/** 4대 회계법인 — 국내 회계사가 출자한 법인이라 외국계가 아니다. '빅4'는 한 글자와 숫자라 '외국계'보다 좁다 */
const BIG4 = ["deloitte-anjin", "ey-hanyoung", "kpmg-korea", "pwc-korea"];
/** 한글 음절은 폭이 모두 같다 — 한글을 '가'로 바꿔 글자 배열이 같은지 본다 */
const shape = (text: string) => text.replace(/[가-힣]/g, "가");

describe("companyDisplayTier", () => {
  const corrected = companies.filter((company) => companyDisplayTier(company));

  it("배지·본문 문구는 원래 문구와 폭이 같다", () => {
    expect(corrected.length).toBeGreaterThan(60);
    for (const company of corrected) {
      if (BIG4.includes(company.id)) continue;
      // 준정부기관·기타공공기관의 배지 '공공기관'만 한 음절 길다 — 휴대폰에서는 배지가 줄 밖에 떠 있고 넓은 화면에는 자리가 남는다(실측, 2026-12-25)
      if (companyDisplayTier(company) === "publicBody") {
        expect([displayTierBadge(company), displayTierNarrative(company)], company.id).toEqual(["공공기관", ORIGINAL.public.narrative]);
        continue;
      }
      const original = ORIGINAL[company.tier];
      expect(shape(displayTierBadge(company)!), company.id).toBe(shape(original.badge));
      expect(shape(displayTierNarrative(company)!), company.id).toBe(shape(original.narrative));
    }
  });

  it("스타트업이 아닌 곳은 바뀌고 실제 스타트업 6곳은 그대로다", () => {
    expect(displayTierBadge(byId("daishin-securities"))).toBe("금융기관");
    expect(displayTierBadge(byId("severance-hospital"))).toBe("의료기관");
    expect(displayTierBadge(byId("sbs"))).toBe("상장기업");
    expect(displayTierBadge(byId("naver"))).toBe("상장사");
    expect(displayTierBadge(byId("kepco"))).toBe("공기업");
    expect(displayTierBadge(byId("mbc"))).toBe("방송사");
    expect(displayTierBadge(byId("nps"))).toBe("공공기관");
    expect(displayTierBadge(byId("korail"))).toBeNull(); // 준시장형 공기업 — 원래 배지 '공기업'
    const stillStartup = companies.filter((c) => c.tier === "startup" && !companyDisplayTier(c)).map((c) => c.id).sort();
    expect(stillStartup).toEqual(["bespin-global", "class101", "fastcampus", "megazone-cloud", "moloco", "myrealtrip"]);
  });

  it("외국계로 넣은 회사 가운데 4대 회계법인만 '빅4'로 보인다", () => {
    const big4 = corrected.filter((c) => companyDisplayTier(c) === "big4");
    expect(big4.map((c) => c.id).sort()).toEqual(BIG4);
    for (const c of big4) {
      expect(c.tier, c.id).toBe("foreign");
      expect([displayTierBadge(c), displayTierNarrative(c)], c.id).toEqual(["빅4", "빅4"]);
    }
    expect(companyDisplayTier(byId("mckinsey-korea"))).toBeNull();
  });

  it("원래 tier 가 다르면 보정하지 않는다", () => {
    expect(companyDisplayTier({ id: "naver", tier: "startup" })).toBeNull();
    expect(companyDisplayTier({ id: "samsung-electronics", tier: "conglomerate" })).toBeNull();
  });
});
