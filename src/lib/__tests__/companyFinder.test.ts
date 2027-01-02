// 회사 찾기(/salary-db, 2026-12-27) — 친 글자와 맞는 곳을 짚고, 바로 아래에 가장 가까운 다섯 곳을 띄운다.
import { readFileSync } from "node:fs";
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { siteCss } from "./siteCss";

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
    // 스크립트가 오기 전에 Enter 를 눌러도 같은 말로 이어진다(?q=)
    expect(html).toMatch(/<form role="search"[^>]* action="\/salary-db"[^>]*><input [^>]*name="q"/);
    expect(readFileSync("src/app/salary-db/SalaryDbClient.tsx", "utf8")).toContain('new URLSearchParams(window.location.search).get("q")');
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
    // 휴대폰에서 카드 사이가 12px 로 좁아져도 중간 광고의 앞뒤는 종전 32px(24 + 8) 그대로다(12 + 20). 광고를 감싼 줄은 건드리지 않고 스타일시트에서 준다
    expect(source).toContain('className="ms-co-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6"');
    expect(source.match(/<div className="md:col-span-2 lg:col-span-3 my-2">\s*<(?:CalcResultAd|Display2Ad) \/>/g)).toHaveLength(2);
    expect(siteCss).toContain("  .ms-co-grid > .my-2 { margin-block: 1.25rem; }");
  });

  it("화면에서 먼 카드는 브라우저가 그리지 않고 미룬다 — 두 중간 광고 뒤의 19번째 카드부터, 짐작하는 높이는 실제보다 크지 않게", () => {
    const html = renderToStaticMarkup(createElement(SalaryDBPage));
    const list = html.slice(html.indexOf('<div class="ms-co-grid '));
    // 묶음의 첫 아이는 그림 모음(svg) 하나, 그다음 카드 여섯, 광고, 카드 열둘, 광고 → 22번째 아이가 19번째 카드다
    expect(list).toMatch(/^<div class="[^"]*"><svg\b/);
    const order = [...list.matchAll(/class="(?:group ms-co-card |md:col-span-2 lg:col-span-3 my-2")/g)].map((m) => (m[0].includes("ms-co-card") ? "카드" : "광고"));
    expect(order.slice(0, 20)).toEqual([...Array(6).fill("카드"), "광고", ...Array(12).fill("카드"), "광고"]);
    expect(order.slice(20)).not.toContain("광고");
    const css = siteCss;
    const rules = css.match(/^@(?:media|supports)[^\n]*\.ms-co-grid > [^\n]*$/gm)!;
    expect(rules).toHaveLength(3);
    for (const rule of rules) expect(rule).toContain(":nth-child(n+22)");
    // 2026-12-27 실측 최소 높이: 640px 미만 173px, 그 위 319px
    expect(css.match(/contain-intrinsic-height: auto (\d+)px/g)).toEqual(["contain-intrinsic-height: auto 319px", "contain-intrinsic-height: auto 319px", "contain-intrinsic-height: auto 173px"]);
    // 마우스로 올리면 카드가 상자 밖으로 4px 뜨고 그림자가 진다 — 잘리지 않게 넓힐 수 있는 브라우저에서만
    expect(rules[1]).toMatch(/^@supports \(overflow-clip-margin: 48px\).*overflow-clip-margin: 48px/);
  });

  it("회사 카드의 다섯 조각은 늘 같은 차례다 — 휴대폰 배치(.ms-co-card)가 차례로 자리를 정한다", () => {
    const html = renderToStaticMarkup(createElement(SalaryDBPage));
    const cards = html.split('<div class="group ms-co-card ').slice(1);
    expect(cards.length).toBe(props.companies.length);
    for (const [i, card] of cards.entries()) {
      // 그림과 배지 | 이름 | 업종 | 세 줄의 값 | 막대와 '상세 리포트'
      expect(card, props.companies[i].nameKo).toMatch(
        /^[^>]*><div class="flex justify-between[^"]*"><span data-art="[a-z]+" aria-hidden="true" [^>]*><picture><source [^>]*\/><img [^>]*\/><\/picture><\/span><span [^>]*>[^<]+<\/span><\/div><h3 [^>]*>[^<]+<\/h3><p [^>]*>[^<]+<\/p><div class="grid gap-2\.5">(?:<div [^>]*><span [^>]*>.*?<\/span><span [^>]*>[^<]+<\/span><\/div>){3}<\/div><div class="relative mt-5[^"]*"><i class="ms-range"/,
      );
    }
    const css = siteCss;
    for (const part of [":first-child { display: contents; }", "h3 { grid-area: 1 / 2;", "p { grid-area: 2 / 2 /", ":nth-child(4) { grid-column: 1 / -1;", ":last-child { grid-column: 1 / -1;"])
      expect(css).toContain(`.ms-co-card > ${part}`);
  });
});
