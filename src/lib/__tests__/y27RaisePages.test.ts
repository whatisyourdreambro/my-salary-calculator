// 연봉협상 철(1~3월) 다섯 쪽 — /salary-raise-2026 과 가이드 네 편(이직 인상률·협상 결렬·동결과 삭감·연봉 계약서). 2026-12-26 새로 씀.
//
// 지키는 것
//  1) 글과 표의 숫자가 src/data/payRaiseStats.ts(원문에서 두 사람이 따로 읽은 값)와 같다. 비율은 사람 수·금액으로 다시 셈해 맞춰 본다.
//  2) 제목은 찾는 말로 시작하고 34자 이하, 검색 설명은 126자 이하이며 사이트 안에서 겹치지 않는다.
//  3) 광고의 종류와 차례, 첫 광고 위의 표, 마지막 광고 아래의 표 자리.
//  4) 다섯 쪽이 서로 이어지고 다른 쪽(실업급여·연차별 연봉·최저임금·오퍼 비교·상장사 인상률)으로 이어진다. 있는 주소만 쓴다.
//  5) 근거가 없던 말(15~30%, 3~6% …)과 틀린 안내가 되살아나지 않는다. 예외는 답과 함께 적혀 있다.
import { readFileSync } from "node:fs";
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/salary-raise-2026" }));
vi.mock("@/components/AppLink", () => ({ default: ({ children, ...props }: { children: ReactNode }) => createElement("a", props, children) }));
vi.mock("@/components/AdPlacement", () => {
  const ad = (name: string) => {
    const MockAd = () => createElement("div", { "data-test-ad": name });
    MockAd.displayName = `MockAd(${name})`;
    return MockAd;
  };
  return { HomeTopAd: ad("home-top"), InArticleAd: ad("in-article"), CalcResultAd: ad("calc-result"), GuideMidAd: ad("guide-mid"), MultiplexAd: ad("multiplex") };
});
vi.mock("@/components/CoupangBanner", () => ({ default: () => createElement("div", { "data-test-ad": "coupang" }) }));
vi.mock("@/components/ShareButtons", () => ({ default: () => null }));
vi.mock("@/components/RelatedCalculators", () => ({ default: () => createElement("nav", { "data-test": "related" }) }));

import SalaryRaisePage, { metadata as raiseMetadata } from "@/app/salary-raise-2026/page";
import { RECENT_AVERAGE } from "@/app/salary-raise-2026/raiseMath";
import { MINIMUM_WAGE_2026, MINIMUM_WAGE_2027 } from "@/config/minimumWage";
import * as S from "@/data/payRaiseStats";
import { qnaData } from "@/data/qnaData";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { getGuideRelatedCalcs, SALARY_PAGE_GUIDES } from "@/lib/crossLink";
import { extractGuideFaqs } from "@/lib/guideFaq";
import { getGuidePrimaryCalculator } from "@/lib/guidePrimaryCalculator";
import { koGuides } from "@/lib/guidesContent";
import { guideCards } from "@/lib/guidesMeta.generated";
import { guideSupplements } from "@/lib/guides/supplements";
import urlLedger from "../../../scripts/url-ledger.snapshot.json";

const JOB_CHANGE = "job-change-salary-jump-2026";
const BROKEN = "salary-negotiation-real-scripts-2026";
const FREEZE = "salary-negotiation-secret";
const CONTRACT = "work-contract-check-7-2026";
const SLUGS = [JOB_CHANGE, BROKEN, FREEZE, CONTRACT] as const;

const guide = (slug: string) => koGuides.find((g) => g.slug === slug)!;
/** 본문 + 광고 아래 보강 */
const full = (slug: string) => `${guide(slug).content}\n${guideSupplements[slug]}`;
const plain = (html: string) => html.replaceAll("<!-- -->", "").replace(/<[^>]+>/g, " ").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
/** 공개된 주소 목록(사이트맵 원장) */
const knownPaths: ReadonlySet<string> = new Set(["/", ...urlLedger.sitemap]);
const pct = (n: number) => `${n.toFixed(1)}%`;
const chars = (s: string) => [...s].length;
/** 표 한 줄의 칸 글자 */
const rowsOf = (html: string) => [...html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g)].map(([, row]) => [...row.matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/g)].map(([, cell]) => plain(cell)));
const hasRow = (html: string, cells: readonly string[]) => rowsOf(html).some((row) => row.length === cells.length && row.every((c, i) => c === cells[i]));

