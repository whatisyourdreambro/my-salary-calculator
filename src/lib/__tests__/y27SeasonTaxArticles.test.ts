// 2027년 1~2월 연말정산 철 글 다섯(2026-12-26) — 공제 한도표·간소화·환급금·부양가족 소득 기준·중소기업 감면.
// 제목과 첫 문장, 표의 숫자(사이트의 계산 함수와 상수로 다시 셈한다), 쪽끼리의 링크, 휴대폰 표 폭, 빈칸을 고정한다.
// 표의 금액은 손으로 옮긴 숫자라 요율·한도·계산이 바뀌면 여기서 먼저 드러난다.
import { existsSync, readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));

import { html as dependentBelow } from "@/components/calc-articles/dependent-check";
import { html as refundBelow } from "@/components/calc-articles/january-bonus";
import { html as smbBelow } from "@/components/calc-articles/smb-income-tax-break";
import { YEAR_END_STEPS } from "@/data/yearEndTaxHub";
import { cardBaseLimit, CARD_EXTRA_LIMIT_2026, CARD_RATES_2026 } from "@/lib/cardDeduction2026";
import { ageInTaxYear, BASIC_DEDUCTION, EXTRA_DISABLED, EXTRA_SENIOR_70, judgeDependent, type DependentInput } from "@/lib/dependentEligibility";
import { DONATION_CREDIT_2026 } from "@/lib/donationCredit";
import { getGuideContentDate } from "@/lib/guideContentRevisions";
import { filterAndSortGuides } from "@/lib/guideDiscovery";
import { GUIDE_SEASON_2027_DAY } from "@/lib/guideContentRevisions.season2027";
import { guideSupplements } from "@/lib/guides/supplements";
import { koGuides } from "@/lib/guidesContent";
import { guideCards } from "@/lib/guidesMeta.generated";
import { estimateJanuaryBonus2026 } from "@/lib/januaryBonus2026";
import { phoneTableMinWidth } from "@/lib/phoneTables";
import { getCalculatorBySlug } from "@/lib/simpleCalculators";
import { applySmeYouthReduction, computeSmbTaxBreak, SMB_BREAK_CAP_PER_YEAR } from "@/lib/smbTaxBreak";
import {
  BIRTH_CREDIT_2026, calcIncomeTax2026, childTaxCredit2026, earnedIncomeDeduction2026, earnedIncomeTaxCredit2026, EDUCATION_CREDIT_2026,
  HOUSING_SUBSCRIPTION_DEDUCTION_2026, INSURANCE_CREDIT_2026, MARRIAGE_CREDIT_2026, MEDICAL_CREDIT_2026, PENSION_ACCOUNT_CREDIT_2026,
  RENT_CREDIT_2026, STANDARD_TAX_CREDIT_2026,
} from "@/lib/taxConstants2026";
import { YEAR_END_HUB_DATED_FAQS } from "@/lib/yearEndDatedFaqs";
import { calculateYearEndTax, deriveAnnualSocialInsurance2026 } from "@/lib/yearEndTaxCalculator";

const guide = (slug: string) => koGuides.find((g) => g.slug === slug)!;
const plain = (html: string) =>
  html.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<[^>]+>/g, "").replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const won = (n: number) => `${Math.round(n).toLocaleString("ko-KR")}원`;
const man = (n: number) => `${(n / 10_000).toLocaleString("ko-KR")}만원`;
/** 표 줄들 — 줄마다 칸의 글 */
const rowsOf = (table: string) => [...table.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map(([, tr]) => [...tr.matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/g)].map(([, cell]) => plain(cell)));
const tablesOf = (html: string) => [...html.matchAll(/<table\b[^>]*>[\s\S]*?<\/table>/g)].map((m) => m[0]);
/** 소제목 다음에 오는 첫 표 */
const tableAfter = (html: string, heading: string) => { const at = html.indexOf(heading); expect(at, heading).toBeGreaterThan(-1); return rowsOf(tablesOf(html.slice(at))[0]); };
const row = (rows: string[][], name: string) => { const hit = rows.find((cells) => cells[0] === name); expect(hit, name).toBeDefined(); return hit!; };

const LIMITS = guide("year-end-tax-2026");
const SIMPLE = guide("hometax-year-end-preview-2026");
const LIMITS_BELOW = guideSupplements["year-end-tax-2026"];
const SIMPLE_BELOW = guideSupplements["hometax-year-end-preview-2026"];

type PageModule = { default: () => React.ReactNode; metadata: { title: { absolute: string }; description: string; openGraph: { images: { url: string }[] } } };
/** 계산기 쪽 — 화면 HTML(광고는 시험 환경이라 자리가 비어 있다)과 메타 */
const calc: Record<string, { html: string; meta: PageModule["metadata"] }> = {};
beforeAll(async () => {
  for (const [slug, load] of Object.entries({
    "january-bonus": () => import("@/app/calc/january-bonus/page"),
    "dependent-check": () => import("@/app/calc/dependent-check/page"),
    "smb-income-tax-break": () => import("@/app/calc/smb-income-tax-break/page"),
  })) {
    const mod = (await load()) as unknown as PageModule;
    calc[slug] = { html: renderToStaticMarkup(createElement(mod.default as React.FC)), meta: mod.metadata };
  }
}, 60_000);

