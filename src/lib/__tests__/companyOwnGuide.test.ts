import { describe, expect, it } from "vitest";
import { allCompanies } from "@/data/companies";
import { companyOwnGuide, OWN_GUIDE_COMPANY_IDS } from "@/lib/companyOwnGuide";
import { guideCards } from "@/lib/guidesMeta.generated";

const koSlugs = new Set(guideCards.filter((g) => g.lang === "ko").map((g) => g.slug));
/** 한글 1, 영문·숫자·공백·기호 0.6 — 종전 문구 "연봉 협상 전에 준비할 것" 과 견주는 어림 폭 */
const width = (t: string) => [...t].reduce((n, ch) => n + (/[가-힣]/.test(ch) ? 1 : 0.6), 0);

describe("회사 쪽 '다음에 확인할 것' — 그 회사를 다룬 글 링크", () => {
  it("표에 적은 회사가 모두 회사 DB 에 있다", () => {
    const ids = new Set(allCompanies.map((c) => c.id));
    expect(OWN_GUIDE_COMPANY_IDS.filter((id) => !ids.has(id))).toEqual([]);
  });

  it("모든 회사의 링크가 실제로 있는 한국어 글로 간다", () => {
    const missing = allCompanies.map((c) => companyOwnGuide(c).slug).filter((slug) => !koSlugs.has(slug));
    expect([...new Set(missing)]).toEqual([]);
  });

  it("라벨이 종전 문구보다 길지 않다 (바로 아래 광고가 내려가지 않게)", () => {
    const limit = width("연봉 협상 전에 준비할 것");
    for (const c of allCompanies) {
      const { label } = companyOwnGuide(c);
      expect(width(label), `${c.id}: ${label}`).toBeLessThanOrEqual(limit);
    }
  });

  it("회사 이름이 붙은 글은 그 회사 쪽에서 이어진다", () => {
    const by = (id: string) => companyOwnGuide(allCompanies.find((c) => c.id === id)!).slug;
    expect(by("hl-mando")).toBe("hl-mando-salary-2026");
    expect(by("lgensol")).toBe("lgensol-wage-negotiation-2026");
    expect(by("sk-cc")).toBe("sk-ax-salary-2026");
    expect(by("severance-hospital")).toBe("nurse-salary");
    expect(by("kepco")).toBe("public-company-salary-ranking-2026");
    expect(by("etri")).toBe("public-company-salary-ranking-2026");
    // 2026-12-26: 협상 글이 '연봉 동결·삭감' 글로 바뀌어, 따로 고른 글이 없는 회사는 이직 통계 글로 잇는다
    expect(by("hmm")).toBe("job-change-salary-jump-2026");
  });
});
