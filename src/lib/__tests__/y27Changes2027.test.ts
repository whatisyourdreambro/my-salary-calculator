// /tax-reform-2026 '2027년 달라지는 제도' (2026-12-27) — 숫자를 손 계산과 견주고, 날짜순 표의 근거·링크·차례와 광고 자리를 고정한다.
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createElement, type AnchorHTMLAttributes } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

const { ad } = vi.hoisted(() => ({ ad: (name: string) => () => `[[${name}]]` }));
vi.mock("@/components/AppLink", () => ({ default: (props: AnchorHTMLAttributes<HTMLAnchorElement>) => createElement("a", props) }));
vi.mock("@/components/AdPlacement", () => ({
  HomeTopAd: ad("HomeTopAd"), InArticleAd: ad("InArticleAd"), CalcResultAd: ad("CalcResultAd"), GuideMidAd: ad("GuideMidAd"), MultiplexAd: ad("MultiplexAd"),
}));
vi.mock("@/components/CoupangBanner", () => ({ default: ad("CoupangBanner") }));
vi.mock("@/components/ShareButtons", () => ({ default: () => null }));
vi.mock("@/components/RelatedCalculators", () => ({ default: () => null }));

import Page, { metadata } from "@/app/tax-reform-2026/page";
import { MINIMUM_WAGE_2027 } from "@/config/minimumWage";
import { buildSeasonLinks, SEASON_REST } from "@/config/seasonLinks";
import { UNEMPLOYMENT_BENEFIT_2026 } from "@/config/unemploymentBenefit";
import { CALC_AFTER_ADS_FACTS } from "@/components/CalcAfterAdsLink";
import { YEAR_END_REFORM_2027 } from "@/data/yearEndTaxHub";
import * as C from "@/lib/changes2027";
import { koGuideCards } from "@/lib/guidesData";
import { searchEntries } from "@/lib/searchIndex";
import { allCalculators } from "@/lib/simpleCalculators";
import { INSURANCE_RATES_2027 } from "@/lib/taxConstants2027";
import { withholdingIncomeTax2026 } from "@/lib/withholdingTaxTable2026";

const html = renderToStaticMarkup(createElement(Page));
const body = html.replace(/<script[\s\S]*?<\/script>/g, "");
const plain = (s: string) =>
  s.replace(/<!-- -->/g, "").replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const text = plain(body);
const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;
const rows = C.DATED_CHANGES.flatMap((g) => g.rows);
const row = (id: string) => rows.find((r) => r.id === id)!;
/** '이 표의 첫 칸' 이 key 로 시작하는 줄의 칸들 */
const cells = (key: string) =>
  [...body.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)]
    .map(([, tr]) => [...tr.matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/g)].map(([, c]) => plain(c)))
    .find((c) => c[0]?.startsWith(key));

/** 고용보험 0.9% → 1.0% 안(1천분의 18 → 20)이 정본 요율에 들어왔나 — 시험은 두 경우를 모두 안다 */
const EI = INSURANCE_RATES_2027.EMPLOYMENT_INSURANCE;
const OPEN = EI < 0.01;