describe("제목·설명·날짜", () => {
  it("가이드 두 편 — 34자 이내, 검색 설명은 120자 이내, 화면 날짜는 새로 쓴 날", () => {
    expect(LIMITS.title).toBe("2026년 귀속 연말정산 공제 한도표와 1월에 할 일");
    expect(SIMPLE.title).toBe("연말정산 간소화 1월 15일, 내가 할 일");
    for (const g of [LIMITS, SIMPLE]) {
      expect(g.title.length, g.slug).toBeLessThanOrEqual(34);
      expect((g.metaDescription ?? g.description).length, g.slug).toBeLessThanOrEqual(120);
      expect(getGuideContentDate(g), g.slug).toBe(GUIDE_SEASON_2027_DAY);
    }
    for (const fact of ["연금계좌 900만원", "월세 1,000만원", "카드 300만원", "2027년 1월 15일"]) expect(LIMITS.metaDescription).toContain(fact);
    // 간소화 글의 화면 요약은 카드에도 나온다 — 이직·퇴사를 적으면 그 태그 목록에 한 장이 늘어 아래 광고가 내려간다
    expect(SIMPLE.description).toBe("경우별로 할 일과 부모님 자료 동의 순서를 정리했습니다.");
    for (const tag of ["이직", "퇴사"]) expect(filterAndSortGuides(guideCards, { query: tag }).map((g) => g.slug)).not.toContain(SIMPLE.slug);
    for (const fact of ["2027년 1월 15일(금)", "19일(화)까지", "이직, 퇴사, 부모님 자료"]) expect(SIMPLE.metaDescription).toContain(fact);
  });

  it("계산기 세 쪽 — 검색 제목만 바뀌고 H1 과 공유 이미지 이름은 그대로다", () => {
    for (const [slug, title, name] of [
      ["january-bonus", "연말정산 환급금 언제 들어오나 2027 — 금액·조회", "13월의 월급 시뮬레이터"],
      ["dependent-check", "연말정산 부양가족 소득 기준표 — 연금·알바·실업급여", "부양가족 인적공제 판정기"],
      ["smb-income-tax-break", "중소기업 소득세 감면, 연봉별로 얼마 줄어드나", "중소기업 취업자 소득세 감면 계산기"],
    ] as const) {
      const { html, meta } = calc[slug];
      expect(meta.title.absolute, slug).toBe(`${title} | 머니샐러리`);
      expect(title.length, slug).toBeLessThanOrEqual(34);
      expect(meta.description.length, slug).toBeLessThanOrEqual(130);
      expect(JSON.stringify(meta.openGraph.images), slug).toContain(`name=${encodeURIComponent(name)}`);
      expect(plain(/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html)![1]), slug).toBe(name);
    }
  });
});

describe("첫 문장이 답이다", () => {
  const lead = (html: string) => plain(/<p class="lead">([\s\S]*?)<\/p>/.exec(html)![1]);
  /** 본문(article) 첫 소제목 다음 문단 */
  const first = (slug: string) => plain(/<article[\s\S]*?<\/h2>\s*<p[^>]*>([\s\S]*?)<\/p>/.exec(calc[slug].html)![1]);

  it("공제 한도표와 간소화 글", () => {
    expect(lead(LIMITS.content)).toMatch(/^2026년에 번 소득의 연말정산은 2027년 1월 15일\(금\) 간소화 자료가 열리면서 시작합니다\. 연금계좌 900만원, 월세 1,000만원처럼/);
    expect(lead(SIMPLE.content)).toMatch(/^연말정산 간소화는 2027년 1월 15일\(금\)에 열리고, 국세청이 자료를 회사로 보내 주는 일괄제공 동의는 1월 19일\(화\)까지입니다\./);
  });

  it("계산기 세 쪽", () => {
    expect(first("january-bonus")).toMatch(/^2026년 귀속 연말정산 환급금은 보통 2027년 2월이나 3월 월급에 함께 들어옵니다\. 원천징수영수증의 차감징수세액이 마이너스면/);
    expect(first("dependent-check")).toMatch(/^기초연금, 실업급여, 육아휴직급여는 세지 않으니, .* 국민연금은 과세되는 몫이 2026년에 516만6,667원까지, 알바는 총급여 500만원까지입니다\.$/);
    expect(first("smb-income-tax-break")).toMatch(/^감면 대상 중소기업에 취업한 청년은 5년 동안 소득세가 90% 줄어, 연봉 3,000만원이면 한 해 약 50만원, 4,000만원이면 약 153만원을 덜 냅니다/);
  });
});

