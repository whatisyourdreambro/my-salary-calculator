// 정부 조사(워크피디아)로 만든 직업 쪽 111개와 461개 직업 연봉 순위 (2026-12-26)
// - 모든 주소가 그려지고, 화면·구조화 데이터의 숫자가 자료(src/data/occupations)와 세후 셈법에서 나온다.
// - 광고는 종전 직업 쪽과 같은 차례이고 한 쪽에 한 번씩만 나온다. 종전 62쪽에서 새 쪽으로 가는 링크는 마지막 광고 아래에만 있다.
// - 급여 사실(facts/*.ts)은 111쪽 모두에 있고 출처·링크·되풀이(이름과 숫자만 갈아 끼운 문장)·새해에 틀려지는 말을 같은 규칙으로 본다.
// 요율 연도 2027 은 y27OccupationsRates2027.test.ts 와 currentRatesSurfaces.ts 가 본다.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ permanentRedirect: () => { throw new Error("redirect"); }, usePathname: () => "/" }));
vi.mock("@/components/AppLink", () => ({ default: ({ children, ...props }: { children: ReactNode }) => createElement("a", props, children) }));
vi.mock("@/components/AdPlacement", () => {
  const ad = (name: string) => {
    const MockAd = () => createElement("div", { "data-test-ad": name });
    MockAd.displayName = `MockAd(${name})`;
    return MockAd;
  };
  return { CalcResultAd: ad("calc-result"), InArticleAd: ad("in-article"), HomeTopAd: ad("home-top"), GuideMidAd: ad("guide-mid"), MultiplexAd: ad("multiplex") };
});
vi.mock("@/components/CoupangBanner", () => ({ default: () => createElement("div", { "data-test-ad": "coupang" }) }));
vi.mock("@/components/ShareSection", () => ({ default: () => createElement("div", { "data-test-share": "" }) }));

import type { Metadata } from "next";
import JobPage, { generateMetadata, generateStaticParams } from "@/app/job/[slug]/page";
import JobIndexPage, { metadata as jobIndexMetadata } from "@/app/job/page";
import { CURRENT_RATES_YEAR } from "@/config/currentRates";
import { MINIMUM_WAGE_2025 } from "@/config/minimumWage";
import { glossaryData, toGlossarySlug } from "@/data/glossaryData";
import { industriesData } from "@/data/industriesData";
import { jobsData } from "@/data/jobsData";
import { qnaData, toQnaSlug } from "@/data/qnaData";
import { regionsData } from "@/data/regionsData";
import { OCCUPATION_FIELDS, OCCUPATION_PAY_GROUPS, occupationPages, occupations } from "@/data/occupations";
import { ANSWERED_ELSEWHERE } from "@/data/occupations/existingJobs";
import { findRank, RANK_FAMILIES } from "@/data/rankPay/nav";
import type { RankFamily } from "@/lib/rankPay";
import { EXISTING_JOB_CODES, EXISTING_JOB_NEAR, EXISTING_JOB_ROW_LINKS } from "@/data/occupations/existingJobs";
import { occupationFacts } from "@/data/occupations/facts";
import { guideCards } from "@/lib/guidesMeta.generated";
import { jobPayMonthlyNet } from "@/lib/jobPayNet";
import { formatManwonKorean, formatManwonShort } from "@/lib/manwonFormat";
import { MILITARY_MEAL } from "@/lib/militaryNetPay";
import { getStaticMonthlyAmounts } from "@/lib/monthlyStaticParams";
import { hasNamesakeLicence, HUMANITIES_SHARE, NO_COLLEGE_SHARE, occupationNeighbors, occupationRanking, newPagesNearJob, rankingByField, shortRankings } from "@/lib/occupationRanking";
import {
  occupationDescription,
  occupationFaq,
  occupationLead,
  OCCUPATION_DESCRIPTION_MAX,
  OCCUPATION_PENSIONS,
  OCCUPATION_TITLE_MAX,
  occupationTitle,
  occupationView,
  payTableNote,
  outlookLine,
  quartileNote,
  rankLine,
  rankText,
  sourceNotes,
  sourceTable,
  surveyNote,
} from "@/lib/occupationText";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { netMonthlyManwon } from "@/lib/salary-data/listedCompanyText";
import { isStaticSalaryAmount } from "@/lib/salaryStaticParams";
import { searchEntries } from "@/lib/searchIndex";
import { SEARCH_OCCUPATIONS } from "@/lib/searchTopics";
import { getAllSlugs } from "@/lib/simpleCalculators";
import { calculateSalary2026 } from "@/lib/TaxLogic";
import { cleanLicences, parseOccupation, parseOutlook, type RawDetail } from "../../../scripts/gen-occupations";
import { BANNED_SOURCES, BANNED_WORDS, factTexts, isHandEdited, maskedSentences, readFact, renderFact, renderIndex } from "../../../scripts/import-occupation-facts";

// 문(src/config/newPages.ts)이 닫혀 있어도 111쪽은 열린 상태로 늘 시험한다. 닫힌 상태는 y27OccupationPagesClosed.test.ts
vi.mock("@/config/newPages", async (original) => ({ ...(await original<typeof import("@/config/newPages")>()), OCCUPATION_PAGES_LIVE: true }));

