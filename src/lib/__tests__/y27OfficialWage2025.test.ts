// 국세청 2025년 귀속 근로소득 통계(2026-12-23 공개)로 만든 자료와 그 자료를 쓰는 쪽 (2026-12-26).
//  1) 옮긴 숫자의 합이 발표된 합계와 맞는지  2) 셈한 평균·비율이 발표 자료와 맞는지  3) 상위 몇 % 곡선이 얼마나 맞는지
//  4) 생성 파일이 입력과 같은지·브라우저로 가는 크기  5) 화면: 계산 결과, 링크, 광고 순서, 제목, 옛 참고표가 남지 않았는지
import { koGuides } from "@/lib/guidesContent";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { posix } from "node:path";
import { createElement, type ComponentType, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/", permanentRedirect: () => { throw new Error("redirect"); }, notFound: () => { throw new Error("not found"); } }));
vi.mock("@/components/AppLink", () => ({ default: ({ children, ...props }: { children: ReactNode }) => createElement("a", props, children) }));
vi.mock("@/components/AdPlacement", () => {
  const ad = (name: string) => function MockAd() { return createElement("div", { "data-test-ad": name }); };
  return { CalcResultAd: ad("result"), InArticleAd: ad("article"), HomeTopAd: ad("home"), GuideMidAd: ad("mid"), MultiplexAd: ad("multiplex"), SidebarAd: ad("side"), Display2Ad: ad("display2") };
});
vi.mock("@/components/CoupangBanner", () => ({ default: () => createElement("div", { "data-test-ad": "coupang" }) }));
vi.mock("@/components/ShareSection", () => ({ default: () => null }));
vi.mock("@/components/ResultSharePanel", () => ({ default: () => null }));
vi.mock("@/components/RelatedCalculators", () => ({ default: () => null }));

import { metadata as careerMetadata } from "@/app/career-stages-2026/page";
import { metadata as rankMetadata } from "@/app/fun/rank/page";
import RankClient from "@/app/fun/rank/RankClient";
import SalaryRankPage, { metadata as salaryRankMetadata } from "@/app/fun/salary-rank/page";
import IndustryIndexPage, { metadata as industryMetadata } from "@/app/industry/page";
import RegionIndexPage, { metadata as regionHubMetadata } from "@/app/region/page";
import RegionDetailPage, { generateMetadata as regionMetadata } from "@/app/region/[slug]/page";
import SalaryTierCard from "@/components/SalaryTierCard";
import AgePayDetails from "@/components/wage/AgePayDetails";
import PayRankLine from "@/components/wage/PayRankLine";
import PercentileTables from "@/components/wage/PercentileTables";
import { PERCENTILE_FAQ } from "@/components/wage/percentileFaq";
import SalaryPercentileBlock from "@/components/wage/SalaryPercentileBlock";
import { SALARY_RANK_FAQ } from "@/components/wage/salaryRankFaq";
import SalaryRankTables from "@/components/wage/SalaryRankTables";
import { PEER_AGES } from "@/data/officialWageCurve.generated";
import { AGES_2025, BUSINESS_2025, DISTRICTS_2025, MONTHLY_AGES_2024, PROVINCES_2025, SEX_MEANS_2025 } from "@/data/officialWageGroups.generated";
import { OFFICIAL_WAGE_CURVE, OFFICIAL_WAGE_STATS, grossAtTop, grossTopPercent, officialWageTier, salaryAtTop, salaryTopPercent, topPercentLabel } from "@/data/officialWageStats";
import { GROUP_BORDERS_2024, GROUP_PAY_2024, GROUP_TAX_2024, WAGE_FILERS_2024, WAGE_TENTHS_2025 } from "@/data/officialWageTable.generated";
import { regionsData } from "@/data/regionsData";
import { getStaticMonthlyAmounts } from "@/lib/monthlyStaticParams";
import { regionAverage, sortByAverage, topDistricts } from "@/lib/regionAverage";
import { peerPositionText, peopleAboveText, peopleKorean, salaryPageAmount, typedManwon, versus } from "@/lib/salaryRankText";
import { SALARY_STATIC_AMOUNTS } from "@/lib/salaryStaticAmounts.generated";
import { searchEntries } from "@/lib/searchIndex";
import { payAtTopPercent, topPercentAt, topPercentInBrackets } from "@/lib/wageCurve";
import { curve2025, inputs, linesOf, proof, renderFiles } from "../../../scripts/gen-wage-stats";

const read = (file: string) => readFileSync(file, "utf8").replace(/\r\n/g, "\n");
const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);
const text = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const { nts2025, nts2024, mods2024 } = inputs;