describe("공제 한도표 — 사이트 상수와 같다", () => {
  it("본문 표 열 줄", () => {
    const rows = tableAfter(LIMITS.content, "공제 한도 한눈에");
    expect(rows).toHaveLength(11);
    const D = DONATION_CREDIT_2026, P = PENSION_ACCOUNT_CREDIT_2026, R = RENT_CREDIT_2026;
    const pct = (n: number) => `${Math.round(n * 100)}%`;
    expect(row(rows, "연금저축·IRP").slice(1)).toEqual([man(P.TOTAL_CAP), `세액공제 ${pct(P.RATE_HIGH)} (${man(P.SALARY_15_MAX)} 초과 ${pct(P.RATE_LOW)})`]);
    expect(row(rows, "월세").slice(1)).toEqual([man(R.CAP), `세액공제 ${pct(R.RATE_HIGH)} (${man(R.SALARY_17_MAX)} 초과 ${pct(R.RATE_LOW)})`]);
    expect(row(rows, "신용카드")[1]).toBe(`${man(cardBaseLimit(true, 0))} (7,000만원 초과 ${man(cardBaseLimit(false, 0))})`);
    expect(row(rows, "신용카드")[2]).toBe(`소득공제 ${pct(CARD_RATES_2026.CREDIT)}. 체크카드, 현금영수증 ${pct(CARD_RATES_2026.CHECK_CASH)}`);
    expect(row(rows, "전통시장·대중교통").slice(1)).toEqual([`따로 ${man(CARD_EXTRA_LIMIT_2026.LOW_SALARY)} (7,000만원 초과 ${man(CARD_EXTRA_LIMIT_2026.HIGH_SALARY)})`, `소득공제 ${pct(CARD_RATES_2026.TRADITIONAL)}`]);
    expect(row(rows, "의료비").slice(1)).toEqual([`${man(MEDICAL_CREDIT_2026.DEPENDENT_CAP)}, 본인은 한도 없음`, `세액공제 ${pct(MEDICAL_CREDIT_2026.RATE)}`]);
    expect(row(rows, "교육비").slice(1)).toEqual([`초중고 ${man(EDUCATION_CREDIT_2026.SCHOOL_CAP)}, 대학생 ${man(EDUCATION_CREDIT_2026.UNIVERSITY_CAP)}`, `세액공제 ${pct(EDUCATION_CREDIT_2026.RATE)}`]);
    expect(row(rows, "보장성 보험료").slice(1)).toEqual([man(INSURANCE_CREDIT_2026.LIMIT), `세액공제 ${pct(INSURANCE_CREDIT_2026.RATE)}`]);
    expect(row(rows, "청약저축").slice(1)).toEqual([`낸 돈 ${man(HOUSING_SUBSCRIPTION_DEDUCTION_2026.LIMIT)}`, `소득공제 ${pct(HOUSING_SUBSCRIPTION_DEDUCTION_2026.RATE)}`]);
    expect(row(rows, "자녀").slice(1)).toEqual([`1명 ${man(childTaxCredit2026(1))}, 2명 ${man(childTaxCredit2026(2))}`, `세액공제, 3명부터 ${man(childTaxCredit2026(3) - childTaxCredit2026(2))}씩 추가`]);
    expect(row(rows, "고향사랑기부금").slice(1)).toEqual([man(D.HOMETOWN_CAP), `세액공제, ${man(D.FULL_CREDIT_LIMIT)}까지 전액`]);
    // 표 다음 조건 — 자녀 수별 카드 한도, 고향사랑 구간
    const text = plain(LIMITS.content);
    expect(text).toContain(`한도는 자녀가 1명이면 ${man(cardBaseLimit(true, 1))}, 2명부터 ${man(cardBaseLimit(true, 2))}입니다(총급여 7,000만원 초과는 ${man(cardBaseLimit(false, 1))}, ${man(cardBaseLimit(false, 2))})`);
    expect(text).toContain(`연금저축은 ${man(P.SAVINGS_CAP)}까지입니다`);
    expect(text).toContain(`10만원을 넘으면 ${man(D.HOMETOWN_MID_UPPER)}까지 ${pct(D.HOMETOWN_RATE_MID)}, 그 위는 ${pct(D.HOMETOWN_RATE)}입니다`);
  });

  it("광고 아래 '표에 없는 항목'", () => {
    const rows = tableAfter(LIMITS_BELOW, "표에 없는 항목의 한도");
    expect(row(rows, "본인·부양가족")).toEqual(["본인·부양가족", `1명 ${man(BASIC_DEDUCTION)}`, `소득공제. 70세 이상 ${man(EXTRA_SENIOR_70)}, 장애인 ${man(EXTRA_DISABLED)}을 더합니다`]);
    expect(row(rows, "혼인")[1]).toBe(`1명 ${man(MARRIAGE_CREDIT_2026.AMOUNT)}`);
    expect(row(rows, "혼인")[2]).toContain(`${MARRIAGE_CREDIT_2026.REGISTERED_FROM.slice(0, 4)}~${MARRIAGE_CREDIT_2026.REGISTERED_UNTIL.slice(0, 4)}년 혼인신고`);
    expect(row(rows, "출산·입양")[1]).toBe(`첫째 ${man(BIRTH_CREDIT_2026.FIRST)}, 둘째 ${man(BIRTH_CREDIT_2026.SECOND)}, 셋째부터 ${man(BIRTH_CREDIT_2026.THIRD_PLUS)}`);
    expect(row(rows, "중소기업 취업자").slice(1)).toEqual([`세금 ${man(SMB_BREAK_CAP_PER_YEAR)}`, "청년 90%. 60세 이상, 장애인, 경력단절은 70%. 연봉별로 줄어드는 세금"]);
    expect(row(rows, "기부금")[1]).toBe(`종교단체는 근로소득금액의 ${DONATION_CREDIT_2026.LIMIT_RELIGIOUS_RATIO * 100}%, 그 밖의 일반기부금은 ${DONATION_CREDIT_2026.LIMIT_GENERAL_RATIO * 100}%`);
  });

  it("총급여별 문턱(25%·3%)과 서류 내기 전 세금(지방소득세 포함)", () => {
    const rows = tableAfter(LIMITS_BELOW, "내 총급여에서 공제가 시작되는 금액");
    const only = { disabledDependents: 0, seniorDependents: 0, housingSubscription: 0, creditCard: 0, debitCardAndCash: 0, traditionalMarket: 0, publicTransport: 0, children: 0,
      childTaxCreditEligibleChildren: 0, birthsOrAdoptions: 0, pensionSavings: 0, irp: 0, lifeInsurance: 0, medicalExpenses: 0, educationExpenses: 0, donation: 0, monthlyRent: 0 };
    for (const salary of [30, 40, 50, 60, 80].map((n) => n * 1_000_000)) {
      const r = calculateYearEndTax({ grossSalary: salary, prepaidTax: 0, dependents: 1, ...deriveAnnualSocialInsurance2026(salary), ...only });
      expect(row(rows, man(salary)).slice(1), man(salary)).toEqual([man(salary * 0.25), man(salary * 0.03), `약 ${Math.round((r.determinedTax * 1.1) / 10_000)}만원`]);
      expect(r.standardTaxCreditApplied, man(salary)).toBe(salary === 30_000_000); // 설명: 3,000만원 줄만 표준세액공제 쪽이 적다
    }
  });
});

