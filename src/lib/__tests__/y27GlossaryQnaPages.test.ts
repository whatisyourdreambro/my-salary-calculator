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
import { normalizeSearch } from "@/lib/normalizeSearch";

const read = (file: string) => readFileSync(resolve(process.cwd(), file), "utf8").replace(/\r\n/g, "\n");
const term = (title: string) => glossaryData.find((g) => g.title.startsWith(title))!;

describe("2026년·2027년 숫자 표", () => {
  const html = renderToStaticMarkup(createElement(KeyFigures2027));

  it("고시·법에 적힌 2027년 값을 그대로 보여 준다", () => {
    for (const value of ["10,320원", "10,700원", "2,156,880원", "2,236,300원", "4.75%", "5.0%", "142,500원", "150,000원",
      "3.595%", "13.14%", "13.90%", "66,048원", "68,480원", "2.2%", "연 1,400만원"]) {
      expect(html, value).toContain(value);
    }
  });

  it("새해 전후에 뜻이 달라지는 말과 확정 안 된 고용보험 요율을 쓰지 않는다", () => {
    expect(html).not.toMatch(/올해|내년|작년|현재|곧 /);
    expect(html).not.toContain("고용보험");
  });

  it.each(["src/app/glossary/layout.tsx", "src/app/qna/layout.tsx"])("%s: 마지막 광고(PageFooterAds) 아래에만 있다", (file) => {
    const src = read(file);
    expect(src.match(/<KeyFigures2027 \/>/g)).toHaveLength(1);
    expect(src.indexOf("<KeyFigures2027 />")).toBeGreaterThan(src.indexOf("<PageFooterAds"));
    expect(src.slice(src.indexOf("<KeyFigures2027 />"))).not.toMatch(/<[A-Za-z]*Ads? |CoupangBanner/);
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
