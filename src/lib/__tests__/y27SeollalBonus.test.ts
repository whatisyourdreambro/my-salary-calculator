// /calc/holiday-bonus 설 전 보강(2026-12-27) — 받고 퇴사·통상임금·지급일과 지급 기준 답의 금액과 날짜, 구조화 데이터, 접힌 질문의 자리를 고정한다.
import { readFileSync } from "node:fs";
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

const { stub } = vi.hoisted(() => ({ stub: () => null }));
vi.mock("@/components/AdPlacement", () => ({
  HomeTopAd: stub, CalcResultAd: stub, GuideMidAd: stub, SidebarAd: stub, InArticleAd: stub, MultiplexAd: stub, Display2Ad: stub, ResultAd: stub,
}));
vi.mock("@/components/AppLink", () => ({ default: ({ children, ...props }: { children: ReactNode }) => createElement("a", props, children) }));
vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push() {}, replace() {}, prefetch() {} }), useSearchParams: () => new URLSearchParams() }));

import { html as article } from "@/components/calc-articles/holiday-bonus";
import { HOLIDAYS } from "@/lib/koreanHolidays";
import { computeOrdinaryWage } from "@/lib/ordinaryWage";

vi.setConfig({ testTimeout: 30_000 });

const won = (n: number) => `${Math.round(n).toLocaleString("ko-KR")}원`;
/** 연장근로 한 시간 — 월 기본급과 한 해 명절 상여금만 있는 주 40시간 근로자 */
const overtime = (monthlyBase: number, annualBonus: number) => computeOrdinaryWage({ monthlyBase, monthlyFixedAllowance: 0, annualBonus }).overtimeHourly;
const text = (html: string) => html.replace(/<!-- -->/g, "").replace(/<[^>]+>/g, "").replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").trim();
const cells = (html: string, first: string) =>
  [...html.matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map(([, tr]) => [...tr.matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/g)].map(([, cell]) => text(cell))).find((row) => row[0] === first)!;
const page = async () => renderToStaticMarkup(createElement((await import("@/app/calc/holiday-bonus/page")).default));

describe("명절 상여금과 통상임금", () => {
  it("연장수당 표는 /calc/ordinary-wage 와 같은 엔진의 값이다 — 설·추석에 기본급의 50%씩", () => {
    for (const man of [250, 300, 400]) {
      const base = man * 10_000;
      const [without, withBonus] = [overtime(base, 0), overtime(base, base)];
      expect(cells(article, `${man}만원`), `${man}만원`).toEqual([`${man}만원`, won(without), won(withBonus), won(withBonus - without)]);
    }
  });

  it("한 달 20시간의 차이, 한 해 100만원마다 더해지는 금액", () => {
    expect(article).toContain(`한 달에 20시간 연장근로를 하면 ${won((overtime(3_000_000, 3_000_000) - overtime(3_000_000, 0)) * 20)} 차이`);
    expect(article).toContain(`연장근로 한 시간에 약 ${won(overtime(0, 1_000_000))}이 더해집니다`);
  });

  it("새 기준은 2024년 12월 19일에 한 일부터이고, 두 전원합의체 판결을 함께 적는다", () => {
    for (const fact of ["2024년 12월 19일 이후에 한 연장·야간·휴일근로부터", "2020다247190·2023다302838", "3년이 지나면 시효로 없어집니다(근로기준법 제49조)"]) expect(article).toContain(fact);
  });
});

describe("받고 퇴사", () => {
  it("규정에 적힌 말 네 가지를 나누고, 줄마다 근거를 댄다", () => {
    expect(cells(article, "지급일에 재직 중인 사람에게만 준다").slice(1)).toEqual(["못 받음", "돌려줄 필요 없음"]);
    expect(cells(article, "퇴직자에게도 일한 날만큼 준다")[1]).toBe("일한 날만큼 받음");
    expect(cells(article, "금액과 시기만 있고 퇴직자 이야기가 없다")[1]).toBe("일한 날만큼 청구할 수 있음");
    expect(cells(article, "받고 몇 달 안에 퇴사하면 돌려준다")[2]).toBe("임금인 상여금이면 효력 없음");
    for (const no of ["2019다204876", "2016다7975", "81다카174", "2006다37274", "2017다202272", "2007다90760", "2018다200709"]) {
      expect(article.match(new RegExp(no, "g"))!.length, no).toBeGreaterThanOrEqual(2); // 문장과 출처
    }
  });

  it("2월 5일은 연휴 전 마지막 평일이고, 공무원 지급 기간은 설 앞뒤 15일이다", () => {
    const at = (m: number, d: number) => new Date(Date.UTC(2027, m - 1, d));
    const seollal = HOLIDAYS[2027].filter((h) => h.date.startsWith("2027-02")).map((h) => h.date);
    expect(seollal[0]).toBe("2027-02-06");
    expect(at(2, 5).getUTCDay()).toBe(5);
    expect(article).toContain("연휴 전 마지막 평일인 2027년 2월 5일(금)까지입니다");
    const day = 86_400_000;
    expect([at(2, 7).getTime() - 15 * day, at(2, 7).getTime() + 15 * day]).toEqual([at(1, 23).getTime(), at(2, 22).getTime()]);
    expect(article).toContain("설 앞뒤 15일(1월 23일~2월 22일)");
  });
});

