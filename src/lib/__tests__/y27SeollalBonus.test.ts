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
import { calcBonusNet } from "@/lib/bonusTaxCalc";
import { computeOrdinaryWage } from "@/lib/ordinaryWage";
import { INSURANCE_RATES_2027 } from "@/lib/taxConstants2027";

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
    // 명절휴가비를 바로 다룬 판결(2025-02-20)과, 실적과 상관없는 최소 금액은 들어간다는 예외
    expect(article).toContain("서울 강남구 환경미화원의 명절휴가비도 통상임금이라고 봤습니다(2021다216957)");
    expect(article).toContain("실적과 상관없이 최소로 보장한 금액은 들어갑니다");
  });
});

describe("받고 퇴사", () => {
  it("규정에 적힌 말 다섯 가지를 나누고, 줄마다 근거를 댄다", () => {
    expect(cells(article, "지급일에 재직 중인 사람에게만 준다").slice(1)).toEqual(["못 받음", "돌려줄 필요 없음"]);
    // 기준일이 지급일이 아니라 설날인 곳(공무원, 교육공무직, 현대자동차)은 미리 받고 설날 전에 나가면 조건을 채우지 못한다
    expect(cells(article, "설날에 재직 중인 사람에게만 준다").slice(1)).toEqual(["못 받음", "설날 전에 퇴사하면 돌려줘야 할 수 있음"]);
    expect(cells(article, "퇴직자에게도 일한 날만큼 준다")[1]).toBe("일한 날만큼 받음");
    expect(cells(article, "금액과 시기만 있고 퇴직자 이야기가 없다")[1]).toBe("일한 날만큼 청구할 수 있음");
    expect(cells(article, "받고 몇 달 안에 퇴사하면 돌려준다")[2]).toBe("임금인 상여금이면 효력 없음");
    for (const no of ["2019다204876", "2018다303417", "2021다216957", "2016다7975", "81다카174", "2006다37274", "2017다202272", "2007다90760", "2001다25184", "2018다200709", "2020다232136", "2025다219688"]) {
      expect(article.match(new RegExp(no, "g"))!.length, no).toBeGreaterThanOrEqual(2); // 문장과 출처
    }
  });

  it("단정할 수 없는 것은 단정하지 않고, 퇴직일은 기준일마다 따로 적는다", () => {
    // 재직 조건과 '일한 날로 계산' 규정이 함께 있으면 전혀 안 준다는 뜻으로 단정할 수 없다(2018다303417)
    expect(article).toContain("퇴직자에게 한 푼도 안 준다는 뜻으로 단정할 수 없습니다(2018다303417)");
    // 고용노동부 2006-01-13: 상여금마다 그 상여금의 지난번 기준일(한 해 전 같은 명절) 다음 날부터 나눈다
    expect(article).toContain("한 해 전 같은 명절의 지급 기준일 다음 날부터 퇴직일까지의 날수로");
    expect(article).toContain("그날이 기준일이면 퇴직일은 2월 6일이나 그 뒤여야 합니다. 기준일이 설날이면 2월 8일이나 그 뒤여야 합니다.");
    // 임금에서 빼는 예외 — 법·단체협약, 더 준 돈, 직원의 동의
    expect(article).toContain("직원이 자유로운 뜻으로 동의한 경우 같은 예외만 있습니다(근로기준법 제43조, 2007다90760, 2001다25184)");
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

describe("받는 사람", () => {
  it("공무원은 설날이 기준이고, 1일자 정년·명예퇴직만 예외에서 빠진다", () => {
    for (const fact of ["1월에 임용됐어도 설날에 재직 중이면 60%를 모두 받습니다", "2월 7일까지 퇴직하면 대상이 아니고(월급날에 먼저 받았어도 같습니다), 8일부터 퇴직하면 대상입니다", "정년·명예퇴직은 2월 1일자만 빼고 설날 전이어도 받습니다"]) expect(article).toContain(fact);
  });

  it("단시간 근로자: 시간 비례는 되고 아예 빼는 것은 안 되며, 주 15시간 미만은 공휴일 규정이 적용되지 않는다", () => {
    expect(article).toContain("시간에 비례해 줄이는 것은 합리적인 이유로 볼 수 있지만(근로기준법 제18조), 단시간이라는 이유로 아예 안 주면 안 됩니다");
    expect(article).toContain("공휴일 유급과 휴일 가산이 적용되지 않습니다(근로기준법 제18조 제3항");
    expect(cells(article, "교육공무직 (경기도교육청 2026년)").slice(1)).toEqual(["107만2,250원", "설날까지 한 달 이상 이어서 일한 재직자. 단시간도 주 15시간 이상이면 전액"]);
    expect(2_144_500 / 2).toBe(1_072_250);
  });

  it("맨 위의 '바로 찾기' 줄은 글 안에 있는 자리만 가리킨다", () => {
    const targets = [...article.matchAll(/<a href="#([^"]+)"/g)].map(([, id]) => id);
    expect(targets).toEqual(["leave", "ordinary-wage", "payday", "civil", "part-time", "unpaid", "average", "holiday-work"]);
    for (const id of targets) expect(article.match(new RegExp(` id="${id}"`, "g")), id).toHaveLength(1);
  });
});

describe("세후 금액", () => {
  const net = (annual: number, gross: number) => calcBonusNet(annual, gross, 0, true, INSURANCE_RATES_2027).net;
  const man = (value: number) => (Math.round(value / 1000) / 10).toFixed(1);

  it("쪽 위쪽 표 — 연봉 3,000만~6,000만원, 상여금 50만·100만·200만원", async () => {
    const html = await page();
    for (const bonus of [50, 100, 200]) expect(cells(html, `${bonus}만원`), `${bonus}만원`).toEqual([`${bonus}만원`, ...[30, 40, 50, 60].map((salary) => `${man(net(salary * 1e6, bonus * 1e4))}만`)]);
  });

  it("글 속의 59만3,000원·30만원·100만원", () => {
    expect(article).toContain(`59만3,000원은 연봉 4,000만원이면 세후 약 ${man(net(40e6, 593_000))}만원입니다`);
    expect(article).toContain(`30만원을 받으면 연봉 3,000만원은 ${man(net(30e6, 300_000))}만원, 4,000만원은 ${man(net(40e6, 300_000))}만원, 5,000만~6,000만원은 ${man(net(50e6, 300_000))}만원이 남습니다`);
    expect(man(net(60e6, 300_000))).toBe(man(net(50e6, 300_000)));
    expect(article).toContain(`연봉 8,000만원은 약 ${man(net(80e6, 1_000_000))}만원, 1억원은 약 ${man(net(100e6, 1_000_000))}만원입니다`);
  });
});

describe("검색에 나가는 글", () => {
  it("제목은 34자, 설명은 126자를 넘지 않고, 설명이 말하는 것은 쪽에 있다", async () => {
    const { metadata } = await import("@/app/calc/holiday-bonus/page");
    const title = String((metadata.title as { absolute?: string }).absolute ?? metadata.title).replace(/ \| 머니샐러리$/, "");
    expect(title).toBe("2027 설 상여금 세후 금액표 — 지급일, 받고 퇴사");
    expect(title.length).toBeLessThanOrEqual(34);
    expect(String(metadata.description).length).toBeLessThanOrEqual(126);
    for (const id of ["payday", "leave", "unpaid", "ordinary-wage", "holiday-work"]) expect(article).toContain(` id="${id}"`);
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
    expect(html).toContain("아니요. 규정에 적힌 기준일(지급일 또는 설날)에 재직 중이었다면 그 뒤에 그만둬도 돌려줄 필요가 없습니다.");
    expect(html).toContain("그 전에 그만두면 못 받거나, 미리 받은 돈을 돌려줘야 할 수 있습니다.");
    expect(html).toContain("5인 미만 사업장에서 일하거나 주 15시간 미만으로 일하기로 한 사람은 일한 시간만큼인 85,600원입니다.");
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