describe("월급 300만원 — 손 계산과 같다", () => {
  /** 10원 미만 버림 */
  const cut = (v: number) => Math.floor(Math.round(v) / 10) * 10;
  /** 국민연금은 월 659만원까지. 소득세는 근로소득 간이세액표(본인 1명), 지방소득세는 그 10% */
  const net = (pay: number, pension: number, careRatio: number, employment = 0.009) => {
    const health = cut(pay * 0.03595);
    const tax = withholdingIncomeTax2026(pay);
    return pay - cut(Math.min(pay, 6_590_000) * pension) - health - cut(health * careRatio) - cut(pay * employment) - tax - cut(tax * 0.1);
  };

  it("300만원: 2,626,700원 → 2,618,380원, 8,320원 줄어든다(국민연금 7,500원, 장기요양 820원). 고용보험이 1.0% 면 3,000원 더", () => {
    expect([net(3_000_000, 0.0475, 0.1314), net(3_000_000, 0.05, 0.139), net(3_000_000, 0.05, 0.139, 0.01)]).toEqual([2_626_700, 2_618_380, 2_615_380]);
    expect(C.EXAMPLE).toEqual({
      monthly: 3_000_000, y2026: 2_626_700, pension: 7_500, care: 820,
      ...(OPEN ? { y2027: 2_618_380, less: 8_320, employment: 0 } : { y2027: 2_615_380, less: 11_320, employment: 3_000 }),
    });
  });

  it("월급별 표의 일곱 줄도 같다. 659만원이 넘으면 국민연금 증가액은 16,480원", () => {
    expect(C.NET_PAY_ROWS.map((r) => r.monthly / 10_000)).toEqual([250, 300, 350, 400, 500, 600, 700]);
    for (const r of C.NET_PAY_ROWS) {
      expect([r.y2026, r.y2027], String(r.monthly)).toEqual([net(r.monthly, 0.0475, 0.1314), net(r.monthly, 0.05, 0.139, EI)]);
      expect(r.less).toBe(r.y2026 - r.y2027);
    }
    expect(C.NET_PAY_ROWS.at(-1)!.pension).toBe(329_500 - 313_020);
    expect(cells("400만원")).toEqual(["400만원", won(net(4_000_000, 0.0475, 0.1314)), won(net(4_000_000, 0.05, 0.139, EI)), OPEN ? "11,090원" : "15,090원"]);
  });

  it("고용보험 1.0% 안(1천분의 18 → 20)이 공포되면 300만원에서 3,000원이 더 빠진다", () => {
    expect(C.EMPLOYMENT_PLAN_LABEL).toBe("1.0%");
    expect(C.EMPLOYMENT_PLAN_MORE).toBe(3_000);
  });
});

describe("첫 화면 — 요율은 정본 상수에서", () => {
  it("여섯 줄과 실수령 줄", () => {
    expect(C.KEY_ROWS.map((r) => [r.label, r.y2026, r.y2027])).toEqual([
      ["최저임금 시급", "10,320원", "10,700원"],
      ["프리랜서 원천징수", "3.3%", "2.2%"],
      ["국민연금 본인 부담", "4.75%", "5.0%"],
      ["건강보험 본인 부담", "3.595%", "3.595%"],
      ["장기요양 (건강보험료의)", "13.14%", "13.90%"],
      ["고용보험 본인 부담", "0.9%", `${(INSURANCE_RATES_2027.EMPLOYMENT_INSURANCE * 100).toFixed(1)}%`],
    ]);
    expect(cells("월급 300만원 실수령")).toEqual(["월급 300만원 실수령", won(C.EXAMPLE.y2026), won(C.EXAMPLE.y2027)]);
    expect(text).toContain("회사 몫까지 합치면 국민연금은 10.0%, 건강보험은 7.19%(그대로)입니다.");
  });

  it("고용보험 인상안이 요율에 들어오기 전에만 '공포되지 않아' 문장과 대기 줄이 보인다", () => {
    expect(C.EMPLOYMENT_OPEN).toBe(OPEN);
    expect(text.includes("고용보험은 1.0% 인상안이 2026년 12월 27일까지 공포되지 않아 0.9%로 계산했습니다.")).toBe(OPEN);
    expect(C.OPEN_ITEMS.some((i) => i.id === "employment-rate")).toBe(OPEN);
    expect(rows.some((r) => r.id === "employment-rate")).toBe(!OPEN);
  });
});

describe("제목과 설명", () => {
  it("제목 34자, 설명 126자 이하이고 설명에 숫자가 셋 이상 있다", () => {
    const title = (metadata.title as { absolute: string }).absolute.replace(" | 머니샐러리", "");
    expect(title).toBe("2027년 달라지는 제도: 월급·세금·보험·휴가 한눈에");
    expect([...title].length).toBeLessThanOrEqual(34);
    const description = metadata.description as string;
    expect([...description].length).toBeLessThanOrEqual(126);
    for (const n of [won(MINIMUM_WAGE_2027.hourly), "5.0%", "2.2%", won(C.EXAMPLE.less)]) expect(description).toContain(n);
    expect(plain(/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(body)![1])).toBe("2027년 달라지는 제도: 월급·세금·보험·휴가");
  });

  it("상대 연도와 틀렸던 출처 날짜가 없다", () => {
    expect(text).not.toMatch(/올해|내년|작년|새해|2026\.12\.8|2026년 12월 8일/);
  });

  it("드문 글자(뗍·맺·뉜) 하나 때문에 90KB 안팎의 글꼴 조각을 더 받지 않는다", () => {
    expect(text).not.toMatch(/[뗍맺뉜]/);
  });
});

