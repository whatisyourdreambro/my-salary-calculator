// N2-app-data-pages-04 (2026-11-15) — 광고를 움직이지 않는 조사·숫자 표기 네 가지.
//  (a) app-data-pages-b03-F08: 공시 업종 순위 FAQ '한국씨티은행로'·'SK텔레콤로'·'HMM로' → 받침에 맞는 '으로/로' (접힌 FAQ·FAQPage JSON-LD).
//      2026-12-26: 1위 회사가 접힌 FAQ 에서 첫 문단으로 옮겨 가며 '으로/로' 문장이 없어졌다. 지금 회사 이름 뒤에 조사가 붙는 곳은 첫 문단의
//      '직원 500명 이상은 메리츠증권(…)이 1위입니다'와 '우리 회사가 없는 까닭' 답이라 그 두 곳을 본다. 자동차 부품사와 광고·서비스 회사는
//      첫 문장에서 두 1위를 함께 답해('1위는 현대모비스(…), 완성차까지 넣으면 기아(…)입니다') 이 문장이 없다.
//  (b) app-data-pages-b03-F10: 회사 로드맵 차트 Y축 '15천만'·'22.5천만' → '1.5억'·'2.25억' (높이 고정 300px 상자 안 눈금 글자).
//  (c) app-data-pages-b04-F05: /salary FAQ 의 '약 1133만원' → 제목·설명과 같은 '약 1,133만원' (접힌 FAQ·JSON-LD).
//  (d) app-data-pages-b04-F06: /salary '다른 연봉 리포트' 링크 '연봉 14,000만원' → '연봉 1억 4,000만원' (마지막 본문 광고 GuideMidAd 아래).
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("not found");
  },
  permanentRedirect: () => {
    throw new Error("redirect");
  },
}));
vi.mock("@/components/AppLink", () => ({
  default: ({ children, ...props }: { children: ReactNode }) => createElement("a", props, children),
}));
vi.mock("@/components/AdPlacement", () => ({
  CalcResultAd: () => null,
  Display2Ad: () => null,
  GuideMidAd: () => null,
  HomeTopAd: () => null,
  InArticleAd: () => null,
  MultiplexAd: () => null,
  SidebarAd: () => null,
}));
vi.mock("@/components/CoupangBanner", () => ({ default: () => null }));
vi.mock("@/components/ShareSection", () => ({ default: () => null }));
vi.mock("@/components/SalaryResultCard", () => ({ default: () => null }));
vi.mock("@/components/SalaryTierCard", () => ({ default: () => null }));
vi.mock("@/components/RelatedCalculators", () => ({ default: () => null }));
vi.mock("@/components/RelatedGuides", () => ({ default: () => null }));
vi.mock("@/components/RelatedCompanies", () => ({ default: () => null }));
vi.mock("@/components/ListedSalaryBandTable", () => ({ default: () => null }));
vi.mock("@/components/FavoritesButton", () => ({ default: () => null }));
vi.mock("@/components/NextActions", () => ({ default: () => null }));
vi.mock("@/components/WealthChartLazy", () => ({ default: () => null }));
vi.mock("@/components/Breadcrumbs", () => ({ default: () => null }));
vi.mock("@/components/CitationCopyButton", () => ({ default: () => null }));
vi.mock("@/app/table/2026/SeasonalLinks", () => ({ default: () => null }));
vi.mock("@/lib/relatedGuides", () => ({ getRelatedGuides: () => [] }));

import { CURRENT_RATES_YEAR } from "@/config/currentRates";
import { industryRankings } from "@/lib/salary-data/dartRanking";
import IndustryRankingPage from "@/app/salary-db/listed/industry/[industryId]/page";
import { ladderLabel } from "@/app/salary-db/[id]/SalaryLadder";
import SalaryPage from "@/app/salary/[amount]/page";

