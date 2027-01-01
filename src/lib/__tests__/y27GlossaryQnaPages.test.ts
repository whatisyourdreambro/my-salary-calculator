// 용어 사전·Q&A 공통 부분 (2026-12-25, qna-01)
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createElement, type AnchorHTMLAttributes } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/components/AppLink", () => ({
  default: (props: AnchorHTMLAttributes<HTMLAnchorElement>) => createElement("a", props),
}));

import KeyFigures2027 from "@/components/KeyFigures2027";
import { glossaryData } from "@/data/glossaryData";
import { keyFigureTopics, type KeyFigureTopic } from "@/lib/keyFigureTopics";
import { normalizeSearch } from "@/lib/searchMatch";

const read = (file: string) => readFileSync(resolve(process.cwd(), file), "utf8").replace(/\r\n/g, "\n");
const term = (title: string) => glossaryData.find((g) => g.title.startsWith(title))!;

describe("2026년·2027년 숫자 표", () => {
  const html = renderToStaticMarkup(createElement(KeyFigures2027));

  it("고시·법에 적힌 2027년 값을 그대로 보여 준다", () => {
    for (const value of ["10,320원", "10,700원", "2,156,880원", "2,236,300원", "4.75%", "5.0%", "142,500원", "150,000원",
      "3.595%", "13.14%", "13.90%", "0.9%", "1.0%", "66,048원", "68,480원", "68,100원", "70,568원", "2.2%", "연 1,400만원"]) {
      expect(html, value).toContain(value);
    }
  });

  it("새해 전후에 뜻이 달라지는 말을 쓰지 않는다. 고용보험 1.0%는 공포된 값이다(대통령령 제37053호, 2026-12-31)", () => {
    expect(html).not.toMatch(/올해|내년|작년|현재|곧 /);
    expect(html).toContain("고용보험 본인 부담");
  });

  it.each(["glossary", "qna"])("/%s: 마지막 광고(PageFooterAds) 아래 {below} 자리에만 있다", (kind) => {
    const src = read(`src/app/${kind}/layout.tsx`);
    expect(src.match(/\{below\}/g)).toHaveLength(1);
    expect(src.indexOf("{below}")).toBeGreaterThan(src.indexOf("<PageFooterAds"));
    expect(src.slice(src.indexOf("{below}"))).not.toMatch(/<[A-Za-z]*Ads? |CoupangBanner/);
    expect(src).not.toContain("<KeyFigures2027");
    expect(read(`src/app/${kind}/@below/page.tsx`)).toContain("return <KeyFigures2027 />;");
    expect(read(`src/app/${kind}/@below/[slug]/page.tsx`)).toContain("<KeyFigures2027 topics={keyFigureTopics(");
    expect(read(`src/app/${kind}/@below/default.tsx`)).toContain("return null;");
  });

  it("한 쪽에는 그 글이 다루는 주제의 줄·설명·링크만 나오고, 상관있는 줄이 없으면 표가 없다", () => {
    const of = (...topics: KeyFigureTopic[]) => renderToStaticMarkup(createElement(KeyFigures2027, { topics }));
    expect(of()).toBe("");
    const wage = of("minimumWage");
    expect(wage).toContain("최저임금 시급");
    expect(wage).toContain("/minimum-wage-2027");
    for (const other of ["국민연금", "건강보험", "실업급여", "원천징수", "월세", "/social-insurance-rates-2027"]) expect(wage, other).not.toContain(other);
    const freelance = of("freelance");
    expect(freelance).toContain("2027년에도 3.3%를 뺍니다");
    expect(freelance).not.toContain("<ul");
    expect(of("unemployment")).toContain("퇴사한 날이 기준");
    expect(of("unemployment")).toContain("실업급여 1일 상한액");
  });

  it("주제는 글에서 고른다", () => {
    const topics = (title: string) => { const g = term(title); return keyFigureTopics(g.title, g.summary, g.content, g.tip, g.stat2026, g.example300); };
    expect(topics("최저임금")).toEqual(["minimumWage"]);
    expect(topics("실업급여")).toContain("unemployment");
    expect(topics("국민연금")).toContain("pension");
    expect(topics("ETF")).toEqual([]);
    const shown = glossaryData.filter((g) => keyFigureTopics(g.title, g.summary, g.content, g.tip, g.stat2026, g.example300).length > 0).length;
    expect(shown).toBeGreaterThan(15);
    expect(shown).toBeLessThan(glossaryData.length * 0.6);
  });
});

describe("용어 설명 사실 정정", () => {
  it("퇴직금 연금 수령 감면은 30~50% (소득세법 제129조 제1항 제5호의3: 70%·60%·50%)", () => {
    for (const title of ["퇴직소득세", "IRP"]) expect(term(title).tip).toContain("30~50%");
    expect(term("IRP").stat2026).toContain("30~50% 감면");
  });

  it("신규 가입이 끝난 상품을 권하지 않는다", () => {
    expect(term("청약통장").tip).not.toContain("청년우대형");
    expect(term("전세자금대출").tip).not.toContain("중소기업 취업 청년");
  });
});

describe("목록 안 검색", () => {
  it("띄어쓰기·대소문자·앞뒤 빈칸을 무시한다", () => {
    expect(normalizeSearch(" 경정 청구 ")).toBe("경정청구");
    expect(normalizeSearch("연말정산 경정청구")).toContain(normalizeSearch("정산경정"));
    expect(normalizeSearch("IRP (개인형 퇴직연금)")).toBe("irp개인형퇴직연금");
  });
});
