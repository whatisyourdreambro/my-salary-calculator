// 회사 찾기(/salary-db, 2026-12-27) — 친 글자와 맞는 곳을 짚고, 바로 아래에 가장 가까운 다섯 곳을 띄운다.
import { readFileSync } from "node:fs";
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/components/AppLink", () => ({
  default: ({ children, ...props }: { children: ReactNode }) => createElement("a", props, children),
}));
import SalaryDbClient, { suggestCompanies, type CompanyIndexItem, type ListedIndexItem } from "@/app/salary-db/SalaryDbClient";
import CompanySearch from "@/app/salary-db/CompanySearch";
import SalaryDBPage from "@/app/salary-db/page";
import { matchParts } from "@/lib/matchParts";
import { listedCohort } from "@/lib/salary-data/dartLite";

describe("matchParts", () => {
  it("띄어쓰기와 대소문자를 가리지 않고 맞는 곳을 짚는다", () => {
    expect(matchParts("SK하이닉스", "sk 하이")).toEqual(["", "SK하이", "닉스"]);
    expect(matchParts("LS ELECTRIC", "selec")).toEqual(["L", "S ELEC", "TRIC"]);
    expect(matchParts("한화오션", "오션")).toEqual(["한화", "오션", ""]);
    expect(matchParts("한화오션", "대우조선")).toBeNull();
    expect(matchParts("한화오션", "  ")).toBeNull();
  });

  it("세 조각을 이으면 언제나 원래 글이다", () => {
    for (const name of ["마이크로소프트 (Microsoft)", "삼성E&A (삼성엔지니어링)", "KT&G", "CJ 제일제당"]) {
      for (let i = 0; i < name.length; i++) {
        const parts = matchParts(name, name.slice(i, i + 3));
        if (parts) expect(parts.join("")).toBe(name);
      }
    }
  });
});

const props = (SalaryDBPage() as { props: { children: { props: Record<string, unknown> }[] } }).props.children[1].props as {
  companies: CompanyIndexItem[];
  industryKo: Record<string, string>;
  listed: readonly ListedIndexItem[];
};
const find = (word: string) => {
  const compact = word.toLowerCase().replace(/\s+/g, "");
  const found = props.companies.filter((c) =>
    [c.nameKo, c.nameEn, props.industryKo[c.industry], ...(c.aliases ?? [])].some((text) => text.toLowerCase().replace(/\s+/g, "").includes(compact)),
  );
  return suggestCompanies(found, props.listed, props.industryKo, word);
};

describe("찾기 칸 아래의 다섯 곳", () => {
  it("다른 이름이 친 말과 똑같은 회사가 먼저다 — '현대차'는 현대차증권보다 현대자동차", () => {
    expect(find("현대차").map((hit) => hit.name).slice(0, 2)).toEqual(["현대자동차", "현대차증권"]);
    expect(find("현대")[0].name.startsWith("현대")).toBe(true);
  });

  it("다섯 곳까지만 보인다 — 목록이 길어져 아래 광고에 닿지 않게", () => {
    for (const word of ["현대", "삼성", "은행", "a", "ㄱ", "LG"]) expect(find(word).length).toBeLessThanOrEqual(5);
    expect(find("")).toEqual([]);
  });

  it("상세 쪽이 없는 상장사는 공시 평균연봉 쪽으로 잇는다", () => {
    const own = new Set(props.companies.map((c) => c.nameKo));
    expect(props.listed.length).toBeGreaterThan(150);
    for (const [name, code] of props.listed) {
      expect(own.has(name), name).toBe(false);
      expect(listedCohort.some((c) => c.stockCode === code), name).toBe(true);
    }
    expect(find("교보증권")).toEqual([expect.objectContaining({ href: "/salary-db/listed/030610", name: "교보증권", sub: "공시 평균연봉" })]);
  });

  it("금액은 카드와 같은 기준 — 공공기관은 알리오 초임, 그 밖은 신입 총액", () => {
    expect(find("한국전력공사")[0].pay).toMatch(/^초임 [\d,]+만원$/);
    expect(find("한화오션")[0]).toMatchObject({ href: "/salary-db/hanwha-ocean", pay: "신입 5,500만원" });
  });
});

describe("찾기 칸", () => {
  it("이름표가 있고, 치기 전에는 지우기 단추도 목록도 없다", () => {
    const html = renderToStaticMarkup(createElement(CompanySearch, { value: "", onChange: () => {}, hits: [], total: 430 }));
    expect(html).toContain('aria-label="기업명·산업군 검색"');
    expect(html).toContain('role="status"');
    expect(html).not.toContain("<button");
    expect(html).not.toContain("company-suggest\" class");
  });

  it("목록 쪽: 관련 계산기는 서버가 그려 넘기고(자료를 스크립트에 싣지 않는다), 카드 묶음과 광고 자리는 그대로다", () => {
    const source = readFileSync("src/app/salary-db/SalaryDbClient.tsx", "utf8");
    expect(source).not.toMatch(/from "@\/(?:components\/RelatedCalculators|lib\/relatedCalculators)"/);
    expect(source.match(/<(?:HomeTopAd|CalcResultAd|Display2Ad|InArticleAd) \/>/g)).toEqual(["<HomeTopAd />", "<CalcResultAd />", "<Display2Ad />", "<InArticleAd />"]);
    expect(source).toContain("idx === 5 && filteredCompanies.length > 6");
    expect(source).toContain("idx === 17 && filteredCompanies.length > 18");
    expect(typeof SalaryDbClient).toBe("function");
  });
});