describe("옮긴 숫자의 합", () => {
  it("2025년 귀속: 구간·10분위·시도·업태를 더하면 발표된 21,263,979명과 총급여 985조 3,863억원이다", () => {
    for (const [name, rows] of Object.entries({ brackets: nts2025.brackets, tenths: nts2025.tenths.map(([n, pay]) => [0, n, pay]), provinces: nts2025.provinces, business: nts2025.business })) {
      expect(sum(rows.map((row) => row[1] as number)), name).toBe(21_263_979);
      expect(Math.abs(sum(rows.map((row) => row[2] as number)) - 985_386_343), name).toBeLessThanOrEqual(10); // 백만원 단위 반올림
    }
    expect(sum(nts2025.tenths.map(([, , tax]) => tax))).toBeCloseTo(nts2025.tenthsTaxTotal, -2);
  });

  it("시·군·구를 더하면 그 시·도이고, 남녀를 더하면 성·연령 표의 21,259,486명이다", () => {
    for (const [name, people, pay] of nts2025.provinces) {
      const rows = nts2025.districts[name];
      if (!rows) { expect(["세종", "기타"]).toContain(name); continue; }
      expect(sum(rows.map(([, n]) => n)), name).toBe(people);
      expect(Math.abs(sum(rows.map(([, , p]) => p)) - pay), name).toBeLessThanOrEqual(5);
    }
    expect(sum([...nts2025.men, ...nts2025.women].map(([n]) => n))).toBe(21_259_486);
  });

  it("2024년 귀속 1% 자료와 급여 구간 표의 인원이 같다", () => {
    expect(sum(nts2024.groups.map(([, n]) => n))).toBe(21_078_535);
    expect(sum(nts2024.brackets.map(([, n]) => n))).toBe(21_078_535);
    expect(nts2024.groups).toHaveLength(109);
    expect(nts2024.borders).toHaveLength(108);
  });
});

describe("발표 자료에서 나눈 평균과 비율", () => {
  it("전체 평균, 급여 구간별 비율, 10분위 평균", () => {
    expect(OFFICIAL_WAGE_STATS).toMatchObject({ year: 2025, filers: 21_263_979, filersManPeople: 2_126, meanManwon: 4_634, medianManwon: 3_480 });
    expect(OFFICIAL_WAGE_STATS.over100m).toEqual({ people: 1_735_725, manPeople: 174, sharePercent: 8.2 });
    const share = Object.fromEntries(linesOf(nts2025.brackets).map(({ pay, topPercent }) => [pay, Number(topPercent.toFixed(2))]));
    expect(share).toMatchObject({ 2000: 75.02, 3000: 57.96, 4000: 42.14, 4500: 36.17, 5000: 31.28, 6000: 23.78, 8000: 14.05, 10000: 8.16, 20000: 1.14, 30000: 0.41, 50000: 0.12, 100000: 0.03 });
    expect(WAGE_TENTHS_2025.map(([mean]) => mean)).toEqual([14_940, 7_817, 5_850, 4_627, 3_806, 3_180, 2_641, 1_996, 1_131, 352]);
    expect(WAGE_TENTHS_2025[0]).toEqual([14_940, 32.2, 71.8]);
  });

  it("나이·성별·지역·업태", () => {
    expect(AGES_2025.map(([label, , mean]) => [label, mean])).toEqual([["20대 이하", 2_701], ["30대", 4_617], ["40대", 5_877], ["50대", 5_804], ["60대", 3_615], ["70세 이상", 2_653]]);
    expect(SEX_MEANS_2025).toEqual({ men: 5_634, women: 3_451 });
    const province = Object.fromEntries(PROVINCES_2025.map(([name, , mean]) => [name, mean]));
    expect(province).toMatchObject({ 서울: 5_452, 세종: 5_329, 울산: 5_287, 경기: 4_742, 제주: 3_813 });
    expect(PROVINCES_2025).toHaveLength(17);
    expect(topDistricts(5)).toEqual([["서울", "서초구", 9_403], ["서울", "강남구", 9_305], ["서울", "용산구", 8_304], ["경기", "과천시", 7_209], ["서울", "송파구", 6_395]].map(([p, name, manwon]) => ({ province: p, name, manwon })));
    expect(BUSINESS_2025[0]).toEqual(["금융보험업", 513_125, 9_845, 39]);
    expect(Object.values(DISTRICTS_2025).flat()).toHaveLength(228);
  });
});