describe("날짜순 표", () => {
  it("날짜 차례이고 이름이 겹치지 않으며, 줄마다 무엇이 달라지는지 문장으로 시작한다", () => {
    const from = C.DATED_CHANGES.map((g) => g.from);
    expect(from).toEqual([...from].sort());
    expect(new Set(rows.map((r) => r.id)).size).toBe(rows.length);
    expect(rows.length).toBe(OPEN ? 23 : 24);
    for (const r of rows) {
      expect(r.change, r.id).toMatch(/니다$/);
      expect(text, r.id).toContain(r.change);
      expect(cells(r.change)?.[1], r.id).toBe(`${r.before} → ${r.after}`);
    }
    // 사람들이 많이 치는 '프리랜서 3.3 2.2' 는 위에서 둘째
    expect(rows.slice(0, 3).map((r) => r.id)).toEqual(["minimum-wage", "freelancer", "pension"]);
  });

  it("줄마다 조문이나 결정일이 있고 출처는 정부 누리집이다. 맨 아래 근거 목록에 모두 보인다", () => {
    const sources = body.slice(body.indexOf('id="source"'));
    for (const r of rows) {
      expect(r.basis, r.id).toMatch(/제\d+조|2026-\d\d-\d\d/); // 조문이나 결정일
      expect(r.source, r.id).toMatch(/^https:\/\/www\.(law|moel|mohw|fsc)\.go\.kr\//);
      expect(plain(sources), r.id).toContain(r.basis);
    }
    for (const i of C.OPEN_ITEMS) expect(i.source, i.id).toMatch(/^https:\/\/www\.(moel|mohw|mpm|mofe)\.go\.kr\//);
  });

  it("바로 계산되는 값 — 최저임금 차이, 실업급여 하한(최저시급 80%, 8시간), 상한보다 높은 하한", () => {
    expect(row("minimum-wage").change).toBe("최저시급이 380원 오릅니다");
    expect(row("minimum-wage").who).toContain("2,236,300원");
    expect(row("unemployment-floor").after).toBe(won(10_700 * 0.8 * 8));
    expect(10_700 * 0.8 * 8).toBeGreaterThan(UNEMPLOYMENT_BENEFIT_2026.DAILY_UPPER);
    expect(row("unemployment-floor").who).toContain("상한 68,100원보다 높아");
    expect(row("pension-cap").before).toBe("월 659만원");
  });

  it("다른 쪽이 말하는 값과 같다 — 연말정산 허브의 개정표, 중소기업 감면 권역표", () => {
    const hub = (item: string) => YEAR_END_REFORM_2027.rows.find((r) => r.item === item)!;
    expect(hub("월세 세액공제").after).toContain("연 1,400만원");
    expect(row("rent").after).toContain("1,400만원");
    expect(hub("부양가족 기본공제 소득요건").after).toContain("300만원");
    expect(row("dependent").after).toContain("300만원");
    expect(hub("혼인세액공제").after).toContain("공제 없음");
    const facts = CALC_AFTER_ADS_FACTS.get("/calc/smb-income-tax-break")!;
    expect(facts.rows.map((r) => r[1])).toEqual(["90%, 5년", "90%, 6년", "90%, 7년", "90%, 10년"]);
    expect(row("smb").who).toContain("5년에서 지역별 5~10년으로");
    expect(text).toContain("5·6·7·10년 동안 90%");
  });
});

describe("아직 정해지지 않은 것", () => {
  it("확인한 날을 적고, 확정된 것처럼 말하지 않는다", () => {
    const open = body.slice(body.indexOf('id="undecided"'), body.indexOf("[[GuideMidAd]]"));
    expect(open).toContain('<time dateTime="2026-12-27">2026년 12월 27일</time>');
    for (const i of C.OPEN_ITEMS) {
      expect(plain(open)).toContain(i.title);
      expect(i.text, i.id).toMatch(/개정안|시행령안|고시안|법안|않았습니다|계획입니다|확정됩니다/);
    }
    // 날짜순 표에는 대기 항목이 없다
    const dated = body.slice(body.indexOf('id="dates"'), body.indexOf("[[InArticleAd]]"));
    expect(plain(dated)).not.toMatch(/80만원|225만원|3\.9%|아동기본수당|상병수당/);
  });
});

describe("링크, 구조화 데이터, 광고 자리", () => {
  const hrefs = [...new Set([...body.matchAll(/href="([^"]+)"/g)].map((m) => m[1]))];
  const ids = new Set([...body.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));

  it("쪽 안의 바로 가기는 모두 있는 곳을 가리킨다", () => {
    const anchors = hrefs.filter((h) => h.startsWith("#"));
    expect(anchors.length).toBeGreaterThan(10);
    for (const a of anchors) expect(ids.has(a.slice(1)), a).toBe(true);
    expect(ids.has("already-2026")).toBe(true); // /calc/dividend-tax-quick 과 배당 글이 바로 잇는다
  });

  it("사이트 안의 링크는 모두 있는 쪽이다", () => {
    const guides = new Set(koGuideCards.map((g) => `/guides/${g.slug}`));
    const calcs = new Set(allCalculators.map((c) => `/calc/${c.slug}`));
    const internal = hrefs.filter((h) => h.startsWith("/"));
    expect(internal.length).toBeGreaterThan(20);
    for (const h of internal) {
      const path = h.split("#")[0];
      const ok = guides.has(path) || calcs.has(path) || existsSync(resolve(process.cwd(), `src/app${path}/page.tsx`)) || /^\/table\/2027\/monthly$/.test(path);
      expect(ok, h).toBe(true);
    }
  });

  it("접힌 질문과 FAQPage 가 같다", () => {
    const visible = [...body.matchAll(/<details[\s\S]*?<\/details>/g)].map(([d]) => [plain(/<summary[^>]*>([\s\S]*?)<\/summary>/.exec(d)![1]), plain(/<p class="faq-answer[^>]*>([\s\S]*?)<\/p>/.exec(d)![1])]);
    const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap(([, s]) => { const d = JSON.parse(s) as unknown; return (Array.isArray(d) ? d : [d]) as Record<string, unknown>[]; });
    const faq = ld.find((d) => d["@type"] === "FAQPage") as { mainEntity: { name: string; acceptedAnswer: { text: string } }[] };
    expect(visible).toHaveLength(6);
    expect(faq.mainEntity.map((q) => [q.name, q.acceptedAnswer.text])).toEqual(visible);
  });

  it("광고 차례는 그대로이고, 긴 글은 마지막 광고 아래에만 있다", () => {
    expect([...body.matchAll(/\[\[(\w+)\]\]/g)].map((m) => m[1])).toEqual(["CalcResultAd", "InArticleAd", "GuideMidAd", "CoupangBanner", "MultiplexAd", "HomeTopAd"]);
    const at = (needle: string) => { const i = body.indexOf(needle); expect(i, needle).toBeGreaterThan(-1); return i; };
    const chain = ['id="january"', "[[CalcResultAd]]", 'id="dates"', "[[InArticleAd]]", 'id="pay"', 'id="undecided"', "[[GuideMidAd]]", "<details", "[[CoupangBanner]]", "[[HomeTopAd]]"].map(at);
    expect(chain).toEqual([...chain].sort((a, b) => a - b));
    for (const id of ["tax", "realestate", "reform-phaseout-heading", "more-reform", "insurance", "leave", "family", "same", "already-2026", "tax-passed", "source"]) {
      expect(at(`id="${id}"`), id).toBeGreaterThan(at("[[HomeTopAd]]"));
    }
  });
});

describe("이름 — 메뉴와 검색", () => {
  it("머리글 메뉴와 푸터가 새 이름을 쓴다", () => {
    const link = SEASON_REST.find((l) => l.href === "/tax-reform-2026")!;
    expect([link.header!.name, link.footer!.name]).toEqual(["2027년 달라지는 제도", "2027년 달라지는 제도"]);
    expect(buildSeasonLinks("JAN").some((l) => l.href === "/tax-reform-2026")).toBe(true);
  });

  it.each(["2027년 달라지는 것", "2027년 달라지는 제도", "2027년 바뀌는 제도", "2027 노동법 개정", "세법개정안", "2027 세법개정"])("사이트 검색 '%s' → 첫 결과", (q) => {
    expect(searchEntries(q, 5)[0]?.href).toBe("/tax-reform-2026");
  });

  it("종전 이름이 다른 쪽의 링크 글에 남아 있지 않다", () => {
    for (const p of ["credit-card-deduction-2026", "tax-changes-2026", "tax-rates-2026", "year-end-tax", "year-end-tax-2027", "year-end-tax-checklist"]) {
      const s = readFileSync(resolve(process.cwd(), `src/app/${p}/page.tsx`), "utf8");
      expect(s, p).not.toMatch(/세법개정안? 총정리/);
      expect(s, p).toContain("2027년 달라지는 제도");
    }
  });
});