describe("간소화 글 — 날짜와 요일", () => {
  it("본문·보강의 요일이 2027년 달력과 맞는다", () => {
    const all = [LIMITS.content, LIMITS_BELOW, SIMPLE.content, SIMPLE_BELOW, refundBelow, dependentBelow, smbBelow, ...Object.values(calc).map((c) => c.html)].map(plain).join("\n");
    const found = [...all.matchAll(/(\d{1,2})월 (\d{1,2})일\(([일월화수목금토])\)/g)];
    expect(found.length).toBeGreaterThan(15);
    for (const [text, m, d, day] of found) expect("일월화수목금토"[new Date(Date.UTC(2027, Number(m) - 1, Number(d))).getUTCDay()], text).toBe(day);
  });

  it("경우별 표 — 옮긴 사람은 다시 동의하고, 미성년 자녀는 동의 대신 신청한다", () => {
    const rows = tableAfter(SIMPLE.content, "내 경우엔 무엇을 하나");
    expect(rows).toHaveLength(7);
    expect(row(rows, "회사를 옮김").slice(1)).toEqual(["새 회사로 다시 동의, 전 직장 원천징수영수증 제출", "1월 19일, 회사 마감일"]);
    // 성년: 귀속연도 12월 31일에 19세 이상(2007년생까지)
    expect([ageInTaxYear(2007), ageInTaxYear(2008)]).toEqual([19, 18]);
    expect(row(rows, "부모님, 성인 자녀(2007년생까지)")[1]).toBe("그 가족이 자료 제공에 동의");
    expect(row(rows, "미성년 자녀(2008년생부터)")[1]).toContain("미성년자녀 신청");
  });

  it("끝난 미리보기 설명과 옛 앱 이름이 없다", () => {
    expect(SIMPLE.content).not.toMatch(/미리보기가 보여주는 것|미리보기와 간소화 서비스|손택스/);
    expect(SIMPLE.content).toContain("모바일 홈택스 앱에서도 되며");
  });
});