describe("상위 몇 % 곡선", () => {
  it("발표된 경계를 그대로 지나고, 급여가 늘면 비율이 줄기만 한다", () => {
    for (const { pay, topPercent } of linesOf(nts2025.brackets)) expect(grossTopPercent(pay), `${pay}`).toBeCloseTo(topPercent, 9);
    for (let i = 1; i < OFFICIAL_WAGE_CURVE.length; i++) {
      expect(OFFICIAL_WAGE_CURVE[i][0]).toBeLessThan(OFFICIAL_WAGE_CURVE[i - 1][0]);
      expect(OFFICIAL_WAGE_CURVE[i][1]).toBeGreaterThan(OFFICIAL_WAGE_CURVE[i - 1][1]);
    }
    let before = 101;
    for (let pay = 10; pay <= 100_000; pay += 10) {
      const top = grossTopPercent(pay);
      expect(top).toBeLessThan(before);
      before = top;
    }
    expect(OFFICIAL_WAGE_CURVE).toEqual(curve2025);
  });

  it("거꾸로 읽어도 같은 자리다", () => {
    for (const top of [0.05, 0.1, 0.35, 1, 2.5, 8.16, 10, 33.3, 50, 77, 99, 99.5]) expect(topPercentAt(OFFICIAL_WAGE_CURVE, payAtTopPercent(OFFICIAL_WAGE_CURVE, top)), `${top}`).toBeCloseTo(top, 6);
  });

  it("맞춰 본 결과를 붙잡아 둔다 — 화면의 자릿수(상위 50% 안은 0.1%, 그 아래는 1%)가 여기서 나온다", () => {
    const { brackets, tenths, leftOut, blind2024 } = proof();
    // 구간의 총급여는 만드는 데 쓴 숫자
    expect(Math.max(...brackets.map(Math.abs))).toBeLessThanOrEqual(0.2);
    // 10분위 평균은 쓰지 않은 숫자: 평균 0.2% 안, 비율로는 위 절반 0.05%포인트·아래 절반 0.1%포인트 안
    expect(Math.max(...tenths.slice(0, 9).map((row) => Math.abs(row.meanPercent)))).toBeLessThanOrEqual(0.2);
    expect(Math.max(...tenths.slice(0, 5).map((row) => Math.abs(row.sharePoints)))).toBeLessThanOrEqual(0.05);
    expect(Math.max(...tenths.map((row) => Math.abs(row.sharePoints)))).toBeLessThanOrEqual(0.1);
    // 경계 하나를 모른다고 치고 읽기: 3,000만원(딱 그 금액을 받는 사람이 몰린 자리)만 0.2, 나머지는 0.1%포인트 안
    for (const { pay, points } of leftOut) expect(Math.abs(points), `${pay}`).toBeLessThanOrEqual(pay === 3_000 ? 0.21 : 0.1);
    // 2024년으로 하는 시험 — 1% 자료의 모양조차 모를 때(가장 나쁜 경우)의 최대 차이, 1,500만~3억원을 100만원씩
    expect(blind2024.all).toEqual({ pay: 2_400, points: -0.486 });
    expect(Math.abs(blind2024.from3500.points)).toBeLessThanOrEqual(0.14);
    expect(Math.abs(blind2024.from10000.points)).toBeLessThanOrEqual(0.03);
  }, 60_000);

  it("계산 결과 스무 가지 — 연봉(식대 월 20만원 포함)과 상위 비율", () => {
    const shown = [2_400, 2_600, 3_000, 3_240, 3_600, 4_000, 4_500, 5_000, 5_500, 6_000, 7_000, 8_000, 9_000, 10_000, 10_240, 12_000, 15_000, 20_000, 30_000, 50_000]
      .map((annual) => `${annual}:${topPercentLabel(salaryTopPercent(annual))}`);
    expect(shown).toEqual([
      "2400:73%", "2600:71%", "3000:63%", "3240:58%", "3600:52%", "4000:45.6%", "4500:38.9%", "5000:33.5%", "5500:29.1%", "6000:25.4%",
      "7000:19.4%", "8000:15%", "9000:11.5%", "10000:8.7%", "10240:8.2%", "12000:5.3%", "15000:2.9%", "20000:1.2%", "30000:0.42%", "50000:0.13%",
    ]);
    // 식대가 없는 연봉이면 발표된 비율 그대로
    expect([5_000, 6_000, 8_000, 10_000, 20_000].map((gross) => topPercentLabel(grossTopPercent(gross)))).toEqual(["31.3%", "23.8%", "14%", "8.2%", "1.1%"]);
  });

  it("상위 비율에 드는 금액은 셈한 값이라 반올림해 적는다", () => {
    expect([1, 5, 10, 20, 30, 50].map(grossAtTop)).toEqual([21_000, 12_100, 9_260, 6_650, 5_150, 3_480]);
    expect([1, 5, 10, 20, 30, 50].map(salaryAtTop)).toEqual([21_200, 12_300, 9_500, 6_890, 5_390, 3_720]);
  });

  it("끝자락 — 0원·아주 큰 금액에서도 말이 되는 글자", () => {
    expect([0, 0.01, 0.42, 1, 33.51, 49.94, 49.96, 57.96, 99.6, 100].map(topPercentLabel)).toEqual(["0.03%", "0.03%", "0.42%", "1%", "33.5%", "49.9%", "50%", "58%", "99%", "99%"]);
    expect(officialWageTier(0).headline).toBe("상위 99%");
    expect(officialWageTier(1_000_000).headline).toBe("상위 0.03%");
    expect([10_001, 9_300, 6_700, 5_200, 4_200, 3_500, 3_000].map((gross) => officialWageTier(gross).name)).toEqual(["CHALLENGER", "GRANDMASTER", "MASTER", "DIAMOND", "PLATINUM", "GOLD", "SILVER"]);
  });
});

