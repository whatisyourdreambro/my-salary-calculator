// 공공기관 회사 쪽(코레일·한전·수자원공사·건강보험공단·LH·한수원·국민연금공단·농어촌공사)의 문장별 사실 확인 — 2026-12-25.
// 급여 숫자는 알리오 공시를 옮긴 src/data/publicPay.ts 한 곳에서만 나온다. 값을 바꿀 때는 그 파일 머리말의 공시 주소를 다시 열어 본다.
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";

const { stub } = vi.hoisted(() => ({ stub: () => null }));
vi.mock("@/components/AdPlacement", () => ({
  HomeTopAd: stub, CalcResultAd: stub, GuideMidAd: stub, SidebarAd: stub, InArticleAd: stub, MultiplexAd: stub, Display2Ad: stub, ResultAd: stub, CompanyTopAd: stub,
}));
vi.mock("next/dynamic", () => ({ default: () => stub }));
vi.mock("next/navigation", () => ({
  usePathname: () => "/salary-db",
  useRouter: () => ({ push() {}, replace() {}, prefetch() {} }),
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock("@/components/AppLink", () => ({
  default: ({ children, ...props }: { children: ReactNode }) => createElement("a", props, children),
}));

import NewEmployeeSalaryPage from "@/app/new-employee-salary-2026/page";
import SalaryDBPage from "@/app/salary-db/page";
import CompanyDetailClient from "@/app/salary-db/[id]/CompanyDetailClient";
import { bodyNumbers } from "@/app/salary-db/[id]/companyBody";
import CompanyBelowAdsBlocks from "@/components/CompanyBelowAdsBlocks";
import CompanyNarrative from "@/components/CompanyNarrative";
import { COMPANY_BONUS_TITLE_IDS } from "@/config/companyBonusTitles";
import { getCompanyPayNotes } from "@/data/companyPay";
import { getOfficialEntryPay, officialEntryPayById } from "@/data/publicEntryPay";
import {
  bonusPercentOfBase, entryHasFullBonus, getPublicPay, PUBLIC_PAY_IDS, publicPayCards, publicPayEstimate, tenureYears, type PublicPay,
} from "@/data/publicPay";
import { buildCompanyFaq } from "@/lib/companyFaqItems";
import { companyPageTitleAndDescription } from "@/lib/companyPageMetadata";
import { formatManwonKorean, formatManwonShortRange } from "@/lib/manwonFormat";
import { publicBodyUse } from "@/lib/publicBodyUse";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { getWelfareByCompany } from "@/lib/salary-data/welfare";
import { getStaticSalaryAmounts } from "@/lib/salaryStaticParams";
import type { JobLevel } from "@/types/company";

const EIGHT = ["korail", "kepco", "k-water", "nhis", "lh", "khnp", "nps", "krc"];
const LEVELS: JobLevel[] = ["entry", "junior", "senior", "lead", "executive"];
const company = (id: string) => companyRepository.getById(id)!;
const pay = (id: string) => getPublicPay(id)!;
const text = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const manwon = (thousand: number) => formatManwonKorean(Math.round(thousand / 10));
const all = (id: string) => JSON.stringify([company(id).description, company(id).benefits, company(id).culture, company(id).workLife]);

describe("급여 공시 자료(publicPay)", () => {
  it("40곳이고 모두 회사 자료에 있으며, 다섯 해 결산이 최근부터 있다", () => {
    expect(PUBLIC_PAY_IDS).toHaveLength(40);
    for (const id of PUBLIC_PAY_IDS) {
      expect(company(id), id).toBeTruthy();
      expect(pay(id).years.map((y) => y[0]), id).toEqual([2025, 2024, 2023, 2022, 2021]);
      const [, entry, average, bonus] = pay(id).years[0];
      expect(entry, id).toBeLessThan(average);
      expect(bonus, id).toBeLessThan(average - pay(id).averageBase + 1);
      expect(pay(id).entryBase + pay(id).entryBonus, id).toBeLessThanOrEqual(entry);
      expect(pay(id).apbaId, id).toMatch(/^C\d{4}$/);
    }
  });

  it("직접 읽은 여덟 곳만 직급별 기본급이 있고, 하한보다 상한이 크며 신입 기본급이 가장 낮은 직급의 시작과 맞는다", () => {
    expect(PUBLIC_PAY_IDS.filter((id) => pay(id).scale).sort()).toEqual([...EIGHT].sort());
    for (const id of EIGHT) {
      const { grades } = pay(id).scale!;
      for (const g of grades) if (g.to !== null) expect(g.to, `${id} ${g.name}`).toBeGreaterThan(g.from);
      expect(grades.map((g) => g.from), id).toEqual([...grades.map((g) => g.from)].sort((a, b) => b - a));
    }
    // 규정의 신입 시작 금액 = 공시된 신입 기본급 (코레일 6급 1호봉, 건보 6급가 1호봉, 연금 6급 1호봉, 한수원 4직급 7호봉)
    for (const id of ["korail", "nhis", "nps", "khnp"])
      expect(pay(id).scale!.grades.at(-1)!.from, id).toBe(Math.round(pay(id).entryBase / 10));
    // LH: 5급 1등급 34,937 + 신입 가산 2,400 + 직무급 2,698천원
    expect(Math.abs(34_937 + 2_400 + 2_698 - pay("lh").entryBase)).toBeLessThanOrEqual(1);
  });

  it("추정 방법은 공시된 남녀 평균보수와 견줘 90% 넘는 값이 10% 안쪽이다", () => {
    const errors: number[] = [];
    let kdbWomen = 0;
    for (const id of PUBLIC_PAY_IDS) {
      const p: PublicPay = pay(id);
      const [, entry, average, bonus] = p.years[0];
      const second = Math.max(entry, entry - p.entryBonus + p.entryBase * (bonus / p.averageBase));
      const perYear = (average - second) / (p.tenureMonths / 12 - 1.5);
      for (const [actual, months] of [p.men, p.women]) errors.push(Math.abs((second + perYear * (months / 12 - 1.5)) / actual - 1));
      if (id === "kdb") kdbWomen = errors.pop()!; // 산업은행은 남녀 급여 차가 커서 여성 평균만 따로 본다
    }
    expect(errors).toHaveLength(79);
    expect(kdbWomen).toBeLessThan(0.19);
    expect(errors.filter((e) => e <= 0.1).length).toBeGreaterThanOrEqual(71);
    expect(Math.max(...errors)).toBeLessThan(0.15);
  });
});

describe("회사 자료는 공시 값과 같다", () => {
  it("직급별 연봉은 publicPayEstimate 그대로이고, 직급이 오를수록 많으며 신입 주소는 이미 있는 실수령액 쪽이다", () => {
    const amounts = new Set(getStaticSalaryAmounts());
    for (const id of PUBLIC_PAY_IDS) {
      const estimate = publicPayEstimate(pay(id));
      const salary = company(id).salary;
      const totals = LEVELS.map((level) => salary[level].base + (salary[level].incentive.avgAmount ?? 0));
      expect(totals, id).toEqual(LEVELS.map((level) => estimate[level].total * 10_000));
      for (const level of LEVELS) expect(salary[level].incentive.avgAmount, `${id} ${level}`).toBe(estimate[level].bonus * 10_000);
      expect(totals.slice(0, 4), id).toEqual([...totals.slice(0, 4)].sort((a, b) => a - b));
      expect(totals[0], id).toBeGreaterThanOrEqual(Math.floor(pay(id).years[0][1] / 500) * 500 * 1000);
      expect(amounts.has(totals[0]), id).toBe(true);
      expect(salary.entry.incentive.target, id).toBe(Math.round((pay(id).years[0][3] / pay(id).averageBase) * 100));
    }
  });

  it("공시 카드·신입 초임 표도 같은 값이고, 예전에 고친 두 실수령액 주소는 없어지지 않았다", () => {
    for (const id of PUBLIC_PAY_IDS) {
      const { disclosed } = company(id);
      if (disclosed) {
        expect(disclosed.avgSalaryManwon, id).toBe(Math.round(pay(id).years[0][2] / 10));
        if (disclosed.avgTenureYears) expect(Math.abs(disclosed.avgTenureYears - tenureYears(pay(id).tenureMonths)), id).toBeLessThan(0.11);
      }
      expect(getOfficialEntryPay({ id })!.totalWon, id).toBe(pay(id).years[0][1] * 1000);
    }
    expect(officialEntryPayById.get("incheon-airport")).toMatchObject({ totalWon: 48_880_000, baseWon: 43_595_000, budgetWon: 50_406_000 });
    for (const amount of [42_800_000, 48_800_000]) expect(getStaticSalaryAmounts()).toContain(amount);
  });

  it.each<[string, string[], string[]]>([
    ["korail", ["전 직원 연 80만원", "입사 뒤 10년은 같은 권역 근무", "시차출퇴근 5,029명"], ["120만원", "워라밸", "순환근무", "낮은 성과급 상한선"]],
    ["kepco", ["송배전과 전기 판매를 맡는 공기업", "선택근무 12,590명·재택 152명(2025년)", "대학생 자녀 무이자 대부"], ["국민 생활의 빛", "중·고·대학", "워라밸", "순환 보직"]],
    ["k-water", ["본인 검진비 연 26만원", "1인 평균 약 80만원", "고른 유역에서 10년 근무 원칙"], ["가족 의료비", "130만원", "워라밸", "경쟁력 약화"]],
    ["nhis", ["무이자 최대 8,000만원 대여", "기본 연 52만원", "육아휴직 2,083명"], ["전액 지원", "110만원", "워라밸", "탁월한", "정시 퇴근"]],
    ["lh", ["1년 이상 재직 연 최대 60만원", "재택 2,789명·선택근무 3,473명", "LH 주택·토지 취득 제한"], ["130만원", "국내 최대", "보수적인"]],
    ["khnp", ["31.6%", "무이자 대부, 상환액 60% 지원", "전력 공기업 7곳 중 평균 1위"], ["방사선 작업 수당", "의료비", "약 30%", "잦은 발령"]],
    ["nps", ["기본 연 60만원", "1인 평균 1억1,103만원", "재택 354명"], ["200만원", "워라밸", "휴가 사용률"]],
    ["krc", ["1인 약 65만원", "모집권역에서 5년 의무근무", "농촌개발 공공기관"], ["110만원", "공기업", "고용 안정성"]],
  ])("%s: 확인한 사실이 있고 근거 없던 문구는 없다", (id, now, before) => {
    for (const s of now) expect(all(id), s).toContain(s);
    for (const s of before) expect(all(id), s).not.toContain(s);
    expect(company(id).benefits.every((b) => b.value === undefined), id).toBe(true);
    expect(company(id).workLife.vacation.days, id).toBe(15);
  });

  it("재택을 많이 쓰는 LH만 '혼합형'이고 나머지 일곱 곳은 '출근'이다", () => {
    expect(EIGHT.filter((id) => company(id).workLife.remoteWork.policy === "hybrid")).toEqual(["lh"]);
    expect(pay("lh").flex[2] / 8_900).toBeGreaterThan(0.3);
  });
});

describe("화면", () => {
  it("제목·맨 위 네 칸·질문 답이 같은 공시 초임을 쓰고, 순위에 쓰는 2년차 추정이 무엇인지 답에 적는다", () => {
    for (const id of PUBLIC_PAY_IDS) {
      const p = pay(id);
      const [, entry, average, bonus] = p.years[0];
      const c = company(id);
      const { title, description } = companyPageTitleAndDescription(c);
      const senior = formatManwonKorean(publicPayEstimate(p).senior.total);
      // 성과급을 많이 찾는 두 곳(코레일·LH)은 '연봉·성과급 2026' — 길이 규칙은 y27CompanyBonusTitles.test.ts
      const bonus2026 = COMPANY_BONUS_TITLE_IDS.has(id);
      expect(title.replace("만원 연봉표", "만원 직급별 연봉표"), id).toBe(`${c.name.ko} ${bonus2026 ? "연봉·성과급" : "연봉"} 2026 — 신입 ${manwon(entry)}~시니어 ${senior} 직급별 연봉표 | 머니샐러리`);
      expect(description, id).toContain(`신입 초임 ${manwon(entry)}(알리오 공시), 자체 추정치 주니어 `);
      expect(description.length, id).toBeLessThanOrEqual(150);
      const cards = publicPayCards(p);
      // '1억 1,444만원'은 768~816px 에서 두 줄이 되어 광고를 민다 — 그런 평균은 '1.14억원'
      const averageCard = average >= 110_000 ? `${(average / 100_000).toFixed(2)}억원` : manwon(average);
      expect(cards.map((card) => card.value), id).toEqual([manwon(entry), averageCard, `${tenureYears(p.tenureMonths)}년`, manwon(bonus)]);
      expect(Math.max(...cards.map((card) => card.value.length)), id).toBeLessThanOrEqual("1억 847만원".length);
      const client = text(renderToStaticMarkup(createElement(CompanyDetailClient, { company: c, numbers: bodyNumbers(c), publicCards: cards })));
      expect(client, id).toContain(`신입 초임 공시 ${cards[0].value} 2025년`);
      expect(client, id).not.toMatch(/문화 참고 지표|인센티브 범위|신입 총보상 추정/);
      const answer = buildCompanyFaq(c).find((item) => item.question.includes("신입 초봉"))!.answer;
      expect(answer, id).toContain(`초임은 2025년 결산 공시 기준 ${manwon(entry)}입니다`);
      expect(answer, id).toContain(`2년차는 약 ${formatManwonKorean(publicPayEstimate(p).entry.total)}으로 추정합니다`);
      expect(answer, id).toContain(entryHasFullBonus(p) ? "초임에 이미 직원 평균보다 많은 성과급" : `기본급의 ${bonusPercentOfBase(p)}%`);
    }
    expect(PUBLIC_PAY_IDS.filter((id) => entryHasFullBonus(pay(id)))).toEqual(["koica"]);
  });

  it("본문은 인센티브·연차 사용률 추정 대신 공시된 1인 평균 성과상여금과 육아휴직 인원을 적는다", () => {
    for (const id of PUBLIC_PAY_IDS) {
      const body = text(renderToStaticMarkup(createElement(CompanyNarrative, { company: company(id) })));
      expect(body, id).toContain(`성과상여금은 2025년 1인 평균 ${manwon(pay(id).years[0][3])}입니다.`);
      expect(body, id).toContain(`2025년 육아휴직은 ${publicBodyUse(id, pay(id)).leavePeople.toLocaleString("ko-KR")}명이 썼습니다.`);
      expect(body, id).not.toMatch(/인센티브는 신입 평균|실사용률은/);
    }
  });

  it("회사 목록 카드와 비교 쪽도 제목과 같은 공시 초임을 적는다", () => {
    const hub = text(renderToStaticMarkup(createElement(SalaryDBPage)));
    for (const id of PUBLIC_PAY_IDS) {
      const senior = publicPayEstimate(pay(id)).senior.total;
      const entry = Math.round(pay(id).years[0][1] / 10);
      expect(hub, id).toContain(`초임 → 시니어 ${formatManwonShortRange(entry, senior)} 성과급 평균 ${manwon(pay(id).years[0][3])}`);
    }
    expect(hub.match(/초임 → 시니어/g)).toHaveLength(PUBLIC_PAY_IDS.length);
    // 신입 초봉 쪽의 공공기관 표: 공시 초임이 높은 순서
    const newHire = text(renderToStaticMarkup(createElement(NewEmployeeSalaryPage)));
    const list = newHire.slice(newHire.indexOf("공공기관 41곳 초임 TOP 10"));
    const top = [...officialEntryPayById].sort((a, b) => b[1].totalWon - a[1].totalWon).slice(0, 10);
    let at = 0;
    for (const [id, entry] of top) {
      const next = list.indexOf(formatManwonKorean(Math.round(entry.totalWon / 10_000)), at);
      expect(next, id).toBeGreaterThan(at);
      at = next;
    }
    expect(newHire).toContain("2025년 초임이 3,262~5,820만원입니다(머니샐러리에 실린 41곳)");
    const page = readFileSync("src/app/salary-db/compare/[slug]/page.tsx", "utf8");
    expect(page).toContain("알리오에 공시된 첫해 초임은");
    expect(page).toContain('officialBonus(a) || officialBonus(b) ? "성과급 수준" : "인센티브 타깃·최대"');
  });

  it("육아휴직·유연근무 인원은 한 쪽에서 한 값이다 — 사업보고서 표가 있는 열두 곳은 그 표의 값, 나머지는 알리오 값", () => {
    const withDart = PUBLIC_PAY_IDS.filter((id) => getWelfareByCompany(id));
    expect(withDart).toHaveLength(12);
    for (const id of PUBLIC_PAY_IDS) {
      const use = publicBodyUse(id, pay(id));
      const answer = buildCompanyFaq(company(id)).find((item) => item.question.includes("워라밸"))!.answer;
      expect(answer, id).toContain(use.answer);
      const dart = getWelfareByCompany(id);
      const shown = dart ? [dart.select, dart.stagger, dart.remote] : [pay(id).flex[1], pay(id).flex[0], pay(id).flex[2]];
      expect(use.leavePeople, id).toBe(dart ? dart.rows.find((row) => row.label === "육아휴직 사용자")!.values[0] : pay(id).leave[0] + pay(id).leave[1]);
      expect(use.answer.startsWith(dart ? "사업보고서에 적은" : "알리오에 공시한"), id).toBe(true);
      // 회사 자료의 근무 형태 문구에 적힌 인원도 같은 자료의 값이다
      const { description = "", policy } = company(id).workLife.remoteWork;
      for (const [label, n] of [["선택근무", shown[0]], ["시차출퇴근", shown[1]], ["재택", shown[2]]] as const) {
        const written = description.match(new RegExp(`${label} ([\\d,]+)명`))?.[1];
        if (written) expect(Number(written.replace(/,/g, "")), `${id} ${label}`).toBe(n);
      }
      expect(description, id).not.toMatch(/일부 재택/);
      expect(company(id).workLife.remoteWork.daysPerWeek, id).toBeUndefined();
      expect(["office", "hybrid"], id).toContain(policy);
    }
    expect(JSON.stringify(company("kepco"))).not.toContain("10,569");
  });

  it("국책은행 수출입은행과 한국투자공사는 '경영평가 성과급 미포함'이라고 쓰지 않는다", () => {
    for (const id of ["exim-bank", "kic"]) {
      expect(getOfficialEntryPay({ id })!.bonusCoversAppraisal, id).toBe(true);
      expect(buildCompanyFaq(company(id)).find((item) => item.question.includes("신입 초봉"))!.answer, id).not.toContain("경영평가 성과급 미포함");
    }
  });

  it("마지막 광고 아래: 초임·평균보수 다섯 해와 추정 방법, 여덟 곳은 직급별 기본급과 인원까지 — 다른 회사와 비교 쪽에는 없다", () => {
    const below = (path: string) => text(renderToStaticMarkup(createElement(CompanyBelowAdsBlocks, { path })));
    for (const id of PUBLIC_PAY_IDS) {
      const html = below(`/salary-db/${id}`);
      for (const [year, entry, average] of pay(id).years) expect(html, `${id} ${year}`).toContain(`${year}년 ${manwon(entry)} ${manwon(average)}`);
      expect(html, id).toContain("위 연봉표는 이렇게 추정했습니다");
      expect(html.includes("직급별 기본급"), id).toBe(EIGHT.includes(id));
      expect(html, id).not.toMatch(/올해|내년|작년|이번 달/);
    }
    expect(below("/salary-db/korail")).toContain("6급 2,775~4,531만원 6,332명");
    expect(below("/salary-db/samsung-electronics")).not.toContain("이렇게 추정했습니다");
    expect(below("/salary-db/compare/kepco-vs-kdhc")).not.toContain("이렇게 추정했습니다");
    // 이 블록은 PageFooterAds 뒤 @below 에서만 그린다
    expect(readFileSync("src/app/salary-db/[id]/page.tsx", "utf8")).not.toMatch(/import CompanyPublicPay|<CompanyPublicPay/);
  });

  it("공시 카드가 있는 공공기관은 모두 알리오 정규직 평균이고, 기준이 다른 DART 배지·이력을 잇지 않는다", () => {
    const withCard = PUBLIC_PAY_IDS.filter((id) => company(id).disclosed);
    expect(withCard.length).toBeGreaterThanOrEqual(18);
    for (const id of withCard) expect(company(id).disclosed!.basis, id).toBeUndefined();
    expect(readFileSync("src/app/salary-db/[id]/page.tsx", "utf8")).toMatch(/if \(publicPay\) return null;/);
  });

  it("비교 쪽은 공공기관의 성과급을 목표·상한 %가 아니라 공시 금액으로 적는다", () => {
    const page = readFileSync("src/app/salary-db/compare/[slug]/page.tsx", "utf8");
    expect(page).toContain("if (own) return `1인 평균 ${own}`;");
    expect(page).toContain("officialBonus(a) || officialBonus(b) ? officialBonusText(a, b) : (");
  });

  it("확인한 사실(companyPay)에 적은 금액도 같은 공시 값이다", () => {
    const facts = (id: string) => JSON.stringify(getCompanyPayNotes(id));
    expect(facts("korail")).toContain(`2025년 결산 ${manwon(pay("korail").years[0][1])}`);
    expect(facts("kepco")).toContain(`2024년 ${manwon(pay("kepco").years[1][1])}, 2025년 ${manwon(pay("kepco").years[0][1])}`);
    expect(facts("k-water")).toContain(`남성 ${manwon(pay("k-water").men[0])}(${tenureYears(pay("k-water").men[1])}년)`);
    expect(facts("nhis")).toContain(manwon(pay("nhis").years[0][2]));
    expect(facts("khnp")).toContain(`2025년 ${manwon(pay("khnp").years[0][3])}`);
    expect(facts("krc")).toContain(`성과상여금 ${manwon(pay("krc").years[0][3])}`);
  });
});

describe("직급별 세부 연봉표(LH·한국수자원공사·국민연금공단)", () => {
  it("규정에 적힌 금액을 짧은 문장으로 적고, 확인되지 않은 직위 이름과 내부 작업 말을 쓰지 않는다", () => {
    for (const id of ["lh", "k-water", "nps"]) {
      const table = JSON.stringify(company(id).careerLevels);
      expect(table, id).not.toMatch(/대리|과장|차장|교차검증|미수록|추정 금지|원문 확인|소급 시행/);
      // 표의 첫 줄은 공시 초임, 직급 금액은 쪽 맨 아래 표(publicPay)와 같은 규정의 값
      const steps = company(id).careerLevels!.flatMap((g) => g.steps);
      expect(steps[0].totalManwon, id).toBe(Math.round(pay(id).years[0][1] / 10));
      expect(steps.every((s) => (s.description?.length ?? 0) <= 110), id).toBe(true);
    }
    const grade = (id: string, name: string) => pay(id).scale!.grades.find((g) => g.name === name)!;
    const step = (id: string, label: string) => company(id).careerLevels!.flatMap((g) => g.steps).find((s) => s.label === label)!;
    for (const name of ["5급", "4급", "3급", "2급", "1급"]) expect(step("lh", name).baseManwon, name).toBe(grade("lh", name).from);
    for (const name of ["2급", "1급"]) expect(step("nps", name).baseManwon, name).toBe(grade("nps", name).to);
  });
});

describe("한국전력 성과급 계산기", () => {
  it("2022년도 경영평가는 D 로 발표됐다가 2024년 1월 C 로 올라 성과급이 지급됐다고 적는다", () => {
    const page = readFileSync("src/app/calc/kepco-bonus/page.tsx", "utf8");
    const client = readFileSync("src/app/calc/kepco-bonus/Client.tsx", "utf8");
    for (const src of [page, client, readFileSync("src/data/bonusData.ts", "utf8")]) {
      expect(src).not.toMatch(/2022년도[^\n]{0,60}(?:미지급|받지 못했습니다)/);
      expect(src).toMatch(/이데일리 2024-01-22/);
    }
    // '(D에서 상향)'으로 적으면 373~377px 에서 한 줄 늘어 광고가 23px 내려간다(실측)
    expect(page).toContain("<strong>C등급</strong>(상향) → 약 60%");
  });
});