describe("환급금 — 읽는 법과 보기", () => {
  it("차감징수세액 표는 소득세에 지방소득세 10%를 더한 금액이다", () => {
    const rows = tableAfter(calc["january-bonus"].html, "은 원천징수영수증 첫 쪽 아래");
    const num = (s: string) => Number(s.replace(/[^\d-]/g, ""));
    for (const [tax, local, total] of rows.slice(1)) {
      expect(num(local)).toBe(num(tax) * 0.1);
      expect(total).toBe(num(tax) < 0 ? `${won(-(num(tax) + num(local)))} 받음` : `${won(num(tax) + num(local))} 더 냄`);
    }
    expect(calc["january-bonus"].meta.description).toContain("차감징수세액이 -30만원이면 지방소득세까지 33만원을 받습니다");
  });

  it("같은 쪽 계산기도 '뗀 세금 − 결정세액'으로 셈하고, 결정세액이 0원이면 뗀 세금을 모두 돌려준다", () => {
    const input = { card: 0, irp: 0, medical: 0, donation: 0, hasSpouse: false, dependents: 0 };
    const r = estimateJanuaryBonus2026({ ...input, salary: 50_000_000, withheldWithLocal: 4_000_000 });
    expect(r.refund).toBe(r.withheld - r.totalFinalTax);
    expect(r.totalFinalTax).toBe(Math.round(r.determinedTax * 1.1));
    const zero = estimateJanuaryBonus2026({ ...input, salary: 10_000_000, withheldWithLocal: 110_000 });
    expect([zero.determinedTax, zero.refund]).toEqual([0, 110_000]);
  });

  it("국세청 보기: 결정세액 − 기납부세액 = 차감징수세액, 두 칸의 합 37,660원", () => {
    const rows = tableAfter(refundBelow, "국세청 보기로 영수증 읽기").slice(1).map((cells) => cells.slice(1).map((c) => Number(c.replace(/[^\d-]/g, ""))));
    expect(rows[0].map((v, i) => v - rows[1][i])).toEqual(rows[2]);
    expect(refundBelow).toContain(`두 칸을 더한 ${won(-(rows[2][0] + rows[2][1]))}`);
  });

  it("2024년 귀속 통계의 비율은 인원에서 나온다(신고 2,107만8,535명)", () => {
    const total = 21_078_535;
    expect(row(tableAfter(refundBelow, "다른 직장인은 얼마를 돌려받았나"), "돌려받음")[1]).toBe(`${((14_854_954 / total) * 100).toFixed(1)}% (약 1,485만명)`);
    expect(row(tableAfter(refundBelow, "다른 직장인은 얼마를 돌려받았나"), "더 냄")[1]).toBe(`${((3_772_299 / total) * 100).toFixed(1)}% (약 377만명)`);
  });
});

describe("부양가족 소득 기준표", () => {
  /** 연금소득공제(소득세법 제47조의2) 뒤의 연금소득금액 */
  const pensionIncome = (v: number) => {
    const deduction = v <= 3_500_000 ? v : v <= 7_000_000 ? 3_500_000 + (v - 3_500_000) * 0.4 : v <= 14_000_000 ? 4_900_000 + (v - 7_000_000) * 0.2 : 6_300_000 + (v - 14_000_000) * 0.1;
    return v - Math.min(deduction, 9_000_000);
  };
  const workIncome = (gross: number) => gross - earnedIncomeDeduction2026(gross);

  it("516만6,667원과 333만3,333원은 소득금액이 꼭 100만원이 되는 금액이다", () => {
    expect(Math.round(pensionIncome(5_166_667))).toBe(1_000_000);
    expect(5_166_667 - Math.round(pensionIncome(5_166_667))).toBe(4_166_667);
    expect(workIncome(3_333_333)).toBeLessThanOrEqual(1_000_000);
    expect(workIncome(3_333_334)).toBeGreaterThan(1_000_000);
    expect(pensionIncome(7_000_000)).toBe(2_100_000); // 사적연금 종합과세 보기
    for (const text of ["과세되는 연금이 한 해 516만6,667원 이하면 됩니다", "연금소득공제 416만6,667원", "총급여가 333만3,333원을 넘으면"]) expect(calc["dependent-check"].html).toContain(text);
    expect(dependentBelow).toContain("700만원을 받아도 소득금액이 210만원이라 안 됩니다");
  });

  it("보기 일곱의 판정이 같은 쪽 판정기와 같다", () => {
    const rows = tableAfter(dependentBelow, "보기로 확인하기").slice(1);
    const base = { isDisabled: false, living: "together" } as const;
    const inputs: DependentInput[] = [
      { ...base, relation: "spouse", birthYear: 1990, incomeType: "workOnly", incomeAmount: 4_800_000 },
      { ...base, relation: "spouse", birthYear: 1990, incomeType: "other", incomeAmount: workIncome(2_000_000) + 2_000_000 },
      { ...base, relation: "spouse", birthYear: 1990, incomeType: "other", incomeAmount: workIncome(2_000_000) + 500_000 },
      { ...base, relation: "descendant", birthYear: 2008, incomeType: "workOnly", incomeAmount: 5_200_000 },
      { ...base, relation: "ascendant", birthYear: 1955, incomeType: "other", incomeAmount: pensionIncome(400_000 * 12) },
      { ...base, relation: "ascendant", birthYear: 1955, incomeType: "other", incomeAmount: pensionIncome(500_000 * 12) }, // 모두 과세된다고 볼 때만 넘는다
      { ...base, relation: "ascendant", birthYear: 1955, incomeType: "none", incomeAmount: 0 }, // 이자 2,000만원 이하는 분리과세
    ];
    expect(rows.map((cells) => cells[2])).toEqual(inputs.map((input, i) => (i === 5 ? "확인 필요" : judgeDependent(input).eligible ? "맞음" : "넘음")));
    expect(judgeDependent(inputs[5]).eligible).toBe(false);
    expect(rows[1][1]).toBe("60만원 + 200만원 = 260만원");
    expect(rows[2][1]).toBe("60만원 + 50만원 = 110만원");
  });

  it("2027년에 번 소득부터의 300만원·750만원은 2026년 귀속 기준과 섞이지 않는다", () => {
    expect(dependentBelow).toContain("2027년에 번 소득부터는 기준이 소득금액 300만원(근로소득만 있으면 총급여 750만원)으로 오르고, 2028년 초 연말정산부터 적용됩니다");
    expect(tablesOf(calc["dependent-check"].html).join()).not.toMatch(/300만원|750만원/);
  });
});