describe("나이대 안의 위치(국가데이터처 2024년 12월)", () => {
  it("구간의 경계에서는 발표된 비중을 더한 값이고, 30~50대는 발표된 중위와 1% 안에서 맞는다", () => {
    for (const [label, band, , , , median, shares] of PEER_AGES) {
      expect(shares, label).toEqual(mods2024.shares[band]);
      expect(topPercentInBrackets(shares, 1_000)).toBeCloseTo((shares[9] / sum(shares)) * 100, 9);
      expect(topPercentInBrackets(shares, 250)).toBeCloseTo((sum(shares.slice(3)) / sum(shares)) * 100, 9);
      expect(MONTHLY_AGES_2024.find(([name]) => name === band)![2]).toBe(median);
      if (/^[345]0대/.test(label)) expect(Math.abs(topPercentInBrackets(shares, median) - 50), label).toBeLessThanOrEqual(0.7);
    }
    const thirty = PEER_AGES.find(([, band]) => band === "30~34세")![6];
    expect([300, 400, 500, 600].map((monthly) => Number(topPercentInBrackets(thirty, monthly).toFixed(1)))).toEqual([60.1, 33.5, 17.7, 10.1]);
    // 월 1,000만원부터는 칸이 하나라 그 안의 자리를 지어내지 않는다
    expect([0, 300, 400, 999, 1_000, 5_000].map((monthly) => peerPositionText(thirty, monthly))).toEqual(["상위 약 99%", "상위 약 60%", "상위 약 33%", "상위 약 1%", "상위 2% 안", "상위 2% 안"]);
  });
});

