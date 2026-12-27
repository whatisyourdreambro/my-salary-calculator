// 계산기별 글(마지막 광고 아래, 2026-12-26) — 자리, 청크, 표 모양, 링크, 빈칸을 고정한다.
// 글은 두 가지다: 숫자가 바뀌지 않는 글은 html 문자열을 내보내고, 봉급표처럼 자료가 바뀌면 숫자도 바뀌는 글은 렌더할 때
// 셈하는 컴포넌트다(html 을 내보내지 않는다). 검사는 둘 다 화면에 나가는 HTML 로 한다.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { createElement, type AnchorHTMLAttributes, type ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/components/AppLink", () => ({ default: (props: AnchorHTMLAttributes<HTMLAnchorElement>) => createElement("a", props) }));

import { CALC_ARTICLES } from "@/components/CalcArticle";
import { CALC_NEWS_NOTES } from "@/components/calc-after/all";
import { fitPhoneTables } from "@/lib/phoneTables";
import { getCalculatorBySlug } from "@/lib/simpleCalculators";

const DIR = "src/components/calc-articles";
const slugs = readdirSync(DIR).filter((file) => file !== "ArticleBody.tsx").map((file) => file.replace(/\.tsx$/, ""));
const moduleOf = async (slug: string) => (await import(`../../components/calc-articles/${slug}.tsx`)) as { default: ComponentType; html?: string };
const load = async (slug: string) => {
  const article = await moduleOf(slug);
  return article.html ?? renderToStaticMarkup(createElement(article.default));
};

describe("계산기별 글", () => {
  it("파일과 경로가 하나씩 짝이고, 같은 쪽에 보도 요약 상자를 함께 두지 않는다", () => {
    expect(Object.keys(CALC_ARTICLES).sort()).toEqual(slugs.map((slug) => `/calc/${slug}`).sort());
    for (const path of Object.keys(CALC_ARTICLES)) {
      // 간이 계산기는 calc/[slug]/page.tsx 한 쪽이 그린다(2026-12-27)
      expect(existsSync(`src/app${path}/page.tsx`) || Boolean(getCalculatorBySlug(path.slice("/calc/".length))), path).toBe(true);
      expect(CALC_NEWS_NOTES[path], path).toBeUndefined();
    }
  });

  it("글마다 따로 청크로 받는다 — 정적 import 하면 모든 계산기 쪽에 실린다", () => {
    const source = readFileSync("src/components/CalcArticle.tsx", "utf8");
    expect(source).not.toMatch(/^import .*calc-articles/m);
    for (const slug of slugs) expect(source).toContain(`dynamic(() => import("@/components/calc-articles/${slug}"))`);
  });

  it.each(slugs)("%s: 출처가 있고, 빈칸이 없고, 표에 휴대폰용 클래스가 달려 있고, 안쪽 링크가 실재한다", async (slug) => {
    const html = await load(slug);
    expect(html).not.toMatch(/⟦|⟧|undefined|NaN|<script|<h1/);
    expect(html).not.toMatch(/회의록|사내 ?공지|노조 ?공지|합의서 원문|블라인드/); // 공개된 보도와 공시만
    expect(html).toMatch(/출처|law\.go\.kr/);
    if ((await moduleOf(slug)).html !== undefined) {
      expect(fitPhoneTables(html, 32)).toBe(html);
    } else {
      // 컴포넌트 글: 표마다 휴대폰용 클래스가 있고, 화면보다 넓으면 표만 옆으로 민다
      const tables = html.match(/<table\b[^>]*>/g) ?? [];
      expect(tables.length).toBeGreaterThan(0);
      for (const table of tables) expect(table).toMatch(/\bms-tight-table\b/);
      expect(html.match(/overflow-x-auto[^>]*>\s*<table\b/g)).toHaveLength(tables.length);
    }
    for (const [, href] of html.matchAll(/<a href="(\/[^"#?]*)/g)) {
      const guide = /^\/guides\/([a-z0-9-]+)$/.exec(href)?.[1];
      const company = /^\/salary-db\/([a-z0-9-]+)$/.exec(href)?.[1];
      if (guide || company) continue; // 가이드·회사 주소는 아래 검사가 본다
      const simple = /^\/calc\/([a-z0-9-]+)$/.exec(href)?.[1];
      expect(existsSync(`src/app${href}/page.tsx`) || Boolean(simple && getCalculatorBySlug(simple)), `${slug} → ${href}`).toBe(true);
    }
  });

  it("숫자가 바뀌는 글은 컴포넌트다 — 공포일에 문자열로 굳은 금액이 남지 않는다", async () => {
    const article = await moduleOf("civil-servant-net-pay");
    expect(article.html).toBeUndefined();
    const source = readFileSync(`${DIR}/civil-servant-net-pay.tsx`, "utf8");
    // 표의 금액은 봉급표에서 셈한다 — 소스에 여섯 자리 이상 금액을 적지 않는다
    expect(source).not.toMatch(/\d{3},\d{3}/);
    // 두 가지 글 모두 같은 틀(ArticleBody)로 감싼다
    for (const slug of slugs) {
      const html = renderToStaticMarkup(createElement((await moduleOf(slug)).default));
      expect(html, slug).toMatch(/^<section data-msy-module="calc-article"/);
      expect(html.match(/<h2/g)!.length, slug).toBeGreaterThanOrEqual(3);
    }
  });

  it("글 속의 가이드와 회사 주소는 모두 있는 쪽이다", async () => {
    const { guideCards } = await import("@/lib/guidesMeta.generated");
    const { companyRepository } = await import("@/lib/salary-data/CompanyRepository");
    const known = new Set(guideCards.map((guide) => guide.slug));
    for (const slug of slugs) {
      const html = await load(slug);
      for (const [, guide] of html.matchAll(/href="\/guides\/([a-z0-9-]+)"/g)) expect(known.has(guide), `${slug} → ${guide}`).toBe(true);
      for (const [, id] of html.matchAll(/href="\/salary-db\/([a-z0-9-]+)"/g)) expect(companyRepository.getById(id), `${slug} → ${id}`).toBeDefined();
    }
  });
});
