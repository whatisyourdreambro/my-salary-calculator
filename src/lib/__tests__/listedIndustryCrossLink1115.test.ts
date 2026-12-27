// 공시 업종 순위 → 업계 추정 연봉 교차 링크 (2026-11-15 SEASONC, app-data-pages ideas[3] 역방향) — 그 쪽의 마지막 광고 아래 묶음 끝.
// 2026-12-27: layout 의 클라이언트 컴포넌트였던 것을 서버가 그 쪽에만 그리게 했다(짝 표가 모든 회사·비교·순위 쪽의 스크립트에 실렸다).
import { readFileSync } from "node:fs";
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/components/AppLink", () => ({
  default: ({ children, ...props }: { children: ReactNode }) => createElement("a", props, children),
}));

import IndustryBelow from "@/app/salary-db/@below/listed/industry/[industryId]/page";
import ListedIndustryCrossLink from "@/components/ListedIndustryCrossLink";
import { INDUSTRY_LISTED_PAIRS } from "@/lib/industryCrossLinks";

const code = (file: string) =>
  readFileSync(file, "utf8").replace(/\r\n/g, "\n").replace(/\{\/\*[\s\S]*?\*\/\}/g, "").replace(/^\s*\/\/.*$/gm, "");
const below = async (industryId: string) =>
  renderToStaticMarkup(createElement("div", null, await IndustryBelow({ params: Promise.resolve({ industryId }) })));

describe("공시 업종 쪽 교차 링크는 마지막 광고 아래 묶음의 끝", () => {
  it("업종 순위 쪽의 {below} 자리에만 있고, layout 과 page.tsx 에는 없다(PageFooterAds 위가 된다)", () => {
    const layout = code("src/app/salary-db/layout.tsx");
    expect(layout.indexOf("{below}")).toBeGreaterThan(layout.indexOf("<PageFooterAds"));
    for (const file of ["src/app/salary-db/layout.tsx", "src/app/salary-db/listed/industry/[industryId]/page.tsx"]) expect(code(file), file).not.toContain("ListedIndustryCrossLink");
    // 스크립트로 내려보내지 않는다
    expect(readFileSync("src/components/ListedIndustryCrossLink.tsx", "utf8")).not.toMatch(/"use client"|usePathname/);
  });

  it("짝이 있는 업종은 묶음의 맨 끝에 링크가 하나 있고, 짝이 없는 업종에는 없다", async () => {
    const html = await below("semiconductor");
    expect(html).toContain('href="/industry/semiconductor"');
    expect(html).toContain("반도체·전자 업계 연봉 →");
    expect(html.match(/listed-industry-cross-title"/g)).toHaveLength(2); // aria-labelledby 와 id
    expect(html.indexOf("listed-industry-cross-title")).toBeGreaterThan(html.indexOf('id="industry-faq"'));
    expect(html).toMatch(/업계 연봉 →<\/a><\/section><\/div><\/div>$/);
    expect(await below("consumer-goods")).not.toContain("listed-industry-cross-title");
    for (const { listed, industry } of INDUSTRY_LISTED_PAIRS) {
      expect(renderToStaticMarkup(createElement(ListedIndustryCrossLink, { industryId: listed })), listed).toContain(`href="/industry/${industry}"`);
    }
    expect(renderToStaticMarkup(createElement(ListedIndustryCrossLink, { industryId: "consumer-goods" }))).toBe("");
  });
});