type Ld = { "@type"?: string; mainEntity?: { name: string; acceptedAnswer: { text: string } }[] };
const ldBlocks = (html: string) =>
  [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap((m) => {
    const parsed = JSON.parse(m[1]) as Ld | Ld[];
    return Array.isArray(parsed) ? parsed : [parsed];
  });
const faqAnswers = (html: string) =>
  ldBlocks(html)
    .find((d) => d["@type"] === "FAQPage")!
    .mainEntity!.map((q) => q.acceptedAnswer.text);
const stripComments = (html: string) => html.replaceAll("<!-- -->", "");

describe("(a) 공시 업종 순위 — 회사 이름 뒤 조사", () => {
  const render = async (industryId: string) =>
    stripComments(renderToStaticMarkup(await IndustryRankingPage({ params: Promise.resolve({ industryId }) })));

  // 받침 있는 이름은 '이', 없는 이름은 '가' — 괄호 안 금액이 아니라 이름의 끝 글자를 따른다. 영문은 글자 이름으로 읽는다(LF 엘에프)
  it.each([
    ["securities", "메리츠증권", "이"],
    ["insurance", "삼성생명", "이"],
    ["heavy-industry", "삼성중공업", "이"],
    ["logistics", "대한항공", "이"],
    ["manufacturing", "LIG넥스원", "이"],
    ["electronics", "삼성전자", "가"],
    ["finance", "삼성카드", "가"],
    ["battery", "에코프로머티", "가"],
    ["consumer-goods", "지누스", "가"],
    ["pharma-bio", "삼성바이오로직스", "가"],
    ["retail-commerce", "신세계", "가"],
    ["fashion-beauty", "LF", "가"],
  ])("%s 첫 문단: %s 뒤 조사 '%s'", async (industryId, name, particle) => {
    expect(await render(industryId)).toMatch(new RegExp(`(?:은|는) ${name}\\([^)]*만원\\)${particle} 1위입니다\\.`));
  });

  it("'우리 회사가 없는 까닭' 답의 은/는 — 여러 회사를 이을 때는 마지막 이름을 따른다", async () => {
    expect(faqAnswers(await render("securities"))[2]).toMatch(/하나증권\([^)]*\)은 상장사가 아니라서 뺐습니다/);
    expect(faqAnswers(await render("semiconductor"))[2]).toContain("삼성전자는 전자회사, HPSP·원익IPS·한미반도체는 제조업 순위에 있습니다.");
    expect(faqAnswers(await render("telecom"))[2]).toContain("LG헬로비전은 방송·엔터 회사");
  });

  it("판정할 수 없는 이름의 병기 조사('은(는)')가 28쪽 어디에도 없다", async () => {
    expect(industryRankings.length).toBeGreaterThanOrEqual(28);
    for (const { industryId } of industryRankings) expect(await render(industryId), industryId).not.toMatch(/은\(는\)|이\(가\)|\(으\)로/);
  }, 20_000);
});

describe("(b) 회사 직급 계단의 막대 위 금액", () => {
  // 2026-12-27 recharts 로드맵 차트(세로축 눈금)를 계단 막대로 바꿨다 — 막대마다 금액을 적는다
  it.each([
    [15_000, "1.5억"],
    [22_500, "2.25억"],
    [10_000, "1억"],
    [20_000, "2억"],
    [5_000, "5,000만"],
    [6_300, "6,300만"],
  ])("%i만원 → %s", (manwon, label) => {
    expect(ladderLabel(manwon)).toBe(label);
  });
});

describe("(c)(d) /salary 금액 표기", () => {
  // 연봉 2억, 비과세 월 20만원, 본인 1인: 2026 요율 월 11,330,426원, 2027 요율(국민연금 5.0%·장기요양 13.90%) 월 11,309,446원.
  // 이 페이지는 현행 요율 포인터를 따른다 — 고용보험 요율이 바뀌면 2027 값을 다시 계산한다.
  const NET_200M = { 2026: "1,133", 2027: "1,129" }[CURRENT_RATES_YEAR];

  const render = async (amount: number) =>
    stripComments(renderToStaticMarkup(await SalaryPage({ params: Promise.resolve({ amount: String(amount) }) })));

  it("연봉 2억 FAQ 월 실수령은 쉼표가 있는 금액 (2026 요율 '약 1,133만원', 2027 요율 '약 1,129만원')", async () => {
    const html = await render(200_000_000);
    const answers = faqAnswers(html);
    expect(answers[0]).toContain(`예상 월 실수령액은 약 ${NET_200M}만원입니다.`);
    expect(answers.join(" ")).not.toMatch(/\d{4}만원/);
    // 화면의 접힌 FAQ 도 같다. 광고(CalcResultAd) 위 speakable 요약 줄의 쉼표 없는 표기는 이 묶음 범위 밖(가드 스윕 몫)이라 그대로다.
    const faq = html.slice(html.indexOf("자주 묻는 질문"), html.indexOf("다른 연봉 리포트"));
    expect(faq).toContain(`약 ${NET_200M}만원`);
    expect(faq).not.toContain(`${NET_200M.replace(",", "")}만원`);
  });

  it("1억 미만 FAQ 답은 종전 표기 그대로 (3,000만·5,000만 고정 문장과 같은 형식)", async () => {
    const answers = faqAnswers(await render(50_000_000));
    expect(answers[0]).toMatch(/예상 월 실수령액은 약 \d{3}만원입니다\. 보험료와 세금을 포함한 월 공제액은 약 \d{2,3}만원입니다/);
  });

  it("연봉 1.5억 페이지의 다른 연봉 리포트 링크는 억 표기", async () => {
    const html = await render(150_000_000);
    const block = html.slice(html.indexOf("다른 연봉 리포트"));
    expect(block).toContain(">연봉 1억 4,000만원<");
    expect(html).not.toContain("14,000만원");
    expect(html).not.toMatch(/연봉 \d{2,3},\d{3}만원/);
  });

  it("1억 미만 링크 라벨은 종전 '연봉 N,NNN만원' 그대로", async () => {
    const html = await render(50_000_000);
    const block = html.slice(html.indexOf("다른 연봉 리포트"));
    expect(block).toMatch(/>연봉 \d,\d{3}만원</);
  });
});