describe("중소기업 소득세 감면 — 연봉별 표", () => {
  const saved = (annualSalary: number, breakType: "youth" | "other") => computeSmbTaxBreak({ annualSalary, dependents: 1, breakType }).savedAnnualTotal;

  it("여덟 줄이 계산기와 같다(본인 1명, 지방소득세 포함)", () => {
    const rows = tableAfter(calc["smb-income-tax-break"].html, "연봉별로 한 해 줄어드는 세금").slice(1);
    expect(rows.map((cells) => cells[0])).toEqual(["2,400만원", "2,800만원", "3,000만원", "3,600만원", "4,000만원", "4,500만원", "5,000만원", "6,000만원"]);
    for (const [salary, youth, other] of rows) {
      const annual = Number(salary.replace(/[^\d]/g, "")) * 10_000;
      expect([youth, other], salary).toEqual([won(saved(annual, "youth")), won(saved(annual, "other"))]);
    }
    for (const text of [calc["smb-income-tax-break"].meta.description, plain(calc["smb-income-tax-break"].html)]) {
      expect(text).toContain(`약 ${Math.round(saved(30_000_000, "youth") / 10_000)}만원`);
      expect(text).toContain(`약 ${Math.round(saved(40_000_000, "youth") / 10_000)}만원`);
    }
  });

  it("감면 한도 200만원은 청년 약 3,980만원, 나머지 약 4,540만원부터 걸린다", () => {
    const startsAt = (breakType: "youth" | "other") => { let v = 30_000_000; while (!computeSmbTaxBreak({ annualSalary: v, dependents: 1, breakType }).reductionCapped) v += 10_000; return Math.round(v / 100_000) * 10; };
    expect([startsAt("youth"), startsAt("other")]).toEqual([3_980, 4_540]);
    expect(plain(calc["smb-income-tax-break"].html)).toContain("청년은 연봉 약 3,980만원, 나머지는 약 4,540만원부터 감면 한도 200만원에 걸리고");
  });

  it("국세청 보기(총급여 3,600만원, 배우자 1명)도 같은 산식으로 맞는다", () => {
    const gross = 36_000_000;
    const base = gross - earnedIncomeDeduction2026(gross) - 2 * BASIC_DEDUCTION - 1_200_000 - 1_000_000;
    const tax = calcIncomeTax2026(base);
    const credit = earnedIncomeTaxCredit2026(tax, gross);
    const final = (rate: number) => { const r = rate ? applySmeYouthReduction({ calculatedTax: tax, earnedIncomeCredit: credit, rate }) : { reduction: 0, creditAfter: credit }; return Math.max(0, Math.round(tax - r.reduction - r.creditAfter - STANDARD_TAX_CREDIT_2026.WAGE_EARNER)); };
    const paid = 56_850 * 12;
    const rows = tableAfter(smbBelow, "국세청 보기: 연말정산 결과가").slice(1);
    for (const [i, rate] of [0, 0.7, 0.9].entries()) {
      const due = final(rate);
      expect(rows[i].slice(1)).toEqual([won(due), due > paid ? `${won(due - paid)} 더 냄` : `${won(paid - due)} 돌려받음`]);
    }
  });

  it("근로소득세액공제를 줄이는 근거는 조특령 제27조 제9항이다 — 소득세법 제59조 제3항은 일용근로자 공제다", () => {
    const files = ["src/app/calc/smb-income-tax-break/page.tsx", "src/app/calc/smb-income-tax-break/Client.tsx", "src/lib/smbTaxBreak.ts", "src/lib/calculator.ts", "src/lib/withholdingTaxTable2026.ts"];
    for (const file of files) expect(readFileSync(file, "utf8"), file).not.toMatch(/59조 ?(?:제)?3항|§59③/);
    expect(calc["smb-income-tax-break"].html).toContain("감면 비율만큼 축소 (조특령 27조 9항)");
    expect(calc["smb-income-tax-break"].html).toContain("조세특례제한법 시행령 제27조 제9항");
  });

  it("권역별 표는 글 다음에 그대로 있다", () => {
    const layout = readFileSync("src/app/calc/layout.tsx", "utf8");
    expect(layout.indexOf("<CalcArticle />")).toBeGreaterThan(-1);
    expect(layout.indexOf("<CalcArticle />")).toBeLessThan(layout.indexOf("<CalcAfterAdsLink />"));
    expect(readFileSync("src/components/calc-after/data/smb-income-tax-break.ts", "utf8")).toContain('title: "2027년 소득부터 적용되는 권역별 감면"');
  });
});