describe("생성 파일", () => {
  it("입력 숫자에서 다시 만든 것과 같다 — 다르면 npx tsx scripts/gen-wage-stats.ts", () => {
    for (const [file, made] of Object.entries(renderFiles())) expect(read(file), file).toBe(made);
  });

  it("브라우저로 가는 두 파일은 각각 3KB 안이다", () => {
    for (const file of ["src/data/officialWageCurve.generated.ts", "src/data/officialWageTable.generated.ts"]) {
      const code = read(file).replace(/\/\*\*[\s\S]*?\*\//g, "").replace(/^\/\/.*$/gm, "").replace(/(export const \w+): [^=]+ = /g, "$1=").replace(/\s+/g, "");
      expect(Buffer.byteLength(code), file).toBeLessThan(3_000);
    }
  });

  it("나이·지역·업태 자료(서버용)에는 브라우저 코드가 거쳐 가는 파일로도 닿지 않는다", () => {
    const files = new Map((readdirSync("src", { recursive: true }) as string[]).filter((f) => /\.tsx?$/.test(f) && !f.includes("__tests__"))
      .map((f) => `src/${f.replace(/\\/g, "/")}`).map((file) => [file, read(file)]));
    const find = (from: string, spec: string) => {
      const base = spec.startsWith("@/") ? `src/${spec.slice(2)}` : spec.startsWith(".") ? posix.join(posix.dirname(from), spec) : "";
      return [base, `${base}.ts`, `${base}.tsx`, `${base}/index.ts`, `${base}/index.tsx`].find((candidate) => files.has(candidate));
    };
    const reached = new Set([...files].filter(([, code]) => /^["']use client["']/m.test(code.slice(0, 300))).map(([file]) => file));
    for (const file of reached) // 도는 동안 넣은 파일도 차례가 온다
      for (const [, spec] of files.get(file)!.matchAll(/(?:^(?:import|export)\s+(?!type\b)[^;]*?from\s*|import\(\s*)["']([^"']+)["']/gm)) {
        const next = find(file, spec);
        if (next) reached.add(next);
      }
    expect(reached.size).toBeGreaterThan(300);
    expect(reached.has("src/data/officialWageCurve.generated.ts")).toBe(true); // 따라가는 셈이 멈추지 않았는지
    for (const file of ["src/data/officialWageGroups.generated.ts", "src/lib/regionAverage.ts"]) expect(reached.has(file), file).toBe(false);
  });

  it("출처 없는 자체 참고표는 어디에도 남지 않았다", () => {
    expect(existsSync("src/data/salaryRankData.ts")).toBe(false);
    const files = (readdirSync("src", { recursive: true }) as string[]).filter((f) => /\.tsx?$/.test(f) && !f.includes("__tests__"));
    expect(files.length).toBeGreaterThan(900);
    for (const file of files) expect(read(`src/${file}`).replace(/^\s*(?:\/\/|\*).*$/gm, ""), file).not.toMatch(/자체 (?:연봉 )?참고표|가상 분포|SALARY_PERCENTILES|salaryRankData|연봉 분포 시뮬레이터/);
  });
});

/** 광고 자리의 이름을 나온 차례로 */
const ads = (html: string) => [...html.matchAll(/data-test-ad="([^"]+)"/g)].map((m) => m[1]);
const afterLastAd = (html: string) => html.slice(html.lastIndexOf("data-test-ad="));
const render = <P extends object>(component: ComponentType<P>, props = {} as P) => renderToStaticMarkup(createElement(component, props));
const region = async (slug: string) => renderToStaticMarkup(await RegionDetailPage({ params: Promise.resolve({ slug }) }));

describe("화면", () => {
  it("입력 칸: 원 단위로 적은 금액도 알아듣고, 없는 연봉 쪽으로 보내지 않는다", () => {
    expect(["5000", "5,000", "50000000", "0", "", "abc", "12000"].map(typedManwon)).toEqual([5_000, 5_000, 5_000, 0, 0, 0, 12_000]);
    for (let annual = 10; annual <= 21_000; annual += 37) expect(SALARY_STATIC_AMOUNTS, `${annual}`).toContain(salaryPageAmount(annual)! * 10_000);
    expect(salaryPageAmount(30_000)).toBeNull();
    expect([33.5, 1.2, 0.42, 0.03, 99.9].map(peopleAboveText)).toEqual(["100명 가운데 34명", "100명 가운데 1명", "1,000명 가운데 4명", "1만 명 가운데 3명", "100명 가운데 99명"].map((s) => `근로자 ${s}쯤이 더 많이 받습니다.`));
    expect([versus(4_760, 4_634), versus(4_634, 5_877), versus(1, 1)]).toEqual(["126만원 많음", "1,243만원 적음", "같음"]);
    expect([peopleKorean(1_735_725), peopleKorean(210_000), peopleKorean(37)]).toEqual(["173만 5,725명", "21만명", "37명"]);
  });

  it("/fun/salary-rank: 누르기 전에는 광고 없이 답과 표가 먼저 보인다", () => {
    const html = render(SalaryRankPage);
    expect(ads(html)).toEqual([]);
    expect(text(html)).toContain("연봉 5,000만원은 상위 33.5%, 7,000만원은 19.4%, 1억원은 8.7%입니다(국세청 2025년 귀속).");
    expect(html).not.toMatch(/NaN|undefined|Infinity/);
  });

  it("/fun/rank: 누르기 전에는 광고 없이 답과 표가 먼저 보인다", () => {
    const html = render(RankClient);
    expect(ads(html)).toEqual([]);
    expect(text(html).replace(/\u00a0/g, " ")).toContain("상위 10%는 연봉 약 9,500만원, 1%는 약 2억 1,200만원부터입니다.");
    expect(html).not.toMatch(/NaN|undefined|Infinity/);
  });

  it("결과 인접 광고는 두 쪽 모두 하나이고 단추를 누른 뒤에만 나온다", () => {
    for (const [file, gate] of [["src/components/calculators/SalaryRankCalculator.tsx", "{result && ("], ["src/app/fun/rank/RankClient.tsx", "{shown === null ? ("]]) {
      const source = read(file);
      expect(source.match(/<InArticleAd \/>/g), file).toHaveLength(1);
      expect(source.indexOf(gate), file).toBeGreaterThan(0);
      expect(source.indexOf(gate), file).toBeLessThan(source.indexOf("<InArticleAd />"));
      expect(source, file).not.toMatch(/framer-motion|setTimeout/);
    }
  });

  it("지역·업계 쪽의 광고 순서는 종전과 같고, 새 표는 마지막 광고 아래에만 있다", async () => {
    const hub = render(RegionIndexPage);
    expect(ads(hub)).toEqual(["home", "mid", "coupang", "multiplex"]);
    expect(afterLastAd(hub)).toContain('data-msy-module="region-ranking"');
    const industry = render(IndustryIndexPage);
    expect(ads(industry)).toEqual(["home", "mid", "multiplex", "coupang"]);
    expect(afterLastAd(industry)).toContain('data-msy-module="business-pay"');
    for (const { id } of regionsData) {
      const html = await region(id);
      expect(ads(html), id).toEqual(["home", "mid", "result", "article", "coupang", "multiplex"]);
      expect(afterLastAd(html), id).toContain('data-msy-module="region-district-pay"');
      expect(html, id).not.toMatch(/NaN|undefined|Infinity/);
    }
  });

  it("제주시와 서귀포시는 발표된 표의 이름이 서로 바뀌어 있어 바로잡고, 쪽에 그렇게 적는다", async () => {
    // 2024년 귀속은 제주시 185,520명·서귀포시 59,507명. 다음 해 표가 바로잡혀 나오면 생성기의 SWAPPED_NAMES 도 지운다
    expect(nts2025.districts["제주"].map(([name, people]) => [name, people])).toEqual([["제주시", 60_641], ["서귀포시", 188_642]]);
    expect(DISTRICTS_2025["제주"]).toEqual([["제주시", 3_841], ["서귀포시", 3_726]]);
    expect(await region("jeju")).toContain("이름이 서로 바뀌어 있어");
    expect(await region("busan")).not.toContain("이름이 서로 바뀌어 있어");
  });

  it("인천 쪽은 2026년에 바뀐 구 이름을, 지역 쪽의 업계 금액은 추정임을 밝힌다", async () => {
    expect(text(await region("incheon"))).toContain("2026년 7월 1일 제물포구·영종구·서구·검단구로 바뀌었습니다. 2025년 통계라 옛 이름으로 실었습니다.");
    const seoul = text(await region("seoul"));
    expect(seoul).not.toContain("제물포구");
    expect(seoul).toMatch(/IT·소프트웨어\s+추정 [\d,]+만원 →/);
  });

  it("직업·업계의 자체 금액은 국세청 비율 옆에서 추정·참고값이라고 적는다", () => {
    const read1 = (file: string) => read(file).match(/<PayRankLine label=\{`([^`]+)`\}/)?.[1];
    expect(read1("src/app/job/[slug]/page.tsx")).toBe("${job.name} 평균 연봉(자체 참고값)");
    expect(read1("src/app/industry/[slug]/page.tsx")).toBe("${industry.name} 추정 평균 연봉");
    expect(text(render(PayRankLine, { label: "간호사 평균 연봉(자체 참고값)", manwon: 4_500, basis: "salary" }))).toContain("간호사 평균 연봉(자체 참고값) 4,500만원은 전체 근로자 가운데 상위 38.9%입니다(국세청 2025년 귀속, 식대 포함).");
  });

  it("지역 목록은 공식 평균이 높은 곳부터이고 추정인 두 곳은 맨 뒤에 밝혀 둔다", () => {
    const sorted = sortByAverage(regionsData);
    expect(sorted.slice(0, 4).map(({ id }) => id)).toEqual(["seoul", "sejong", "ulsan", "gyeonggi"]);
    expect(sorted.slice(-2).map((r) => regionAverage(r).official)).toEqual([false, false]);
    const cards = text(render(RegionIndexPage));
    expect(cards.match(/2025년 평균 연봉 [\d,]+ 만원/g)).toHaveLength(17);
    expect(cards.match(/추정 평균 연봉 [\d,]+ 만원/g)).toHaveLength(2);
  });

  it("연봉 카드는 비과세 식대 연 240만원을 뺀 총급여로 견준 비율을 크게 적는다", () => {
    const html = render(SalaryTierCard, { annualSalary: 50_000_000 });
    expect(html).toContain("상위 33.5%");
    expect(html).toContain("국세청 2025년 귀속 통계 기준");
    expect(html).toContain("근로자 2,126만 명의");
    expect(html).not.toMatch(/30대|참고표|중위보다/);
    // 표의 시급 환산 금액처럼 만원으로 떨어지지 않아도 이 쪽의 다른 답과 같은 값
    expect(render(SalaryTierCard, { annualSalary: 26_835_600 })).toContain(`상위 ${topPercentLabel(salaryTopPercent(2_684))}`);
  });

  it("새 블록의 내부 링크는 모두 있는 쪽으로 간다", async () => {
    const blocks = [
      render(SalaryRankTables), render(PercentileTables), render(AgePayDetails), render(SalaryRankPage), render(RankClient),
      ...[5_000_000, 26_835_600, 50_000_000, 200_000_000, 350_000_000].map((amount) => render(SalaryPercentileBlock, { amount })),
      render(PayRankLine, { label: "연봉", manwon: 5_000, basis: "salary" }), render(RegionIndexPage), render(IndustryIndexPage), await region("yeouido"), await region("seoul"),
    ];
    const hrefs = new Set(blocks.flatMap((html) => [...html.matchAll(/href="(\/[^"#]*)"/g)].map((m) => m[1])));
    expect(hrefs.size).toBeGreaterThan(60);
    const monthly = new Set(getStaticMonthlyAmounts());
    for (const href of hrefs) {
      const [, kind, value] = /^\/(salary|monthly|region|industry|salary-db)\/([^/]+)$/.exec(href) ?? [];
      if (kind === "salary") expect(SALARY_STATIC_AMOUNTS, href).toContain(Number(value));
      else if (kind === "monthly") expect(monthly, href).toContain(Number(value));
      else if (kind === "region") expect(regionsData.some(({ id }) => id === value), href).toBe(true);
      else if (kind && !existsSync(`src/app${href}/page.tsx`)) expect(existsSync(`src/app/${kind}/[${kind === "salary-db" ? "id" : "slug"}]/page.tsx`), href).toBe(true);
      else if (href.startsWith("/salary-db/listed/")) expect(existsSync("src/app/salary-db/listed/[stockCode]/page.tsx")).toBe(true);
      else if (href.startsWith("/guides/")) expect(koGuides.some(({ slug }) => `/guides/${slug}` === href), href).toBe(true);
      else if (!kind) expect(existsSync(`src/app${href === "/" ? "" : href}/page.tsx`), href).toBe(true);
    }
    for (const html of blocks) expect(html).not.toMatch(/NaN|undefined|Infinity/);
  });

  it("사이트 안 검색에서 사람들이 치는 말로 세 쪽을 찾는다", () => {
    const first = (query: string) => searchEntries(query, 1)[0]?.href;
    for (const query of ["평균 연봉", "나이별 평균 연봉", "직장인 평균 연봉", "30대 평균 연봉", "50대 평균 연봉"]) expect(first(query), query).toBe("/career-stages-2026");
    for (const query of ["내 연봉 순위", "연봉 순위 계산기", "연봉 상위 몇 프로", "상위 퍼센트"]) expect(first(query), query).toBe("/fun/salary-rank");
    expect(first("연봉 백분위")).toBe("/fun/rank");
  });

  it("질문과 답은 화면에 그대로 보이고 숫자는 자료와 같다", () => {
    for (const [html, faq] of [[render(SalaryRankTables), SALARY_RANK_FAQ], [render(PercentileTables), PERCENTILE_FAQ]] as const)
      for (const { question, answer } of faq) { expect(html).toContain(question); expect(html).toContain(answer); }
    expect(SALARY_RANK_FAQ[1].answer).toBe("상위 8.7%입니다(식대 월 20만원을 뺀 총급여 9,760만원으로 셈). 총급여가 1억원을 넘은 사람은 2025년에 173만 5,725명으로 전체의 8.16%였고, 2024년에는 7.33%였습니다.");
    expect(PERCENTILE_FAQ[1].answer).toContain("2024년 귀속 발표 자료에서 상위 1%인 21만 785명의 평균은 3억 4,630만원이었습니다.");
  });

  it("백분위표는 상위 0.1%부터 100%까지 109줄이고 누적 비중은 100%로 끝난다", () => {
    const rows = [...render(PercentileTables).matchAll(/<tr[^>]*><th scope="row"[^>]*>([^<]+)<\/th>((?:<td[^>]*>[^<]*<\/td>)+)<\/tr>/g)].map((m) => [m[1], ...[...m[2].matchAll(/>([^<]*)<\/td>/g)].map((c) => c[1])]).filter((r) => r.length === 5);
    expect(rows).toHaveLength(109);
    expect(rows[0]).toEqual(["0.1%", "5억 1,600", "9억 9,934", "2.2%", "11.2%"]);
    expect(rows[9]).toEqual(["1%", "1억 9,600", "1억 9,953", "7.7%", "30.3%"]);
    expect(rows[18]).toEqual(["10%", "8,940", "9,117", "31.7%", "71.7%"]);
    expect(rows[108]).toEqual(["100%", "0", "21", "100.0%", "100.0%"]);
    expect([GROUP_PAY_2024, GROUP_TAX_2024].map((list) => list.length)).toEqual([109, 109]);
    expect(GROUP_BORDERS_2024).toHaveLength(108);
    expect(WAGE_FILERS_2024).toBe(21_078_535);
  });
});

describe("제목과 설명", () => {
  it("제목은 34자, 설명은 126자 안이고 서로 다르며 무엇을 찾는 사람인지가 앞에 온다", async () => {
    const pages: [path: string, metadata: { title?: unknown; description?: string | null }, starts: string][] = [
      ["/fun/salary-rank", salaryRankMetadata, "연봉 상위 퍼센트 계산기"],
      ["/fun/rank", rankMetadata, "연봉 백분위표"],
      ["/career-stages-2026", careerMetadata, "연령별 평균 연봉"],
      ["/region", regionHubMetadata, "지역별 평균 연봉"],
      ["/industry", industryMetadata, "산업별·업종별 평균 연봉"],
      ...await Promise.all(regionsData.map(async ({ id, nameShort }): Promise<[string, { title?: unknown; description?: string | null }, string]> =>
        [`/region/${id}`, await regionMetadata({ params: Promise.resolve({ slug: id }) }), `${nameShort} 평균 연봉`])),
    ];
    const titles = pages.map(([path, metadata, starts]) => {
      const title = (metadata.title as { absolute: string }).absolute.replace(/ \| 머니샐러리$/, "");
      expect(title.startsWith(starts), `${path}: ${title}`).toBe(true);
      expect(title.length, `${path}: ${title}`).toBeLessThanOrEqual(34);
      expect(metadata.description!.length, `${path}: ${metadata.description}`).toBeLessThanOrEqual(126);
      return title;
    });
    expect(new Set(titles).size).toBe(titles.length);
    expect(new Set(pages.map(([, metadata]) => metadata.description)).size).toBe(pages.length);
  });
});
