// 비교 쪽 주소 고정 — 연봉 숫자를 고쳐도 공개된 주소가 바뀌거나 사라지지 않는다(2026-12-25).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { COMPARE_PAIR_SLUGS } from "@/data/comparePairSlugs";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { getComparePairBySlug, getComparePairs } from "@/lib/salary-data/companyComparePairs";

describe("비교 쪽 주소 목록", () => {
  it("URL 원장에 적힌 비교 주소가 모두 열린다", () => {
    const ledger = JSON.parse(readFileSync("scripts/url-ledger.snapshot.json", "utf8")) as { compare: string[] };
    expect(ledger.compare.length).toBeGreaterThan(400);
    for (const path of ledger.compare) expect(getComparePairBySlug(path.split("/compare/")[1]), path).toBeDefined();
  });

  it("짝은 겹치지 않고, 두 회사는 서로 다르다. 업종 짝은 같은 업종의 회사다", () => {
    expect(getComparePairs()).toHaveLength(COMPARE_PAIR_SLUGS.length);
    const keys = getComparePairs().map(({ aId, bId }) => [aId, bId].sort().join("|"));
    expect(new Set(keys).size).toBe(keys.length);
    for (const { slug, aId, bId, demand } of getComparePairs()) {
      expect(slug).toBe(`${aId}-vs-${bId}`);
      expect(aId, slug).not.toBe(bId);
      if (!demand) expect(companyRepository.getById(aId)!.industryId, slug).toBe(companyRepository.getById(bId)!.industryId);
    }
  });
});