const page = renderToStaticMarkup(createElement(SalaryRaisePage)).replaceAll("<!-- -->", "");
const pageText = plain(page);

describe("1) 자료 — 비율이 금액·사람 수와 맞는다", () => {
  const grow = (now: number, before: number) => Math.round((now / before - 1) * 1000) / 10 + 0; // + 0: 광업의 -0 을 0 으로
  it("2025년 인상률은 2024·2025년 월평균으로 다시 셈한 값과 같다(사람 수 여섯 묶음, 업종 17곳 모두)", () => {
    expect(S.PAY_GROWTH_BY_INDUSTRY_2025).toHaveLength(17); // 조사가 내는 업종 전부 — 몇 곳만 고르면 빠진 업종을 알 수 없다
    for (const [name, before, now, rise] of [...S.PAY_GROWTH_BY_HEADCOUNT_2025, ...S.PAY_GROWTH_BY_INDUSTRY_2025]) expect(grow(now, before), name).toBe(rise);
    const industries = S.PAY_GROWTH_BY_INDUSTRY_2025.map((r) => r[3]);
    expect(industries).toEqual([...industries].sort((a, b) => b - a));
    expect(S.PAY_GROWTH.find((r) => r.size === "300명 이상")!.month2025).toBe(S.PAY_GROWTH_BY_HEADCOUNT_2025.at(-1)![2]);
  });
  it("이직 통계의 비율이 사람 수와 맞고, 금액 묶음의 합이 전체와 0.2%p 안에서 같다", () => {
    for (const [name, movers, up, down, upShare, downShare] of S.MOVE_BY_OLD_PAY) {
      // 사람 수가 천 명 단위라 0.6%p 까지 어긋날 수 있다
      expect(Math.abs((up / movers) * 100 - upShare), name).toBeLessThan(0.6);
      expect(Math.abs((down / movers) * 100 - downShare), name).toBeLessThan(0.6);
    }
    const [, up, down] = S.MOVE_BY_AGE[0];
    expect(Math.abs(S.MOVE_BY_AMOUNT.reduce((n, r) => n + r[1], 0) - up)).toBeLessThan(0.2);
    expect(Math.abs(S.MOVE_BY_AMOUNT.reduce((n, r) => n + r[2], 0) - down)).toBeLessThan(0.2);
    for (const [name, workers, movers, rate] of S.MOVE_RATE_BY_AGE) expect(Math.abs((movers / workers) * 100 - rate), name).toBeLessThan(0.06);
    for (const [name, , ...shares] of S.MOVE_BY_COMPANY_SIZE) expect(Math.abs(shares.reduce((a, b) => a + b, 0) - 100), name).toBeLessThan(0.15);
    expect(S.MOVE_BY_YEAR.at(-1)!.slice(1)).toEqual([up, down]);
  });
  it("2027년 최저임금 인상률이 정본 상수와 맞고, 계산기 안내 글의 평균이 자료와 같다", () => {
    expect(grow(MINIMUM_WAGE_2027.hourly, MINIMUM_WAGE_2026.hourly)).toBe(S.FIXED_2027.minimumWage);
    expect(RECENT_AVERAGE).toEqual({ total: S.PAY_GROWTH[0].totalYtd, base: S.PAY_GROWTH[0].baseYtd });
    expect(grow(S.NTS_AVERAGE_PAY.y2025, S.NTS_AVERAGE_PAY.y2024)).toBe(S.NTS_AVERAGE_PAY.changePercent);
  });
  it("임금협약 회사는 모두 회사 연봉 쪽이 있고, 비율마다 기준과 출처가 있다", () => {
    const ids = new Set(companyRepository.getAll().map((c) => c.id));
    for (const d of [...S.WAGE_DEALS_2026, ...S.WAGE_DEALS_2026_WON]) {
      expect(ids.has(d.companyId), d.name).toBe(true);
      expect(d.source.url, d.name).toMatch(/^https:\/\//);
    }
    for (const d of S.WAGE_DEALS_2026) expect(d.basis.length, d.name).toBeGreaterThan(2);
    expect(new Set(S.WAGE_DEALS_2026.map((d) => d.companyId)).size).toBe(S.WAGE_DEALS_2026.length);
  });
});

describe("2) /salary-raise-2026", () => {
  const header = page.slice(page.indexOf("<h1"), page.indexOf('data-test-ad="home-top"'));
  const tail = page.slice(page.lastIndexOf("data-test-ad="));

  it("h1 과 첫 두 문장, 첫 표가 첫 광고 위에서 답한다", () => {
    const [all] = S.PAY_GROWTH;
    expect(header).toMatch(/<h1[^>]*>연봉 인상률 2027<\/h1>/);
    expect(plain(header)).toContain(`2026년 1~9월 평균 월급은 1년 전보다 ${pct(all.totalYtd)} 올랐습니다. 기본급과 고정 수당은 ${pct(all.baseYtd)} 입니다.`);
    for (const r of S.PAY_GROWTH) expect(hasRow(header, [r.size, pct(r.total2025), pct(r.totalYtd), pct(r.baseYtd)]), r.size).toBe(true);
    expect(rowsOf(header)).toHaveLength(4); // 줄을 더하면 첫 광고가 내려간다
  });

  it("광고의 종류와 차례가 종전과 같고, 광고 바로 위에는 제목·계산기·카드·글·링크가 종전 차례대로 있다", () => {
    const order = [...page.matchAll(/data-test-ad="([a-z-]+)"/g)].map((m) => m[1]);
    expect(order).toEqual(["home-top", "in-article", "calc-result", "guide-mid", "coupang", "multiplex"]);
    const at = (needle: string) => page.indexOf(needle);
    const marks = ["<h1", 'data-test-ad="home-top"', 'id="current-salary"', 'data-test-ad="in-article"', "인상률을 견줄 때 함께 볼 숫자", 'data-test-ad="calc-result"', "연봉협상 전에 확인할 8가지", "협상할 때 숫자로 말하는 법", 'data-test-ad="guide-mid"', "참고용 계산입니다", 'data-test-ad="coupang"', "자주 묻는 질문", 'data-test="related"', 'data-test-ad="multiplex"', 'id="raise-benchmarks"'];
    const positions = marks.map(at);
    expect(positions.every((p) => p >= 0), marks.filter((m) => at(m) < 0).join()).toBe(true);
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
  });

  it("마지막 광고 아래 표가 자료와 같다 — 크기별·업종별·해마다·회사별", () => {
    const man = (won: number) => `${Math.round(won / 10_000).toLocaleString("ko-KR")}만원`;
    for (const [name, , now, total, base] of [...S.PAY_GROWTH_BY_HEADCOUNT_2025, ...S.PAY_GROWTH_BY_INDUSTRY_2025]) expect(hasRow(tail, [name, man(now), pct(total), pct(base)]), name).toBe(true);
    for (const [year, rise] of S.AGREED_RISE_BY_YEAR) expect(hasRow(tail, [`${year}년`, pct(rise)]), String(year)).toBe(true);
    for (const d of S.WAGE_DEALS_2026) expect(hasRow(tail, [d.name, pct(d.percent), d.basis]), d.name).toBe(true);
    for (const s of Object.values(S.PAY_RAISE_SOURCES)) if (s !== S.PAY_RAISE_SOURCES.moves) expect(tail).toContain(s.url.replaceAll("&", "&amp;"));
  });

  it("전망과 한도를 확정된 인상률처럼 쓰지 않는다", () => {
    expect(pageText).toContain("2027년 평균 연봉 인상률은 아직 없습니다");
    expect(pageText).toContain("6.5%에는 반도체 회사의 성과급이 들어 있어서, 기본급이 그만큼 오른다는 뜻이 아닙니다");
    expect(pageText).toContain("기관이 쓸 수 있는 인건비의 한도이고 한 사람의 인상률이 아님");
    // 국세청 평균은 까닭과 함께 마지막 광고 아래에만 쓴다
    expect(plain(header)).not.toContain("국세청");
    expect(plain(tail)).toContain("2024년 4,475만원에서 2025년 4,634만원으로 3.6% 늘었습니다. 몇 달만 일한 사람의 금액도 그대로 들어 있어");
    // 300명 미만을 중소기업이라고 바꿔 부르지 않는다
    expect(pageText).toContain("회사를 매출액으로 나눈 중소기업 일자리");
    expect(pageText).not.toMatch(/중소기업\(300명 미만\)|300명 미만 중소기업/);
  });
});

describe("3) 가이드 — 표의 숫자가 자료와 같다", () => {
  it("이직 인상률: 나이·금액·옮기기 전 월급·해마다·회사 규모·이동률", () => {
    const html = full(JOB_CHANGE);
    for (const [name, up, down] of [...S.MOVE_BY_AGE, ...S.MOVE_BY_AMOUNT]) expect(hasRow(html, [name, pct(up), pct(down)]), name).toBe(true);
    for (const [name, , , , up, down] of S.MOVE_BY_OLD_PAY) expect(hasRow(html, [name, pct(up), pct(down)]), name).toBe(true);
    for (const [year, up, down] of S.MOVE_BY_YEAR) expect(hasRow(html, [`${year}년`, pct(up), pct(down)]), String(year)).toBe(true);
    for (const [name, , ...shares] of S.MOVE_BY_COMPANY_SIZE) expect(hasRow(html, [name, ...shares.map(pct)]), name).toBe(true);
    const people = (thousand: number) => `${Math.floor(thousand / 10)}만 ${thousand % 10}천 명`;
    for (const [name, left, , share] of S.SMALL_TO_LARGE_BY_AGE) expect(hasRow(html, [name, people(left), pct(share)]), name).toBe(true);
    for (const [name, , movers, rate] of S.MOVE_RATE_BY_AGE) expect(hasRow(html, [name, people(movers), pct(rate)]), name).toBe(true);
    const text = plain(html);
    const [under25, to50, to100, to200, over200] = S.MOVE_BY_AMOUNT;
    const half = Math.round(((under25[1] + to50[1]) / S.MOVE_BY_AGE[0][1]) * 100);
    expect(half).toBe(49); // '그 절반쯤은 오른 돈이 한 달 50만원 미만'
    expect(text).toContain("그 절반쯤은 오른 돈이 한 달 50만원 미만이었습니다");
    expect(text).toContain(`한 달 100만원 이상 오른 사람은 ${pct(to200[1] + over200[1])}`);
    expect(text).toContain(`100만원 이상 줄어든 사람은 ${pct(to200[2] + over200[2])}`);
    expect(text).toContain(`한 달 25만원 이상 오른 사람은 열에 넷쯤(${pct(to50[1] + to100[1] + to200[1] + over200[1])})`);
    expect(text).toContain(`대기업 ${S.JOB_PAY_2024_12.large.monthManwon}만원, 중소기업 ${S.JOB_PAY_2024_12.smallMid.monthManwon}만원`);
    expect(text).toContain(`평균 월급이 ${pct(S.PAY_GROWTH[0].total2025)} 올랐듯이`);
    expect(text).toContain("이 표만으로 이직이 낫다고 할 수는 없습니다");
  });

  it("협상 결렬: 임금을 정한 때와 2023년 교섭 결과, 설문의 표본", () => {
    const text = plain(guide(BROKEN).content);
    const m = S.SETTLED_BY_MONTH_2024;
    expect(text).toContain(`1월에만 ${pct(m.january)}, 3월까지 ${pct(m.untilMarch)}가 그해 임금을 정했습니다(고용노동부, 조사에 답한 ${m.respondents.toLocaleString("ko-KR")}곳)`);
    const b = S.BARGAINING_2023;
    expect(hasRow(guide(BROKEN).content, ["2023년", pct(b.firstOffer), pct(b.firstDemand), pct(b.final)])).toBe(true);
    // 23.5%는 응답자 1,305명이 아니라 연봉협상을 한 사람(그 40.7%) 가운데의 비율이다(이투데이 2026-03-03)
    expect(text).toContain(`직장인 ${S.INCRUIT_2026.sample.toLocaleString("ko-KR")}명)에서는 연봉협상을 한 사람의 23.5%가 협상 뒤 조정을 신청했고, 그 가운데 48.0%가 연봉이 올랐다고 답했습니다`);
  });

  it("동결·삭감: 최저임금·물가로 셈한 값과 설문, 20% 표", () => {
    const text = plain(guide(FREEZE).content);
    expect(text).toContain(`시간급 ${MINIMUM_WAGE_2027.hourly.toLocaleString("ko-KR")}원, 주 40시간이면 월 ${MINIMUM_WAGE_2027.monthly.toLocaleString("ko-KR")}원`);
    expect(text).toContain(`2026년 1~11월 물가는 1년 전보다 ${pct(S.CPI.janNov2026)} 올랐습니다`);
    expect(text).toContain(`약 ${Math.round(5_000 / (1 + S.CPI.janNov2026 / 100)).toLocaleString("ko-KR")}만원어치`);
    expect(text).toContain(`${pct(S.INCRUIT_2026.frozen)}가 동결, ${pct(S.INCRUIT_2026.cut)}가 삭감`);
    for (const before of [250, 300, 400, 500]) expect(hasRow(full(FREEZE), [`${before}만원`, `${before * 0.8}만원 이하`]), String(before)).toBe(true);
  });

  it("연봉 계약서: 수습의 하한은 2027년 최저임금의 90%", () => {
    expect(plain(guideSupplements[CONTRACT])).toContain(`2027년은 시간당 ${(MINIMUM_WAGE_2027.hourly * 0.9).toLocaleString("ko-KR")}원`);
  });
});

describe("4) 답과 예외를 함께 적는다", () => {
  const T = (slug: string) => plain(full(slug));
  it("결렬과 실업급여: 결렬만으로는 안 되고, 계약직은 따로, 고용센터에 먼저", () => {
    const body = plain(guide(BROKEN).content);
    for (const s of ["그 사실만으로는 실업급여를 받을 수 없습니다", "정당한 사유로 인정", "제한될 수 있음", "그만두기 전에 사는 곳의 고용센터에 먼저 물어보세요", "보수를 받은 날이 180일 이상", "깎인 계약서에 서명했는지도 따집니다", "합리적인 이유 없이 연봉계약을 거부하면 회사가 계약을 끝낼 이유가 될 수 있다고도 봅니다"]) expect(body, s).toContain(s);
    expect(body).not.toMatch(/계약직은 재계약을 거부하면 받을 수 없/);
    // 통보만 받았을 때의 답은 검색용 자료(FAQPage)로 따로 읽히므로 예외를 그 답 안에 적는다
    const notice = extractGuideFaqs(full(BROKEN)).find((f) => f.question.startsWith("협상 없이 연봉을 통보만"))!;
    for (const s of ["단체협약, 바뀐 회사 규정, 평가로 연봉을 정하는 제도는 예외", "규정이나 계약에 인상이 적혀 있지 않은 한"]) expect(notice.answer, s).toContain(s);
    // 기한과 예고의 예외 조문: 고용보험법 제40조제2항·제48조제2항, 근로기준법 제26조
    for (const s of ["24개월을 볼 수 있습니다(제40조제2항)", "최대 4년까지 늘릴 수 있습니다(제48조제2항)", "사업을 이어 갈 수 없거나"]) expect(T(BROKEN), s).toContain(s);
  });
  it("동결·삭감: 원칙이라고 쓰고 세 가지 예외, 개별 동의, 20%는 고용노동부 기준", () => {
    const body = plain(guide(FREEZE).content);
    for (const s of ["통보만으로 깎을 수 없는 것이 원칙", "2020다232136", "2018다200709", "99다67536", "인정한 판결이 있습니다(서울고등법원 2020나2048391)", "본인이 따로 동의해서 깎인 것은 인정하지 않습니다", "20%는 법 조문이 아니라 고용노동부의 기준입니다", "98다22185", "직원 5명 이상"]) expect(body, s).toContain(s);
    // 단체협약이 개인 계약의 더 높은 연봉까지 낮추는지는 확인하지 못했다 — 단정하지 않는다
    expect(T(FREEZE)).toContain("단체협약이 개인 계약으로 더 높게 정한 연봉까지 낮출 수 있는지는 경우마다 다를 수 있으니");
  });
  it("연봉 계약서: 서명하지 않아도 저절로 해고되지 않는다는 답 옆에 계약직과 평가 제도", () => {
    const body = plain(guide(CONTRACT).content);
    expect(body).toContain("저절로 해고되지 않습니다. 새로 합의할 때까지 작년 연봉이 이어지는 것이 원칙입니다. 계약직과, 회사 규정·단체협약·평가로 연봉을 정하는 회사는 다를 수 있습니다.");
    expect(body).toContain("500만원 이하 벌금입니다(근로기준법 제114조)");
    expect(T(CONTRACT)).toContain("4대보험 가입 여부와 비밀유지는 법이 꼭 적으라고 한 항목이 아닙니다");
  });
  it("법이 아닌 것과 근거 없는 말은 없다", () => {
    const all = [pageText, ...SLUGS.map((s) => `${guide(s).title} ${guide(s).description} ${T(s)}`)].join("\n");
    expect(all).not.toMatch(/15~30% 점프|골든타임|핵심인재 스카웃|몸값을 20%|업계 평균 연 임금협상/);
    expect(all).not.toMatch(/주 6일 지급|하한액의 103%|보험료율 1\.0%/); // 2026-12-26 현재 계획일 뿐인 실업급여 개편안
    expect(all).not.toMatch(/\bNaN\b|undefined|\[object|\bnull\b|Infinity/);
  });
});

describe("5) 제목·설명·카드·링크", () => {
  const titleOf = (t: unknown) => (typeof t === "string" ? t : (t as { absolute: string }).absolute).replace(" | 머니샐러리", "");
  const five = [
    { path: "/salary-raise-2026", title: titleOf(raiseMetadata.title), description: raiseMetadata.description!, starts: "연봉 인상률 2027" },
    ...[[JOB_CHANGE, "이직 연봉 인상률 평균"], [BROKEN, "연봉협상 결렬"], [FREEZE, "연봉 동결·삭감"], [CONTRACT, "연봉 계약서와 근로계약서 차이"]].map(([slug, starts]) => {
      const g = guide(slug);
      return { path: `/guides/${slug}`, title: g.metaTitle ?? g.title, description: g.metaDescription ?? g.description, starts };
    }),
  ];

  it("제목은 찾는 말로 시작하고 34자 이하, 설명은 126자 이하", () => {
    for (const p of five) {
      expect(p.title.startsWith(p.starts), `${p.path} ${p.title}`).toBe(true);
      expect(chars(p.title), p.title).toBeLessThanOrEqual(34);
      expect(chars(p.description), `${p.path} ${chars(p.description)}자`).toBeLessThanOrEqual(126);
      expect(chars(p.description), p.path).toBeGreaterThanOrEqual(80);
    }
    for (const slug of SLUGS) expect(chars(guide(slug).title), slug).toBeLessThanOrEqual(34);
  });

  it("제목과 설명이 다른 가이드와 겹치지 않는다", () => {
    const others = koGuides.filter((g) => !(SLUGS as readonly string[]).includes(g.slug));
    const titles = new Set(others.flatMap((g) => [g.title, g.metaTitle ?? g.title]));
    const descriptions = new Set(others.flatMap((g) => [g.description, g.metaDescription ?? g.description]));
    for (const p of five) {
      expect(titles.has(p.title), p.title).toBe(false);
      expect(descriptions.has(p.description), p.path).toBe(false);
    }
    expect(new Set(five.map((p) => p.title)).size).toBe(5);
    expect(new Set(five.map((p) => p.description)).size).toBe(5);
  });

  it("카드는 화면 제목을 쓰고 검색 전용 제목을 싣지 않는다", () => {
    for (const slug of SLUGS) {
      const card = guideCards.find((c) => c.slug === slug)!;
      expect(card.title).toBe(guide(slug).title);
      expect(card.description).toBe(guide(slug).description);
      expect("metaTitle" in card).toBe(false);
      // 카드 글에 넣으면 /guides 태그 목록(?q=…)에 한 장이 늘어 아래 광고가 내려가는 낱말 — 검색 제목·설명에만 쓴다
      expect(`${card.title} ${card.description}`).not.toMatch(/실업급여|퇴사|월급/);
    }
    // 커리어 계획 쪽은 카드 글을 손으로 적어 둔다
    const planner = readFileSync("src/app/pro/career-planner/page.tsx", "utf8");
    expect(planner).toContain(guide(JOB_CHANGE).title);
    expect(planner).toContain(guide(JOB_CHANGE).description);
  });

  it("다섯 쪽이 서로 이어지고, 이어지는 주소가 모두 있다", () => {
    const html: Record<string, string> = { "/salary-raise-2026": page, ...Object.fromEntries(SLUGS.map((s) => [`/guides/${s}`, full(s)])) };
    const paths = Object.keys(html);
    const links = (h: string) => new Set([...h.matchAll(/href="(\/[^"#?]*)/g)].map((m) => m[1]));
    for (const path of paths) {
      const to = links(html[path]);
      // 다른 네 쪽 가운데 세 쪽 넘게 바로 이어진다
      expect(paths.filter((p) => p !== path && to.has(p)).length, path).toBeGreaterThanOrEqual(path === "/salary-raise-2026" ? 4 : 2);
      for (const href of to) if (!href.startsWith("/salary-db/")) expect(knownPaths.has(href), `${path} → ${href}`).toBe(true);
    }
    const all = new Set(paths.flatMap((p) => [...links(html[p])]));
    for (const href of ["/unemployment-benefit", "/career-stages-2026", "/minimum-wage-2027", "/calc/offer-compare", "/salary-db/listed/top-raise"]) expect(all.has(href), href).toBe(true);
  });

  it("다른 쪽에서 오는 길이 새 주제와 맞다 — 연봉 쪽 카드, 계산기 연결, 결렬 글의 계산기, 질문의 답", () => {
    expect(SALARY_PAGE_GUIDES).toContain(JOB_CHANGE);
    expect(SALARY_PAGE_GUIDES).not.toContain(FREEZE);
    expect(getGuideRelatedCalcs(FREEZE)).toEqual([]); // 성과급 세금·프리랜서 단가 계산기는 동결·삭감과 상관없다
    expect(getGuidePrimaryCalculator(guide(BROKEN))).toEqual({ name: "실업급여 계산기", href: "/unemployment-benefit" });
    const question = qnaData.find((q) => q.question.startsWith("이직할 때 연봉"))!;
    expect(question.answer.conclusion).toContain(`${pct(S.MOVE_BY_AGE[0][1])}는 월급이 올랐고`);
    expect(question.answer.details[0]).toContain(pct(S.MOVE_BY_AGE[0][2]));
    expect(JSON.stringify(question)).not.toMatch(/10~20%|20~30%/);
  });

  it("자주 묻는 질문이 검색용 자료(FAQPage)로도 읽힌다", () => {
    for (const slug of [JOB_CHANGE, BROKEN, FREEZE]) expect(extractGuideFaqs(full(slug)).length, slug).toBeGreaterThanOrEqual(3);
  });
});