describe("다섯 쪽 모두", () => {
  const texts = () => ({
    "/guides/year-end-tax-2026": LIMITS.title + LIMITS.description + LIMITS.metaDescription + LIMITS.content + LIMITS_BELOW,
    "/guides/hometax-year-end-preview-2026": SIMPLE.title + SIMPLE.description + SIMPLE.metaDescription + SIMPLE.content + SIMPLE_BELOW,
    "/calc/january-bonus": calc["january-bonus"].html + refundBelow,
    "/calc/dependent-check": calc["dependent-check"].html + dependentBelow,
    "/calc/smb-income-tax-break": calc["smb-income-tax-break"].html + smbBelow,
  });

  it("빈칸과 해가 바뀌면 틀리는 말이 없다", () => {
    for (const [route, html] of Object.entries(texts())) {
      const text = plain(html);
      expect(text, route).not.toMatch(/⟦|⟧|undefined|NaN/);
      expect(text, route).not.toMatch(/올해|내년|작년|이번 달|지난달|최근 발표/);
    }
  });

  it("서로 이어지고, 글 안의 링크는 모두 있는 쪽이다", () => {
    const all = texts();
    for (const [from, to] of [
      ["/guides/year-end-tax-2026", ["/guides/hometax-year-end-preview-2026", "/calc/january-bonus", "/calc/dependent-check", "/calc/smb-income-tax-break"]],
      ["/guides/hometax-year-end-preview-2026", ["/guides/year-end-tax-2026", "/calc/dependent-check", "/year-end-tax-mid-resign"]],
      ["/calc/january-bonus", ["/guides/year-end-tax-2026", "/year-end-tax-mid-resign"]],
      ["/calc/dependent-check", ["/guides/parent-support-deduction-integration-2026"]],
      ["/calc/smb-income-tax-break", ["/calc/january-bonus"]],
    ] as const) for (const href of to) expect(all[from], `${from} → ${href}`).toContain(`href="${href}"`);
    const slugs = new Set(guideCards.map((g) => g.slug));
    for (const [route, html] of Object.entries({ LIMITS: LIMITS.content + LIMITS_BELOW, SIMPLE: SIMPLE.content + SIMPLE_BELOW, refundBelow, dependentBelow, smbBelow })) {
      for (const [, href] of html.matchAll(/<a href="(\/[^"#?]*)/g)) {
        const inGuide = /^\/guides\/([a-z0-9-]+)$/.exec(href)?.[1];
        const simple = /^\/calc\/([a-z0-9-]+)$/.exec(href)?.[1];
        expect(inGuide ? slugs.has(inGuide) : existsSync(`src/app${href}/page.tsx`) || Boolean(simple && getCalculatorBySlug(simple)), `${route} → ${href}`).toBe(true);
      }
    }
  });

  it("표는 360px 휴대폰에서 낱말을 쪼개지 않고 들어간다 — 가이드 본문 칸 286px, 광고 아래 328px, 계산기 본문은 320px 에서도(288px)", () => {
    const check = (name: string, html: string, room: number) => {
      const tables = tablesOf(html);
      for (const table of tables) expect(phoneTableMinWidth(table), `${name}: ${plain(table).slice(0, 40)}`).toBeLessThanOrEqual(room);
      return tables.length;
    };
    expect(check("한도표", LIMITS.content, 286) + check("간소화", SIMPLE.content, 286)).toBe(3);
    expect(check("한도표 아래", LIMITS_BELOW, 328) + check("환급 아래", refundBelow, 328) + check("부양가족 아래", dependentBelow, 328) + check("감면 아래", smbBelow, 328)).toBe(11); // 2027-01-02: 감면 글에 권역 표
    expect(["january-bonus", "dependent-check"].map((slug) => check(slug, calc[slug].html, 288))).toEqual([2, 1]);
    expect(check("감면", calc["smb-income-tax-break"].html, 290)).toBe(1); // 어림은 289px — 320px 화면에서 넘치지 않는 것을 실측했다
  });
});

describe("넓은 화면의 표(640px 부터) — 낱말이 '초/과'처럼 갈라지지 않는다", () => {
  it("가이드 본문의 새 표 둘과 환급·부양가족 글의 표에 sm:break-keep — 640px 아래는 휴대폰 규칙(phoneTables)이 맡는다", () => {
    // 모든 폭에서 광고가 운영본보다 내려가지 않는 것을 잰 뒤 달았다(2026-12-26). sm: 을 빼면 320~359px 에서 표가 옆으로 넘친다
    const open = (table: string) => /^<table[^>]*>/.exec(table)![0];
    const tables = [tablesOf(LIMITS.content)[0], tablesOf(SIMPLE.content)[1], ...tablesOf(refundBelow), ...tablesOf(dependentBelow)];
    expect(tables).toHaveLength(8);
    for (const table of tables) expect(open(table), plain(table).slice(0, 30)).toMatch(/[" ]sm:break-keep[" ]/);
    for (const table of [...tablesOf(LIMITS.content), ...tablesOf(SIMPLE.content)]) expect(open(table)).not.toMatch(/[" ]break-keep[" ]/);
  });
});

describe("두 번째 확인의 정정(2026-12-26) — 국세청 문답과 공포된 법에 맞춤", () => {
  it("올릴 수 없는 가족 — 100만원 옆에 월급만 받은 가족의 총급여 500만원을 함께 적는다", () => {
    expect(LIMITS.content).toContain("소득금액 100만원(월급뿐이면 총급여 500만원)을 넘거나");
    expect(plain(LIMITS.content)).not.toContain("소득이 100만원을 넘거나");
  });

  it("자녀세액공제 — 나이가 넘은 장애인 자녀도 되므로 '자녀만'이라고 하지 않고, 2017년생이 빠지는 까닭을 적는다", () => {
    // 국세청 2026년 귀속 세법 문답 자녀세액공제 2번(장애인은 나이와 관계없음), 2026-12-16 안내 참고2(2017년생)
    expect(LIMITS.content).toContain("2006~2016년에 태어난 자녀를 셉니다");
    expect(LIMITS_BELOW).toContain("2017년생은 아동수당을 계속 받아 빠집니다. 장애인 자녀는 20세가 넘어도 소득 기준이 맞으면 셉니다.");
  });

  it("혼인 공제는 신고한 해의 정산에서 받는다(조세특례제한법 제92조 제1항)", () => {
    expect(row(tableAfter(LIMITS_BELOW, "표에 없는 항목의 한도"), "혼인")[2]).toBe("세액공제, 평생 한 번. 2024~2026년 혼인신고가 대상이고, 신고한 해의 정산에서 공제합니다");
  });

  it("중소기업 감면 — 2026년에 5년이 끝난 보기의 사람도 2~4권역이면 2027년 소득부터 다시 감면된다(부칙 제12조 제2항)", () => {
    const answer = plain(calc["smb-income-tax-break"].html);
    expect(answer).toContain("5년째인 2026년 4월까지입니다");
    expect(answer).toContain("보기처럼 2026년에 5년이 끝났어도 2~4권역이면 2027년 소득부터 늘어난 기간까지 다시 감면됩니다(법률 제22152호 부칙 제12조).");
  });

  it("간소화에 새로 나오는 자료는 사람들이 아는 이름을 먼저 적는다", () => {
    expect(SIMPLE_BELOW).toContain("국민성장펀드(국민참여형 국민성장집합투자증권저축) 납입액");
  });
});

describe("이웃 문장 셋 — 국세청 안내에 맞춘 정정", () => {
  it("만 20세 넘은 자녀의 의료비·교육비에는 소득 제한이 없고 신용카드에는 있다", () => {
    const answer = calc["dependent-check"].html;
    expect(answer).toContain("다만 나이가 넘은 자녀에게 2026년에 쓴 의료비와 교육비는 자녀 소득과 상관없이 공제되고, 신용카드는 자녀 소득금액이 100만원 이하일 때만 공제됩니다(국세청 2026-12-16 안내).");
    expect(answer).not.toContain("소득금액 100만원 이하라면 그 자녀를 위해 지출한 교육비·의료비");
  });

  it("소득 기준을 넘은 가족도 의료비·교육비·보험료 자료는 나온다 — 허브 답과 부양가족 글이 같은 말을 한다", () => {
    const hub = YEAR_END_HUB_DATED_FAQS.find((f) => f.question === "부양가족 자료도 회사에 같이 제공되나요?")!.answer;
    expect(hub).toContain("의료비·교육비·보험료 자료만 나오고, 카드와 기부금 자료는 빠집니다");
    expect(dependentBelow).toContain("카드나 기부금 자료는 보이지 않고, 의료비와 교육비, 보험료 자료는 그대로 나옵니다.");
  });

  it("허브 카드는 글의 새 이름을 쓴다", () => {
    const card = YEAR_END_STEPS.flatMap((s) => s.entries).find((e) => e.href === "/guides/hometax-year-end-preview-2026")!;
    expect([card.title, card.desc]).toEqual(["간소화 경우별 할 일", "이직·퇴사·부모님 자료 동의"]);
  });
});
