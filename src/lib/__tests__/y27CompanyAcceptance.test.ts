// 회사·비교 페이지 — 한 쪽 안에서 서로 다른 말을 하던 곳 (2026-12-25 게시 전 최종 검토)
import { readFileSync } from "node:fs";
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/components/AppLink", () => ({
  default: ({ children, ...props }: { children: ReactNode }) => createElement("a", props, children),
}));

import CompanyCareerLevels from "@/components/CompanyCareerLevels";
import CompanyNarrative from "@/components/CompanyNarrative";
import { companyPayNotes } from "@/data/companyPay";
import { companyPayBelowNotes } from "@/data/companyPay/below";
import { buildCompanyFaq } from "@/lib/companyFaqItems";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";

const get = (id: string) => companyRepository.getById(id)!;
const text = (html: string) => html.replace(/<!--.*?-->|<[^>]+>/g, "");
const won = (value: string) => value.replace(/[\s,]/g, "");

describe("회사 평균 연봉 답", () => {
  // 본문용 21곳과 마지막 광고 아래용 3곳(한국항공우주연구원·KOTRA·푸본현대생명, 2026-12-27)
  const withAverage = [...companyPayNotes, ...companyPayBelowNotes].filter(([, notes]) => notes.average);

  it("공식 평균을 본문에 적은 회사는 FAQ 에서 '공시 자료는 없습니다'라고 하지 않는다", () => {
    expect(withAverage.length).toBe(24);
    expect([...companyPayBelowNotes].filter(([, notes]) => notes.average).map(([id]) => id)).toEqual(["kaia-space", "kotra", "fnh"]);
    for (const [id, notes] of withAverage) {
      const company = get(id);
      expect(company.disclosed, `${id}: 공시 카드가 생기면 average 를 지운다`).toBeUndefined();
      const answer = buildCompanyFaq(company)[0].answer;
      expect(answer, id).toContain(`${company.name.ko}의 ${notes.average}`);
      expect(answer, id).not.toContain("공시 자료는 없습니다");
    }
  });

  it("FAQ 의 평균 금액은 본문에 적은 금액과 같다", () => {
    for (const [id, notes] of withAverage) {
      const body = won(notes.points.map((point) => `${point.title} ${point.text}`).join(" "));
      const amounts = notes.average!.match(/(?:\d+억 )?[\d,]+만원/g)!;
      expect(amounts.length, id).toBeGreaterThan(0);
      // ETRI 본문은 천원 단위까지 적는다(1억1,709만8천원)
      for (const amount of amounts) expect(body, `${id} ${amount}`).toContain(won(amount).replace(/원$/, ""));
    }
  });

  it("하나은행 본문의 사업보고서 평균은 공시 카드와 같은 1억2,300만원이다", () => {
    // DART 2025 사업보고서 직원 현황 합계 행 123백만원 — https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260316000962
    expect(get("hana-bank").disclosed?.avgSalaryManwon).toBe(12300);
    const body = companyPayNotes.get("hana-bank")!.points.map((point) => point.text).join(" ");
    expect(body).toContain("사업보고서의 1억2,300만원");
  });
});

describe("회사 본문", () => {
  it("요약과 직급표의 신입 금액이 같은 삼성전자·SK하이닉스에는 '두 값이 다를 수 있습니다' 안내가 없다", () => {
    for (const id of ["samsung-electronics", "sk-hynix"])
      expect(text(renderToStaticMarkup(createElement(CompanyCareerLevels, { company: get(id) }))), id).not.toContain("산정 기준 안내");
    expect(text(renderToStaticMarkup(createElement(CompanyCareerLevels, { company: get("skt") })))).toContain("산정 기준 안내");
    // 국민연금공단은 맨 위 칸도 직급표도 공시 초임이라 안내가 필요 없다
    expect(text(renderToStaticMarkup(createElement(CompanyCareerLevels, { company: get("nps") })))).not.toContain("산정 기준 안내");
  });

  it("'다른 이름' 문장에 회사 이름을 되풀이하지 않고, 딱 1억원은 10,000만원으로 쓰지 않는다", () => {
    const hyundai = text(renderToStaticMarkup(createElement(CompanyNarrative, { company: get("hyundai") })));
    expect(hyundai).toMatch(/현대자동차는 현대차, 현차 등의\s+이름/);
    const hynix = text(renderToStaticMarkup(createElement(CompanyNarrative, { company: get("sk-hynix") })));
    expect(hynix).toContain("연봉 1억원 실수령액 페이지");
    expect(hynix).not.toContain("10,000만원");
  });

  it("비교 페이지는 화면 업종 이름이 같으면 '○○과 ○○ 업종에 속한'이라고 쓰지 않는다", () => {
    const page = readFileSync("src/app/salary-db/compare/[slug]/page.tsx", "utf8");
    expect(page).toContain("const sameIndustry = aIndustry === bIndustry;");
  });
});