const decode = (html: string) => html.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const textOf = (html: string) => decode(html.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
const adsOf = (html: string) => [...html.matchAll(/data-test-(?:ad="([^"]+)"|(share))/g)].map((m) => m[1] ?? m[2]);
const schemasOf = (html: string) =>
  [...html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)].flatMap((m) => JSON.parse(m[1]) as Record<string, unknown>[] | Record<string, unknown>) as Record<string, any>[]; // eslint-disable-line @typescript-eslint/no-explicit-any
const titleOf = (meta: Metadata) => (meta.title as { absolute: string }).absolute;
const count = (n: number) => n.toLocaleString("ko-KR");

const render = async (slug: string) => renderToStaticMarkup(await JobPage({ params: Promise.resolve({ slug }) }));
const htmlOf = new Map<string, string>();
const metaOf = new Map<string, Metadata>();
let hub = "";

beforeAll(async () => {
  for (const { slug } of await generateStaticParams()) {
    htmlOf.set(slug, await render(slug));
    metaOf.set(slug, await generateMetadata({ params: Promise.resolve({ slug }) }));
  }
  hub = renderToStaticMarkup(createElement(JobIndexPage));
}, 60_000);

describe("자료", () => {
  it("직업 461개, 쪽 111개, 분야 10개 — 코드·이름·주소가 겹치지 않고 종전 직업 쪽과도 겹치지 않는다", () => {
    expect(occupations).toHaveLength(461);
    expect(occupationPages).toHaveLength(111);
    expect(OCCUPATION_FIELDS).toHaveLength(10);
    expect(new Set(occupations.map((o) => o.code)).size).toBe(461);
    expect(new Set(occupations.map((o) => o.name)).size).toBe(461);
    const slugs = [...jobsData.map((job) => job.id), ...occupationPages.map((page) => page.slug)];
    expect(new Set(slugs).size).toBe(62 + 111);
    expect(new Set([...jobsData.map((job) => job.name), ...occupationPages.map((page) => page.searchName)]).size).toBe(62 + 111);
    for (const { slug } of occupationPages) expect(slug).toMatch(/^[a-z]+(-[a-z]+)*$/);
  });

  it("사분위는 차례대로이고 학력·전공은 100% 안팎, 나머지 값도 말이 되는 범위다", () => {
    for (const o of occupations) {
      const [lower, median, upper] = o.pay;
      expect(lower!, o.name).toBeGreaterThanOrEqual(1_500);
      expect(lower!, o.name).toBeLessThanOrEqual(median);
      expect(upper!, o.name).toBeGreaterThanOrEqual(median);
      expect(upper!, o.name).toBeLessThanOrEqual(30_000);
      expect(o.surveyYear, o.name).toBe(2025);
      for (const shares of [o.education, o.majors]) {
        const sum = shares!.reduce((n, value) => n + value, 0);
        expect(Math.abs(sum - 100), o.name).toBeLessThanOrEqual(1);
      }
      expect(OCCUPATION_FIELDS[o.field!], o.name).toBeTruthy();
      expect(OCCUPATION_PAY_GROUPS[o.payGroup!], o.name).toBeTruthy();
      if (o.outlook?.yearlyPct !== undefined) {
        expect(Math.abs(o.outlook.yearlyPct), o.name).toBeLessThan(6);
        expect([o.outlook.from, o.outlook.to], o.name).toEqual([2023, 2033]);
      }
      expect(o.licences.join(), o.name).not.toMatch(/《|》|,$/);
    }
  });

  it("고용보험·채용공고 값은 소분류 묶음마다 세 해씩 있다", () => {
    const used = new Set(occupations.map((o) => o.payGroup));
    expect(Object.keys(OCCUPATION_PAY_GROUPS).sort()).toEqual([...used].sort());
    for (const [code, group] of Object.entries(OCCUPATION_PAY_GROUPS)) {
      expect(code).toMatch(/^\d{3}$/);
      expect(group.insured.map(([year]) => year), group.name).toEqual([2023, 2024, 2025]);
      expect(group.offered.map(([year]) => year), group.name).toEqual([2023, 2024, 2025]);
      for (const [, manwon] of [...group.insured, ...group.offered]) expect(manwon, group.name).toBeGreaterThan(100);
    }
  });

  it("서버에서만 쓴다 — 직업 자료를 가져오는 파일에 브라우저 코드가 없다", () => {
    const importers: string[] = [];
    for (const entry of readdirSync("src", { recursive: true, encoding: "utf8" })) {
      const file = `src/${entry.replaceAll("\\", "/")}`;
      if (!/\.tsx?$/.test(file) || file.includes("/__tests__/") || file.startsWith("src/data/occupations/")) continue;
      const source = readFileSync(file, "utf8");
      if (/from ["'](?:@\/data\/occupations|@\/lib\/occupation(?:Text|Ranking)|@\/components\/(?:OccupationRanking|JobNearbyOccupations)|\.\/OccupationPage)/.test(source)) {
        importers.push(file);
        expect(source, file).not.toMatch(/^\s*["']use client["']/m);
      }
    }
    expect(importers.sort()).toEqual([
      "src/app/job/[slug]/OccupationPage.tsx",
      "src/app/job/[slug]/page.tsx",
      "src/app/job/page.tsx",
      "src/app/sitemap.ts",
      "src/components/JobNearbyOccupations.tsx",
      "src/components/OccupationRanking.tsx",
      "src/lib/occupationRanking.ts",
      "src/lib/occupationText.ts",
      "src/lib/searchIndex.ts", // 검색 줄에 보이는 중위 연봉 — 화면은 이 파일 대신 searchIndex.generated.json 을 받는다(searchTyping.test.ts)
    ]);
  });
});

describe("새 직업 쪽 111개", () => {
  it("모두 그려지고 빈 값이 새지 않는다", () => {
    for (const { slug, searchName } of occupationPages) {
      const html = htmlOf.get(slug)!;
      expect(html.match(/<h1[^>]*>([^<]+)<\/h1>/)?.[1], slug).toBe(`${searchName} 연봉`);
      const shown = `${textOf(html)} ${JSON.stringify(schemasOf(html))} ${titleOf(metaOf.get(slug)!)} ${metaOf.get(slug)!.description}`;
      expect(shown, slug).not.toMatch(/NaN|undefined|\bnull\b|Infinity|\[object/);
      expect(shown, slug).not.toMatch(/올해|내년|작년|지난해/);
    }
  });

  it("재직자 조사의 값을 '평균'이라고 부르지 않는다", () => {
    for (const page of occupationPages) {
      const view = occupationView(page);
      // 설명 끝의 한 문장은 급여 사실에서 온다 — 거기에는 공시·통계의 평균이 나올 수 있다
      const description = occupationDescription(view).replace(occupationFacts[page.slug].lead.split(/(?<=[.?!])\s+/)[0], "");
      const own = [occupationTitle(view), description, ...occupationLead(view), surveyNote(view), quartileNote(view), ...sourceNotes(view), rankText(view), rankLine(view)].join(" ");
      // 임원 쪽의 '여덟 곳의 평균'은 사업보고서의 값이다
      expect(own.replace("직업마다 평균 30명", "").replace("여덟 곳의 평균은", ""), page.slug).not.toMatch(/평균/);
      // 그림(100명의 언덕)도 중위를 평균이라고 부르지 않는다
      const html = htmlOf.get(page.slug)!;
      expect(html, page.slug).toContain(`<b>${page.slug === "army-officer" ? "가운데" : "중위"}</b>`);
      expect(html, page.slug).toContain("파란 쪽은 이 금액보다 적게 받는 사람입니다.");
      expect(html, page.slug).not.toMatch(/<b>평균<\/b>|파란 쪽은 이 평균/);
    }
  });

  it("제목은 찾는 이름으로 시작하고 40자 안이며 사이트 안에서 겹치지 않는다", () => {
    const titles = [...metaOf].map(([, meta]) => titleOf(meta));
    expect(new Set(titles).size).toBe(62 + 111);
    const descriptions = new Set<string>();
    for (const page of occupationPages) {
      const meta = metaOf.get(page.slug)!;
      const title = titleOf(meta).replace(/ \| 머니샐러리$/, "");
      expect(title.length, title).toBeLessThanOrEqual(OCCUPATION_TITLE_MAX);
      expect(title.startsWith(`${page.searchName} 연봉 20`), title).toBe(true);
      const pay = formatManwonKorean(page.pay[1]);
      // 장교 쪽에서는 '중위'가 계급으로 읽혀 한가운데 값을 '가운데'라고 부른다
      const middle = page.slug === "army-officer" ? "가운데" : "중위";
      expect([pay, pay.replace(/원$/, "")].some((p) => title.includes(`${middle} ${p}`)), title).toBe(true);
      // 임원만 세후 대신 대기업의 금액을 적는다
      expect(title, title).toMatch(page.slug === "corporate-executive" ? /대기업 8곳은 4억~9억원$/ : /세후 월 [\d,]+만원$/);
      expect(meta.description!.length, page.slug).toBeLessThanOrEqual(OCCUPATION_DESCRIPTION_MAX);
      // 답(중위와 세후) 뒤에 이 직업의 급여를 정하는 것 한 문장 — 쪽마다 다르다
      expect(meta.description, page.slug).toContain(`${page.searchName} 연봉은 2025년 재직자 조사에서 ${middle} ${pay}`);
      expect(meta.description!.endsWith(occupationFacts[page.slug].lead.split(/(?<=[.?!])\s+/)[0]), page.slug).toBe(true);
      descriptions.add(meta.description!);
      expect(meta.alternates?.canonical, page.slug).toBe(`https://www.moneysalary.com/job/${page.slug}`);
    }
    expect(descriptions.size).toBe(111);
  });

  it("사분위 표의 연봉·세후 월급·시급이 자료와 셈법 그대로다", () => {
    for (const page of occupationPages) {
      const html = htmlOf.get(page.slug)!;
      const table = html.slice(html.indexOf("<table"), html.indexOf("</table>"));
      const rows = [...table.matchAll(/<tr>([\s\S]*?)<\/tr>/g)].slice(1).map((m) => [...m[1].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/g)].map((cell) => textOf(cell[1])));
      const pension = OCCUPATION_PENSIONS[page.slug];
      expect(rows, page.slug).toEqual(
        page.pay.map((annual, i) => {
          const employee = Math.round(calculateSalary2026(annual * 10_000, 200_000, 1, 0).netPay / 10_000);
          expect(netMonthlyManwon(annual)).toBe(employee);
          const net = pension ? jobPayMonthlyNet(annual, { fund: pension === "military" ? "military" : "civil", mealIncluded: true }, pension === "military" ? MILITARY_MEAL[CURRENT_RATES_YEAR] : 160_000) : employee;
          return [["하위 25%", page.slug === "army-officer" ? "가운데" : "가운데(중위)", "상위 25%"][i], formatManwonShort(annual), `${count(net)}만원`, `${count(Math.round((annual * 10_000) / 12 / 209))}원`];
        }),
      );
      const [first, second] = occupationLead(occupationView(page));
      expect(textOf(html), page.slug).toContain(`${first} ${second}`);
      expect(first).toContain(page.slug === "army-officer" ? `연봉의 한가운데 값은 ${formatManwonKorean(page.pay[1])}` : `중위 연봉은 ${formatManwonKorean(page.pay[1])}`);
    }
  });

  it("공무원·교원·군인 여덟 직업만 공적연금으로 셈하고, 낱말로 밝힌다", () => {
    expect(Object.keys(OCCUPATION_PENSIONS).filter((slug) => !occupationPages.some((page) => page.slug === slug))).toEqual([]);
    for (const page of occupationPages) {
      const text = textOf(htmlOf.get(page.slug)!);
      expect(text.includes("4대보험에 든 직장인으로 보고"), page.slug).toBe(!OCCUPATION_PENSIONS[page.slug]);
      expect(text.includes("고용보험에 든 사람만의 보수"), page.slug).toBe(page.slug in OCCUPATION_PENSIONS);
      expect(/연금 기여금 [79]%/.test(text), page.slug).toBe(page.slug in OCCUPATION_PENSIONS);
      // 군 간부의 급식비는 2026년에 공무원과 다르다(13만7,000원 → 2027년 16만원). 같은 쪽의 급여 글과 어긋나지 않게 같은 값을 쓴다
      const meal = text.match(/비과세 급식비 월 (\d+만(?:[\d,]+)?원)/)?.[1];
      expect(meal, page.slug).toBe(!OCCUPATION_PENSIONS[page.slug] ? undefined : OCCUPATION_PENSIONS[page.slug] === "military" && CURRENT_RATES_YEAR === 2026 ? "13만7,000원" : "16만원");
    }
    // 국민연금 대신 9%를 내면 손에 쥐는 돈이 적다. 군인은 7%라 공무원보다 조금 많다
    expect(jobPayMonthlyNet(4_100, { fund: "civil", mealIncluded: true })).toBeLessThan(netMonthlyManwon(4_100));
    expect(jobPayMonthlyNet(4_100, { fund: "military", mealIncluded: true })).toBeGreaterThan(jobPayMonthlyNet(4_100, { fund: "civil", mealIncluded: true }));
  });

  it("고용보험과 채용공고 값에는 묶음 이름을 붙이고, 재직자 조사는 중위 연봉을 12로 나눈 값이다", () => {
    for (const page of occupationPages) {
      const view = occupationView(page);
      const { years, rows } = sourceTable(view);
      const group = OCCUPATION_PAY_GROUPS[page.payGroup];
      expect(years, page.slug).toEqual([2023, 2024, 2025]);
      expect(rows[0].values, page.slug).toEqual([null, null, Math.round(page.pay[1] / 12)]);
      expect(rows[1].values, page.slug).toEqual(group.insured.map(([, manwon]) => manwon));
      expect(rows[2].values, page.slug).toEqual(group.offered.map(([, manwon]) => manwon));
      const text = textOf(htmlOf.get(page.slug)!);
      const [first, , last] = group.insured.map(([, manwon]) => manwon);
      const change = Math.round(((last - first) * 1000) / first) / 10;
      const moved = change === 0 ? "그대로" : `${Math.abs(change).toFixed(1)}% ${change > 0 ? "상승" : "하락"}`;
      expect(text, page.slug).toContain(`고용보험 ‘${group.name}’ 월평균 보수, 2년 새 ${moved} ${rows[1].values.map((v) => count(v!)).join(" ")}`);
      expect(text, page.slug).toContain(`채용 공고 ‘${group.name}’ 제시임금 ${rows[2].values.map((v) => count(v!)).join(" ")}`);
      expect(text, page.slug).toContain(`${page.searchName}만 따로 나오지 않아 ‘${group.name}’ 전체의 값`);
      // 쪽마다 이름이나 숫자만 다른 정보는 문장이 아니라 이름표로 적는다
      const mates = occupations.filter((o) => o.payGroup === page.payGroup && o.code !== page.code).length;
      expect(text.includes("(같은 묶음: "), page.slug).toBe(mates > 0);
      expect(text, page.slug).not.toMatch(/같은 묶음입니다|전공은 [가-힣]+계열/);
    }
  });

  it("조사에서 쓰는 이름이 다르면 첫 화면에서 밝히고, 최저임금보다 낮은 시급에는 까닭을 적는다", () => {
    for (const page of occupationPages) {
      const note = surveyNote(occupationView(page));
      expect(note.includes("‘"), page.slug).toBe(page.name !== page.searchName);
      expect(textOf(htmlOf.get(page.slug)!), page.slug).toContain(note);
      const low = Math.round((page.pay[0] * 10_000) / 12 / 209) < MINIMUM_WAGE_2025.hourly;
      expect(textOf(htmlOf.get(page.slug)!).includes("2025년 최저임금 10,030원보다 낮은 칸"), page.slug).toBe(low);
    }
    // 임원 — 조사는 회사 크기를 가리지 않아 이름도 '임원'이고, 대기업의 금액은 표의 값으로 따로 말한다(2027-01-02)
    const executive = occupationView(occupationPages.find((page) => page.slug === "corporate-executive")!);
    const averages = executive.facts!.blocks[0].rows!.map(([, value]) => /^([^(]+)\(/.exec(value)![1]);
    expect(averages).toHaveLength(8);
    expect(surveyNote(executive)).toContain(`미등기임원이 100명 넘는 여덟 곳의 평균은 ${averages.at(-1)!.replace(/만원$/, "")}만~${averages[0]}입니다(2025년)`);
    expect(occupationTitle(executive)).toBe("임원 연봉 2027 — 중위 1억원, 대기업 8곳은 4억~9억원");
    expect(occupationLead(executive).join(" ")).not.toContain("대기업");
    expect(surveyNote(occupationView(occupationPages.find((page) => page.slug === "semiconductor-operator")!))).toContain("반도체 공장만의 값이 아닙니다");
  });

  it("전망은 등급이나 연평균 증감률로 말하고, 자료가 없으면 그 부분이 없다", () => {
    let withRate = 0;
    for (const page of occupationPages) {
      const line = outlookLine(occupationView(page));
      const shown = textOf(htmlOf.get(page.slug)!);
      expect(shown.includes("10년 일자리 전망"), page.slug).toBe(page.outlook !== null);
      expect(line === null, page.slug).toBe(page.outlook === null);
      if (!page.outlook) continue;
      expect(shown, page.slug).toContain(`일하는 사람 수 ${line!.change} ${line!.basis}`);
      if (page.outlook.yearlyPct === undefined) {
        expect(line!.basis, page.slug).toMatch(/^워크피디아 직업전망, 앞으로 10년/);
        continue;
      }
      withRate += 1;
      expect(line!.basis, page.slug).toBe(`한국고용정보원 중장기 인력수급 전망, 2023~2033년 ${page.outlook.measuredFor ?? page.name}`);
      if (page.outlook.yearlyPct !== 0) expect(line!.change, page.slug).toBe(`한 해 평균 ${Math.abs(page.outlook.yearlyPct).toFixed(1)}% ${page.outlook.yearlyPct > 0 ? "늘어남" : "줄어듦"}`);
    }
    expect(withRate).toBeGreaterThan(30);
  });

  it("구조화 데이터는 화면과 같은 값이다 — 직업(사분위), 질문답, 이동 경로", () => {
    for (const page of occupationPages) {
      const html = htmlOf.get(page.slug)!;
      const schemas = schemasOf(html);
      const occupation = schemas.find((s) => s["@type"] === "Occupation")!;
      expect(occupation.name, page.slug).toBe(page.searchName);
      expect(occupation.alternateName, page.slug).toBe(page.name === page.searchName ? undefined : page.name);
      expect(occupation.estimatedSalary, page.slug).toEqual([
        { "@type": "MonetaryAmountDistribution", name: "base", currency: "KRW", duration: "P1Y", median: page.pay[1] * 10_000, percentile25: page.pay[0] * 10_000, percentile75: page.pay[2] * 10_000 },
      ]);
      const faq = schemas.find((s) => s["@type"] === "FAQPage")!.mainEntity as { name: string; acceptedAnswer: { text: string } }[];
      const visible = [...html.matchAll(/<summary[^>]*>([\s\S]*?)<\/summary><p[^>]*>([\s\S]*?)<\/p>/g)].map((m) => [textOf(m[1]), textOf(m[2])]);
      expect(faq.map((item) => [item.name, item.acceptedAnswer.text]), page.slug).toEqual(visible);
      expect(faq, page.slug).toHaveLength(3);
      const crumbs = schemas.find((s) => s["@type"] === "BreadcrumbList")!.itemListElement as { name: string; item: string }[];
      expect(crumbs.map((c) => [c.name, new URL(c.item).pathname]), page.slug).toEqual([["홈", "/"], ["직업별 연봉", "/job"], [page.searchName, `/job/${page.slug}`]]);
    }
  });

  it("광고는 종전 직업 쪽과 같은 차례로 한 번씩, 광고끼리 붙지 않는다", () => {
    const expected = ["home-top", "calc-result", "in-article", "guide-mid", "coupang", "share", "multiplex"];
    for (const [slug, html] of htmlOf) {
      expect(adsOf(html), slug).toEqual(expected);
      for (const [between] of html.matchAll(/(?<=data-test-ad="[^"]+"><\/div>)[\s\S]*?(?=<div data-test-ad=)/g)) expect(between.replace(/<\/?div[^>]*>/g, "").length + (between.includes("data-test-share") ? 1 : 0), slug).toBeGreaterThan(0);
    }
  });

  it("비슷한 직업 링크는 있는 쪽으로만, 자기 자신 없이 겹치지 않게 간다", () => {
    const known = new Set([...htmlOf.keys()].map((slug) => `/job/${slug}`));
    const inbound = new Set<string>();
    for (const page of occupationPages) {
      const { sameField, similarPay } = occupationNeighbors(page);
      const hrefs = [...sameField, ...similarPay].map((link) => link.href);
      expect(sameField.length, page.slug).toBeGreaterThanOrEqual(1);
      expect(sameField.length, page.slug).toBeLessThanOrEqual(6);
      expect(similarPay.length, page.slug).toBeGreaterThanOrEqual(4);
      expect(new Set(hrefs).size, page.slug).toBe(10);
      expect(hrefs, page.slug).not.toContain(`/job/${page.slug}`);
      for (const href of hrefs) {
        expect(known.has(href), `${page.slug} → ${href}`).toBe(true);
        expect(htmlOf.get(page.slug), page.slug).toContain(`href="${href}"`);
        inbound.add(href);
      }
    }
    for (const job of jobsData) for (const link of newPagesNearJob(job.id)) inbound.add(link.href);
    expect(occupationPages.filter((page) => !inbound.has(`/job/${page.slug}`)).map((page) => page.slug)).toEqual([]);
  });

  it("세후 월급 링크는 있는 금액 쪽으로만 가고, 공적연금으로 셈한 직업은 직장인의 금액 쪽으로 잇지 않는다", () => {
    for (const page of occupationPages) {
      const amounts = [...htmlOf.get(page.slug)!.matchAll(/href="\/salary\/(\d+)"/g)].map((m) => Number(m[1]));
      for (const amount of amounts) expect(isStaticSalaryAmount(amount), `${page.slug} ${amount}`).toBe(true);
      expect(amounts.length > 0, page.slug).toBe(!(page.slug in OCCUPATION_PENSIONS));
    }
  });
});

describe("종전 직업 쪽 62개", () => {
  it("새 직업으로 가는 링크는 마지막 광고 아래에만 있고, 그 위에는 새 쪽의 흔적이 없다", () => {
    const newSlugs = new Set(occupationPages.map((page) => page.slug));
    for (const job of jobsData) {
      const html = htmlOf.get(job.id)!;
      const last = html.lastIndexOf("data-test-ad=");
      const jobLinks = (part: string) => [...part.matchAll(/href="\/job\/([a-z0-9-]+)"/g)].map((m) => m[1]);
      expect(jobLinks(html.slice(0, last)).filter((slug) => newSlugs.has(slug)), job.id).toEqual([]);
      const below = jobLinks(html.slice(last)).filter((slug) => newSlugs.has(slug));
      expect(below.length, job.id).toBeGreaterThanOrEqual(4);
      expect(html.indexOf('data-msy-module="job-nearby"'), job.id).toBeGreaterThan(last);
      expect(html.slice(0, last), job.id).not.toMatch(/occupation-links|재직자 조사의 중위 연봉입니다/);
    }
  });

  it("종전 쪽과 조사 직업의 짝은 모두 실재한다", () => {
    const codes = new Set(occupations.map((o) => o.code));
    const pageCodes = new Set(occupationPages.map((page) => page.code));
    const all = Object.values(EXISTING_JOB_CODES).flat();
    expect(new Set(all).size).toBe(all.length);
    expect([...all, ...Object.values(EXISTING_JOB_NEAR), ...Object.keys(EXISTING_JOB_ROW_LINKS)].filter((code) => !codes.has(code))).toEqual([]);
    // 새 쪽이 있는 직업을 종전 쪽의 직업으로 적지 않는다
    expect(all.filter((code) => pageCodes.has(code))).toEqual([]);
    expect([...Object.keys(EXISTING_JOB_CODES), ...Object.keys(EXISTING_JOB_NEAR)].sort()).toEqual(jobsData.map((job) => job.id).sort());
    // 공식 통계 상자가 가리키는 코드와 같은 직업이다
    for (const job of jobsData) {
      const code = /konetOccpCd=(K\d+)/.exec(job.officialStats?.sourceUrl ?? "")?.[1];
      if (code) expect([...(EXISTING_JOB_CODES[job.id] ?? []), EXISTING_JOB_NEAR[job.id]], job.id).toContain(code);
    }
  });
});

describe("/job 직업별 연봉 순위", () => {
  /** 화면 코드와 따로 다시 매긴 순위 */
  const expected = [...occupations].sort((a, b) => b.pay[1] - a.pay[1] || b.pay[2]! - a.pay[2]! || b.pay[0]! - a.pay[0]! || a.name.localeCompare(b.name, "ko"));
  const rankOf = (code: string) => {
    const self = occupations.find((o) => o.code === code)!;
    return 1 + occupations.filter((o) => o.pay[1] > self.pay[1] || (o.pay[1] === self.pay[1] && (o.pay[2]! > self.pay[2]! || (o.pay[2] === self.pay[2] && o.pay[0]! > self.pay[0]!)))).length;
  };

  it("제목·설명·첫 문장이 가장 높은 세 직업과 조사 이름·해를 말한다", () => {
    expect(titleOf(jobIndexMetadata)).toMatch(/^직업별 연봉 순위 20\d\d — 461개 직업 하위·중위·상위 \| 머니샐러리$/);
    expect(hub.match(/<h1[^>]*>([^<]+)<\/h1>/)?.[1]).toMatch(/^직업별 연봉 순위 20\d\d$/);
    expect(expected.slice(0, 3).map((o) => o.name)).toEqual(["전문의사", "치과의사", "대학교 총장 및 대학학장"]);
    const text = textOf(hub);
    expect(text).toContain("중위 연봉은 전문의사 1.9억원, 치과의사 1.2억원, 대학 총장·학장 1.15억원 순으로 높습니다(한국고용정보원 2025년 재직자 조사).");
    expect(jobIndexMetadata.description).toContain(expected.slice(0, 3).map((o) => `${o.name.replace("대학교 총장 및 대학학장", "대학 총장·학장")} ${formatManwonKorean(o.pay[1])}`).join(", "));
    expect(jobIndexMetadata.description!.length).toBeLessThanOrEqual(155);
  });

  it("상위 10개 표는 첫 광고 뒤, 직업 카드 앞에 있고 순서가 맞다", () => {
    const table = hub.slice(hub.indexOf("<table"), hub.indexOf("</table>"));
    const rows = [...table.matchAll(/<tr[^>]*role="row"[^>]*>([\s\S]*?)<\/tr>/g)].map((m) => textOf(m[1]));
    expect(rows).toEqual(expected.slice(0, 10).map((o, i) => `${i + 1} ${o.name === "대학교 총장 및 대학학장" ? "대학 총장·학장" : o.name} ${formatManwonShort(o.pay[1])}`));
    expect(hub.indexOf("<table")).toBeGreaterThan(hub.indexOf('data-test-ad="home-top"'));
    expect(hub.indexOf("<table")).toBeLessThan(hub.indexOf('id="IT/개발"'));
  });

  it("종전 카드 62장과 광고 차례가 그대로다", () => {
    expect(adsOf(hub)).toEqual(["home-top", "guide-mid", "in-article", "coupang", "multiplex", "share"]);
    const above = hub.slice(hub.indexOf('id="IT/개발"'), hub.indexOf('data-test-ad="multiplex"'));
    const cards = [...above.matchAll(/href="\/job\/([a-z0-9-]+)"/g)].map((m) => m[1]);
    expect(cards.sort()).toEqual(jobsData.map((job) => job.id).sort());
  });

  it("461개 전체 순위는 마지막 광고 아래에 분야별로 접혀 있고, 순위·금액·링크가 맞다", () => {
    expect(hub.indexOf('id="ranking"')).toBeGreaterThan(hub.lastIndexOf("data-test-ad="));
    // 직업마다 30명쯤에게 물은 값이라 순위의 한계를 함께 적는다(워크피디아 안내: 직업간 비교를 위한 참고 자료)
    expect(textOf(hub.slice(hub.indexOf('id="ranking"')))).toContain("몇 계단 차이는 큰 뜻이 없고, 조사한 곳도 직업을 견주는 참고 자료로만 쓰라고 안내합니다.");
    const seen = new Set<string>();
    const linked = new Set<string>();
    for (const group of rankingByField) {
      const start = hub.indexOf(`<details id="ranking-${group.field}"`);
      expect(start, group.name).toBeGreaterThan(-1);
      const section = hub.slice(start, hub.indexOf("</details>", start));
      const rows = [...section.slice(section.indexOf("<tbody")).matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map((m) => m[1]);
      expect(rows, group.name).toHaveLength(occupations.filter((o) => o.field === group.field).length);
      let before = 0;
      rows.forEach((row, i) => {
        const { occupation, label, href } = group.rows[i];
        const cells = [...row.matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/g)].map((m) => textOf(m[1]));
        const short = (n: number) => (n >= 10_000 ? formatManwonShort(n).replace(/원$/, "") : count(n));
        expect(cells, occupation.name).toEqual([String(rankOf(occupation.code)), label === occupation.name ? label : `${label} ${occupation.name}`, ...occupation.pay.map((n) => short(n!))]);
        expect(Number(cells[0])).toBeGreaterThanOrEqual(before);
        before = Number(cells[0]);
        seen.add(occupation.code);
        if (href) {
          expect(row).toContain(`href="${href}"`);
          // 교장·교감은 같은 물음에 답하는 봉급 쪽으로 잇는다(ANSWERED_ELSEWHERE)
          if (occupation.code in ANSWERED_ELSEWHERE) expect(href).toBe("/teacher-pay/principal");
          else expect(htmlOf.has(href.replace("/job/", "")), href).toBe(true);
          linked.add(href);
        } else expect(row).not.toContain("href=");
      });
    }
    expect(seen.size).toBe(461);
    for (const page of occupationPages) expect(linked.has(`/job/${page.slug}`), page.slug).toBe(true);
    expect(linked.size).toBeGreaterThanOrEqual(111 + 45);
    expect(occupationRanking.map((row) => row.occupation.code)).toEqual(expected.map((o) => o.code));
  });

  it("짧은 순위 셋은 적어 둔 규칙대로 뽑은 열 개다", () => {
    const pass = {
      humanities: (o: (typeof occupations)[number]) => o.majors![0] + o.majors![1] >= HUMANITIES_SHARE,
      licensed: hasNamesakeLicence,
      "no-college": (o: (typeof occupations)[number]) => o.education![0] + o.education![1] >= NO_COLLEGE_SHARE,
    };
    expect(shortRankings.map((r) => r.id)).toEqual(Object.keys(pass));
    for (const ranking of shortRankings) {
      const all = expected.filter(pass[ranking.id as keyof typeof pass]);
      expect(ranking.rows.map((row) => row.occupation.code), ranking.id).toEqual(all.slice(0, 10).map((o) => o.code));
      expect(ranking.rule, ranking.id).toContain(`${all.length}개 직업`);
      expect(hub.indexOf(`id="ranking-${ranking.id}"`)).toBeGreaterThan(hub.lastIndexOf("data-test-ad="));
    }
    const names = (id: string) => shortRankings.find((r) => r.id === id)!.rows.map((row) => row.occupation.name);
    expect(names("licensed")).toEqual(expect.arrayContaining(["전문의사", "변호사", "세무사", "약사"]));
    expect(names("no-college")).not.toContain("전문의사");
    // 이름만 비슷한 면허(유치원 정교사, 교도관의 '법무사')는 같은 이름으로 치지 않는다
    for (const name of ["교도관", "유치원 원장 및 원감", "버스운전원"]) expect(hasNamesakeLicence(occupations.find((o) => o.name === name)!), name).toBe(false);
  });
});

describe("검색과 사이트맵", () => {
  it("검색 이름표가 자료와 같고, 이름을 치면 그 쪽이 먼저 나온다", () => {
    const pairs = SEARCH_OCCUPATIONS.map(([slug, name]) => `${slug} ${name}`).sort();
    expect(pairs).toEqual(occupationPages.map((page) => `${page.slug} ${page.searchName}`).sort());
    for (const page of occupationPages) {
      expect(searchEntries(`${page.searchName} 연봉`, 3)[0]?.href, page.searchName).toBe(`/job/${page.slug}`);
      // '임원'은 직급을 묻는 말로도 쓰여 '임원 월급' 은 다른 쪽이 먼저일 수 있다
      if (page.slug !== "corporate-executive") expect(searchEntries(`${page.searchName} 월급`, 3)[0]?.href, page.searchName).toBe(`/job/${page.slug}`);
    }
  });

  it.each([
    ["대기업 임원 연봉", "/job/corporate-executive"],
    ["부사관 연봉", "/job/non-commissioned-officer"],
    ["하사 월급", "/military-pay/hasa"],
    ["직업군인 연봉", "/job/soldier"],
    ["대위 월급", "/military-pay/daewi"],
    ["중위 월급", "/military-pay/jungwi"],
    ["육군 중위 월급", "/job/army-officer"],
    ["중위 연봉", "/job"],
    ["데이터 분석가 연봉", "/job/data-analyst"],
    ["안전관리자 연봉", "/job/safety-manager"],
    ["직업별 연봉 순위", "/job"],
    ["연봉 높은 직업", "/job"],
  ])("'%s' → %s", (query, href) => {
    expect(searchEntries(query, 5)[0]?.href).toBe(href);
  });

  it("허브 검색 설명의 직업 수가 자료와 같다", () => {
    expect(searchEntries("직업별 연봉 순위", 1)[0].description).toContain(`${occupations.length}개 직업`);
  });
});

/** 사이트 안 주소가 실재하는지 — 주소에 값이 들어가는 쪽은 그 자료로, 나머지는 page.tsx 로 본다 */
function routeExists(href: string): boolean {
  const path = decodeURIComponent(href.split("#")[0].split("?")[0]);
  const [, first, second, ...rest] = path.split("/");
  if (existsSync(`src/app${path === "/" ? "" : path}/page.tsx`)) return true;
  if (!second || rest.length) return false;
  const known: Record<string, () => boolean> = {
    job: () => htmlOf.has(second),
    salary: () => isStaticSalaryAmount(Number(second)),
    monthly: () => getStaticMonthlyAmounts().includes(Number(second)),
    guides: () => guideCards.some((guide) => guide.slug === second),
    calc: () => getAllSlugs().includes(second),
    "salary-db": () => companyRepository.getAll().some((company) => company.id === second),
    industry: () => industriesData.some((industry) => industry.id === second),
    region: () => regionsData.some((region) => region.id === second),
    ...Object.fromEntries(Object.entries(RANK_FAMILIES).map(([family, { base }]) => [base.slice(1), () => Boolean(findRank(family as RankFamily, second))])),
    glossary: () => glossaryData.some((item) => toGlossarySlug(item.title) === second),
    qna: () => qnaData.some((item) => toQnaSlug(item.question) === second),
  };
  return known[first]?.() ?? false;
}

describe("급여 사실(facts)", () => {
  const facts = Object.entries(occupationFacts);

  it("111쪽 모두에 급여가 정해지는 방식, 되는 길, 질문 셋, 출처가 있다", () => {
    expect(facts.map(([slug]) => slug).sort()).toEqual(occupationPages.map((page) => page.slug).sort());
    for (const [slug, fact] of facts) {
      expect(fact.blocks.length, slug).toBeGreaterThan(0);
      expect(fact.path, slug).not.toBe("");
      expect(fact.sources.length, slug).toBeGreaterThanOrEqual(2);
      expect(fact.links.length, slug).toBeGreaterThanOrEqual(2);
    }
  });

  it("쪽이 있는 직업에만 있고, 지문이 맞고, 옮길 때와 같은 규칙을 지킨다", () => {
    for (const [slug, fact] of facts) {
      const report = readFact(JSON.parse(JSON.stringify(fact)), slug);
      expect(report.errors, slug).toEqual([]);
      expect(report.facts, slug).toEqual(fact);
      for (const text of factTexts(fact)) expect(text, slug).not.toMatch(BANNED_WORDS);
      for (const source of fact.sources) expect(new URL(source.url).hostname, slug).not.toMatch(BANNED_SOURCES);
      expect(textOf(htmlOf.get(slug)!).includes("급여는 이렇게 정해집니다"), slug).toBe(fact.blocks.length > 0);
      expect(occupationFaq(occupationView(occupationPages.find((page) => page.slug === slug)!)).map((item) => item.question), slug).toEqual(fact.faq.map((item) => item.q));
    }
    const files = readdirSync("src/data/occupations/facts").filter((file) => file !== "index.ts").map((file) => file.slice(0, -3));
    expect(files.sort()).toEqual(facts.map(([slug]) => slug).sort());
    // 손으로 고친 .ts 는 다음에 옮길 때 덮이지 않는다 — JSON 을 고치고 다시 옮긴다
    for (const slug of files) expect(isHandEdited(readFileSync(`src/data/occupations/facts/${slug}.ts`, "utf8")), slug).toBe(false);
  });

  it("2027년에 바뀐 최저임금과 원천징수는 새 값으로 적는다 — 2026년 값은 견줄 때만, 2027년 값과 함께", () => {
    for (const [slug, fact] of facts) {
      const all = factTexts(fact).join(" ");
      // 부처가 2026년 공고에 적은 금액은 그대로 둔다(graphic-designer)
      if (slug !== "graphic-designer" && /1만320원|215만6,880원/.test(all)) expect(all, slug).toMatch(/1만700원|223만6,300원/);
      for (const text of [...factTexts(fact), ...fact.links.map((link) => link.label)]) {
        if (/1만320원|215만6,880원/.test(text) && !/육지/.test(text)) expect(fact.blocks.some((block) => block.rows?.flat().includes(text)) || text.includes("2026년"), `${slug}: ${text}`).toBe(true);
        // 일반 사업소득은 2027년 지급분부터 2.2%. 보험모집만 3.3% 그대로다(소득세법 제129조 제1항 제3호)
        if (/(?<!\d)3\.3%/.test(text)) expect(slug === "insurance-planner" || text.includes("2.2%"), `${slug}: ${text}`).toBe(true);
      }
    }
  });

  it("봉급표에서 나온 금액에는 어느 해의 표인지와 2027년 표의 상태를 적는다 — 그 밖의 직업에는 적지 않는다", () => {
    const noted = facts.filter(([, fact]) => payTableNote(fact)).map(([slug]) => slug).sort();
    expect(noted).toEqual(["bodyguard", "chef", "coast-guard", "correctional-officer", "curator", "kindergarten-director", "librarian", "medical-laboratory-technologist", "paramedic", "safety-manager", "secretary", "special-education-teacher", "stenographer", "tax-officer"]);
    for (const [slug, fact] of facts) {
      const note = payTableNote(fact);
      const text = textOf(htmlOf.get(slug)!);
      if (!note) { expect(text, slug).not.toContain("위의 공무원 봉급은"); continue; }
      expect(text, slug).toContain(note.text);
      expect(routeExists(note.href), slug).toBe(true);
      // 본문이 2026년 금액이라고 말하는 쪽에만 붙는다
      expect(factTexts(fact).join(" "), slug).toContain("2026년");
    }
    // 군인 두 쪽은 질문답에 국방부 발표까지 적었다
    for (const slug of ["army-officer", "non-commissioned-officer"]) expect(factTexts(occupationFacts[slug]).join(" "), slug).toMatch(/2026년 12월 31일 발표|국방부 발표/);
  });

  it("사이트 안 링크는 모두 실재한다", () => {
    for (const [slug, fact] of facts) for (const link of fact.links) expect(routeExists(link.href), `${slug} → ${link.href}`).toBe(true);
    expect(["/", "/job/bus-driver", "/calc/overtime-pay-quick", "/military-pay-2026", "/monthly/3000000", "/salary/50000000", "/industry/healthcare", "/region/seoul"].map(routeExists)).toEqual(Array(8).fill(true));
    expect(["/job/none", "/nowhere", "/salary/50000001", "/calc/none", "/monthly/4000001"].map(routeExists)).toEqual(Array(5).fill(false));
  });

  it("두 직업에 같은 문장이 없다", () => {
    const seen = new Map<string, string>();
    for (const [slug, fact] of facts)
      for (const sentence of new Set(factTexts(fact).flatMap((text) => text.split(/(?<=[.?!])\s+/)).filter((s) => s.length >= 18))) {
        expect(seen.get(sentence), `${slug}: ${sentence}`).toBeUndefined();
        seen.set(sentence, slug);
      }
  });

  it("이름과 숫자만 갈아 끼운 문장이 없다", () => {
    const seen = new Map<string, string>();
    for (const [slug, fact] of facts)
      for (const [masked, sentence] of maskedSentences(fact)) {
        expect(seen.get(masked), `${slug}: ${sentence}`).toBeUndefined();
        seen.set(masked, slug);
      }
    // 가린 뒤에 같아지는 두 문장을 잡는지
    const as = (slug: string, name: string, text: string) => [...maskedSentences({ ...occupationFacts[slug], name, lead: text, blocks: [], path: "", faq: [] }).keys()];
    expect(as("bus-driver", "버스기사", "버스기사 연봉은 가운데가 4,250만원, 상위 25%가 4,725만원입니다.")).toEqual(as("taxi-driver", "택시기사", "택시기사 연봉은 가운데가 3,500만원, 상위 25%가 3,900만원입니다."));
  });

  it("표를 가리키는 말은 표의 자리와 맞다 — 글은 표 위에 있고, 질문답은 표 없이 읽힌다", () => {
    for (const [slug, fact] of facts) {
      for (const text of fact.blocks.flatMap((block) => block.text ?? [])) expect(text, slug).not.toMatch(/위 표|위 (?:세|네|다섯|두) |위 금액/);
      for (const { a } of fact.faq) expect(a, slug).not.toMatch(/(?:위|아래) 표/);
    }
  });
});

describe("자료를 만드는 도구", () => {
  it("전망 글에서 등급과 증감률, 잰 직업 이름, 쓴 해를 읽는다", () => {
    const graded = (active: string, text: string) => `<ul><li><p>감소</p></li><li class="active"><p>${active}</p></li></ul><p class="txt">${text}</p>`;
    expect(parseOutlook(graded("다소 감소", "향후 10년간 버스운전원의 일자리는 다소 감소할 것으로 전망된다. 이용객 증가도 있다. (2022년 작성)"), "버스운전원")).toEqual({ grade: "다소 감소", writtenYear: 2022 });
    expect(
      parseOutlook("<p>향후 10년간 번역가의 일자리는 다소 감소할 것으로 전망된다. 「중장기 인력수급 전망」에 따르면 2023년부터 2033년까지 번역가 및 통역가의 연평균 취업자 수 증감률은 -1.2%로 예측된다.</p>", "번역가"),
    ).toEqual({ grade: "다소 감소", yearlyPct: -1.2, from: 2023, to: 2033, measuredFor: "번역가 및 통역가" });
    expect(
      parseOutlook("<p>향후 10년간 치과의사의 일자리는 현 수준을 유지할 것으로 전망된다. 전망에 따르면 치과 의사의 2023년부터 2033년까지 연평균 취업자 수 증감률은 +0.0%로 예측된다.</p>", "치과의사"),
    ).toEqual({ grade: "유지", yearlyPct: 0, from: 2023, to: 2033 });
    expect(parseOutlook("<p>※ 전문가가 분석한 일자리전망은 아래의 관련 직업을 참고해주세요.</p>", "관리자")).toBeNull();
    expect(parseOutlook(null, "없음")).toBeNull();
    expect(() => parseOutlook("<p>향후 10년간 일자리는 알 수 없다.</p>", "이상한 글")).toThrow("등급을 읽지 못함");
  });

  it("자격 이름은 겹치는 것만 빼고 새로 만들지 않는다", () => {
    expect(cleanLicences(["조리기능사", "조리기능사, 산업기사, 기능장(국가기술)", "조리기능장", "조리산업기사"])).toEqual(["조리기능사·산업기사·기능장(국가기술)"]);
    expect(cleanLicences(["정사서 1,2급(국가전문)", "정사서 1,2급(국가전문), 준사서(국가전문)", "준사서(국가전문)"])).toEqual(["정사서 1·2급(국가전문)", "준사서(국가전문)"]);
    expect(cleanLicences(["미용사《일반》(국가기술)", "비서(1급, 2급, 3급)《국가기술》", "비서자격", "행정사(국가전문)", "행정사"])).toEqual(["미용사(일반)(국가기술)", "비서(1급·2급·3급)(국가기술)", "행정사(국가전문)"]);
    expect(cleanLicences([])).toEqual([]);
  });

  it("받지 못한 직업은 비워 두고, 앞뒤가 맞지 않으면 멈춘다", () => {
    const item = { konetOccpCd: "K1", konetOcnm: "시험 직업", avwgCnvAmt: 4_000 };
    expect(parseOccupation(item, null).occupation).toMatchObject({ pay: [null, 4_000, null], field: null, payGroup: null, education: null, licences: [], outlook: null });
    const detail = (over: object): RawDetail => ({
      Wage: { wageInfo: { konetOccpNm: "시험 직업", lwprAvrgIcomAmt: 3_000, avwgCnvAmt: 4_000, upprAvrgIcomAmt: 5_000, stdrYear: "2025", aditWageIfspYn: "Y", avgSalChartDataList: [{ wanted: 300, categories: "2025년" }, { wanted: 0, categories: "2024년" }], posSalChartDataList: null, ...over } },
      Sumr: { sumrInfo: { mstrInfo: { occpNvgtClSytmList: [{ occpClType: "한국고용직업분류", occpClLv1Code: "6", occpClLv1: "영업직", occpClLv3Code: "622", occpClLv3: "운전원" }] } } },
    });
    expect(parseOccupation(item, detail({}))).toMatchObject({ fieldName: "영업직", payGroup: { name: "운전원", insured: [[2025, 300]], offered: [] }, occupation: { pay: [3_000, 4_000, 5_000], field: 6, payGroup: "622", surveyYear: 2025 } });
    expect(parseOccupation(item, detail({ aditWageIfspYn: "N" })).payGroup).toMatchObject({ insured: [], offered: [] });
    expect(() => parseOccupation(item, detail({ avwgCnvAmt: 4_100 }))).toThrow("list 와 detail 이 다름");
    expect(() => parseOccupation(item, detail({ lwprAvrgIcomAmt: 4_500 }))).toThrow("사분위의 차례가 틀림");
  });

  it("급여 사실 JSON 은 규칙에 맞을 때만 옮기고, 묶음 값을 그 직업의 값처럼 쓰면 알려 준다", () => {
    const good = {
      slug: "bus-driver", name: "버스기사", checkedOn: "2026-12-26", lead: "시험용 글입니다.", path: "시험용 길입니다.",
      blocks: [{ title: "임금협정", rows: [["시급", 12_345]], text: "한 문단" }],
      faq: [1, 2, 3].map((n) => ({ q: `질문 ${n}?`, a: n === 1 ? "고용보험 기준 335만원입니다." : `답 ${n}` })),
      links: [{ href: "/calc/overtime-pay-quick", label: "연장수당" }],
      sources: [{ label: "법령", url: "https://www.law.go.kr/a" }, { label: "부처", url: "https://www.moel.go.kr/b" }],
    };
    const ok = readFact(good, "bus-driver");
    expect(ok.errors).toEqual([]);
    expect(ok.facts!.blocks).toEqual([{ title: "임금협정", text: ["한 문단"], rows: [["시급", "12345"]] }]);
    expect(ok.notes.join()).toContain("'자동차 운전원' 묶음 전체의 값인데 묶음 이름이 없음");
    const bad = readFact({ ...good, name: "버스운전원", checkedOn: "2026", lead: "내년에 오릅니다.", faq: [], links: [{ href: "https://x.com", label: "밖" }], sources: [{ label: "블로그", url: "https://blog.naver.com/x" }] }, "bus");
    expect(bad.facts).toBeNull();
    expect(bad.errors.join("\n")).toMatch(/파일 이름과 slug[\s\S]*이름이 다름[\s\S]*checkedOn[\s\S]*두 곳 이상[\s\S]*세 개여야[\s\S]*사이트 안 주소가 아님[\s\S]*출처로 쓰지 않는 곳[\s\S]*쓰지 않는 말 '내년'/);
    expect(readFact({ ...good, blocks: [], sources: [] }, "bus-driver").errors).toEqual([]);
    expect(readFact({ slug: "nurse" }, "nurse").errors.join()).toContain("쪽이 없는 주소");

    const source = renderFact(ok.facts!);
    expect(isHandEdited(source)).toBe(false);
    expect(isHandEdited(source.replace(/\n/g, "\r\n"))).toBe(false);
    expect(isHandEdited(source.replace("시험용 글", "고친 글"))).toBe(true);
    expect(renderIndex([])).toContain("occupationFacts: Readonly<Record<string, OccupationFacts>> = {};");
    expect(renderIndex(["bus-driver", "actor"])).toContain('import { facts as actor } from "./actor";\nimport { facts as busDriver } from "./bus-driver";');
  });
});