describe("접힌 질문", () => {
  it("구조화 데이터는 화면의 질문·답과 글자까지 같다", async () => {
    const html = await page();
    const ld = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap(([, json]) => { const d = JSON.parse(json); return Array.isArray(d) ? d : [d]; });
    const faq = ld.find((d) => d["@type"] === "FAQPage").mainEntity as { name: string; acceptedAnswer: { text: string } }[];
    const shown = [...html.matchAll(/<details[\s\S]*?<summary[^>]*>([\s\S]*?)<span[\s\S]*?<\/summary><p[^>]*>([\s\S]*?)<\/p><\/details>/g)].map(([, q, a]) => [text(q), text(a)]);
    expect(faq.map((f) => [f.name, f.acceptedAnswer.text])).toEqual(shown);
    // 질문 수가 늘면 그 아래 광고가 한 칸(약 74px)씩 내려간다 — 2026-12-26 판과 같은 일곱
    expect(shown).toHaveLength(7);
    // 펼친 답도 종전(2026-12-26 판의 답 길이, 긴 것부터)보다 길어지지 않게 — 펼치면 아래 광고를 민다. 글자 수로 어림해 10자까지 봐준다
    const was = [279, 183, 153, 151, 145, 135, 126];
    shown.map(([, a]) => a.length).sort((x, y) => y - x).forEach((n, i) => expect(n).toBeLessThanOrEqual(was[i] + 10));
  });

  it("새 질문 일곱 개는 종전 일곱 개보다 길지 않고, 답은 답부터 말한다", async () => {
    const source = readFileSync("src/app/calc/holiday-bonus/page.tsx", "utf8");
    // 2026-12-26 판의 질문 — 긴 것부터 견주어 하나도 길어지지 않으면 어느 폭에서도 줄이 늘지 않는다
    const was = ["비정규직·아르바이트도 명절 상여금에 세금이 붙나요?", "여름휴가비(하계휴가비)도 세금이 똑같이 붙나요?", "명절 상여금이 비과세 처리되는 경우가 있나요?", "회사가 여름휴가비를 꼭 줘야 하나요?", "설 연휴에 일하면 수당은 얼마인가요?", "설 상여금, 안 주면 위법인가요?", "명절 상여금에도 세금이 붙나요?"];
    const now = [...source.matchAll(/question: "([^"]+)"/g)].map(([, q]) => q);
    const lengths = (list: string[]) => list.map((q) => q.length).sort((x, y) => y - x);
    lengths(now).forEach((n, i) => expect(n, now.join(" / ")).toBeLessThanOrEqual(lengths(was)[i]));
    expect(now.slice(0, 3)).toEqual(["설 상여금은 언제 들어오나요?", "명절 상여금 받고 퇴사하면 돌려줘야 하나요?", "명절 상여금도 통상임금인가요?"]);
    const html = text(await page());
    expect(html).toContain("회사 규정에 적힌 날입니다. 법으로 정한 날은 없습니다.");
    expect(html).toContain("아니요. 규정에 따라 지급일에 받은 상여금이면 그 뒤에 그만둬도 돌려줄 필요가 없습니다.");
    expect(html).toContain(`연장근로 한 시간 수당이 ${won(overtime(3_000_000, 0))}에서 ${won(overtime(3_000_000, 3_000_000))}으로 오릅니다.`);
    // 여름휴가비 답은 마지막 광고 아래 글로 옮겼다
    expect(source).not.toContain('question: "여름휴가비');
    expect(article).toContain("<h2>여름휴가비도 세금이 똑같이 붙습니다</h2>");
  });
});

describe("해가 바뀌어도 맞는 말", () => {
  it("글에 올해·내년·작년이 없고, 조사마다 해와 표본을 적는다", () => {
    expect(article).not.toMatch(/올해|내년|작년/);
    for (const sample of ["중소기업 819곳, 2026년 1월 19~27일", "5인 이상 기업 447곳, 2026년 2월 8일 발표", "직장인 4,362명, 2026년 1월 22~29일", "기업 1,194곳, 2025년 1월 발표"]) expect(article).toContain(sample);
    expect(article).toContain("2027년 설 조사는 2026년 12월 27일까지 나오지 않았습니다");
  });
});
