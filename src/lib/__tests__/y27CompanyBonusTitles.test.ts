// 회사 쪽 제목의 '연봉·성과급'(src/config/companyBonusTitles.ts, 2026-12-27) — 쪽에 성과급 사실이 있는 회사만, 금액과 h1 은 그대로
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));
vi.mock("@/components/ShareButtons", () => ({ default: () => null }));
vi.mock("@/components/FavoritesButton", () => ({ default: () => null }));
import { bodyNumbers } from "@/app/salary-db/[id]/companyBody";
import CompanyDetailClient from "@/app/salary-db/[id]/CompanyDetailClient";
import { COMPANY_AVERAGE_CORRECTED_IDS } from "@/config/companyAverageCorrected";
import { COMPANY_BONUS_TITLE_CANDIDATES, COMPANY_BONUS_TITLE_IDS, COMPANY_BONUS_TITLE_MAX_CHARS, COMPANY_BONUS_TITLES_APPROVED } from "@/config/companyBonusTitles";
import { COMPANY_BONUS_TITLE_DATE, COMPANY_PAY_FACTS_DATE, TAX_TABLE_EFFECTIVE_DATE } from "@/config/siteDates";
import { COMPANY_BONUS_LINES } from "@/data/companyBonusLines";
import { companyPayBelowNotes } from "@/data/companyPay/below";
import { getPublicPay, publicPayCards } from "@/data/publicPay";
import { companyBonusCard } from "@/lib/companyBonusCard";
import { companyMetadataInput, companyPageTitleAndDescription } from "@/lib/companyPageMetadata";
import { companyPageModified } from "@/lib/pageModified";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { formatSalaryKorean } from "@/lib/seo";

// 2027-01-01 운영자가 허락해 문(COMPANY_BONUS_TITLES_APPROVED)이 열렸다 — 흉내 내지 않고 실제 설정을 본다. 되돌린 상태는 y27CompanyBonusTitlesClosed.test.ts
const companies = companyRepository.getAll();
const BONUS = /성과급|성과금|성과배분금|격려금|OPI|TAI|\(PI\)/;

describe("제목에 성과급이 들어가는 회사", () => {
  it("23곳이고, 쪽에 성과급의 비율이나 금액을 연도와 함께 적은 회사뿐이다", () => {
    expect(COMPANY_BONUS_TITLES_APPROVED).toBe(true); // 운영자 허락 2027-01-01
    expect([...COMPANY_BONUS_TITLE_IDS].sort()).toEqual([...COMPANY_BONUS_TITLE_CANDIDATES].sort());
    expect(COMPANY_BONUS_TITLE_IDS.size).toBe(23);
    for (const id of COMPANY_BONUS_TITLE_IDS) {
      expect(companyRepository.getById(id), id).toBeDefined();
      const line = COMPANY_BONUS_LINES[id];
      const notes = companyPayBelowNotes.get(id);
      expect(Boolean(line || notes?.meta), id).toBe(true);
      // 성과급 한 줄이 있는 회사도 화면의 글(제목·설명·답) 안에 비율이나 금액과 연도가 함께 있어야 한다(2027-01-01)
      const blocks = line ? [`${line.title} ${line.text} ${line.answer}`] : notes!.points.map(({ title, text }) => `${title} ${text}`);
      const point = blocks.find((text) => BONUS.test(text) && /20\d\d년/.test(text) && /[\d.]+%|\d[\d,]*(?:만원|억원)/.test(text));
      expect(point, id).toBeDefined();
    }
    // 직원 지급률이 공개된 적 없는 곳과 성과급 사실이 없는 곳은 넣지 않는다
    for (const id of ["coupang", "toss", "hyundai-autoever"]) expect(COMPANY_BONUS_TITLE_IDS.has(id), id).toBe(false);
  });

  it("'{회사} 연봉·성과급 2026 — 신입 …~시니어 …' 꼴이고 사이트 이름까지 60자를 넘지 않는다", () => {
    for (const company of companies) {
      const { title } = companyPageTitleAndDescription(company);
      if (!COMPANY_BONUS_TITLE_IDS.has(company.id)) {
        expect(title, company.id).not.toContain("성과급");
        continue;
      }
      const input = companyMetadataInput(company);
      const head = `${company.name.ko} 연봉·성과급 2026 — 신입 ${formatSalaryKorean(input.averageSalary!)}~시니어 ${formatSalaryKorean(input.seniorSalary!)}`;
      expect([`${head} 직급별 연봉표 | 머니샐러리`, `${head} 연봉표 | 머니샐러리`], company.id).toContain(title);
      expect(title.length, title).toBeLessThanOrEqual(COMPANY_BONUS_TITLE_MAX_CHARS);
      // 줄이는 것은 넘칠 때뿐이다
      if (!title.includes("직급별")) expect(title.length + 4, title).toBeGreaterThan(COMPANY_BONUS_TITLE_MAX_CHARS);
    }
  });

  it("연도는 다른 회사 제목과 같고, 같은 제목을 두 쪽이 쓰지 않는다", () => {
    const titles = companies.map((company) => companyPageTitleAndDescription(company).title);
    expect(new Set(titles).size).toBe(companies.length);
    const years = new Set(titles.map((title) => /연봉(?:·성과급)? (20\d\d)/.exec(title)![1]));
    expect([...years]).toHaveLength(1);
  });

  it("검색 설명은 그 성과급 사실로 끝나고(공시 평균이 있으면 그 앞) 150자를 넘지 않는다", () => {
    for (const id of COMPANY_BONUS_TITLE_IDS) {
      const fact = COMPANY_BONUS_LINES[id]?.meta ?? companyPayBelowNotes.get(id)!.meta!;
      const { description } = companyPageTitleAndDescription(companyRepository.getById(id)!);
      expect(description, id).toContain(fact);
      expect(description.length, id).toBeLessThanOrEqual(150);
      expect(fact, id).toMatch(/\d/);
      expect(fact, id).not.toMatch(/올해|내년|작년|지난해|추정/);
    }
    // 설명 문장만 있고 제목이 그대로인 회사는 없다
    for (const [id, notes] of companyPayBelowNotes) if (notes.meta) expect(COMPANY_BONUS_TITLE_IDS.has(id), id).toBe(true);
  });

  it("h1 은 종전 그대로 '{회사} 연봉 2026'이다", () => {
    expect(readFileSync("src/app/salary-db/[id]/CompanyDetailClient.tsx", "utf8")).not.toMatch(/companyBonusTitles|연봉·성과급/);
  });
});

describe("첫 화면 넷째 칸 — 제목이 약속한 성과급을 광고보다 먼저 보여 준다 (2027-01-01)", () => {
  const factsOf = (id: string) => {
    const line = COMPANY_BONUS_LINES[id];
    const notes = companyPayBelowNotes.get(id);
    return [line?.meta, line?.text, line?.answer, notes?.meta, ...(notes?.points ?? []).flatMap(({ title, text }) => [title, text])].filter(Boolean).join(" ");
  };
  const withCard = [...COMPANY_BONUS_TITLE_IDS].filter((id) => companyBonusCard(id));
  const fourth = (id: string) => {
    const company = companyRepository.getById(id)!;
    const pay = getPublicPay(id);
    const html = renderToStaticMarkup(createElement(CompanyDetailClient, { company, numbers: bodyNumbers(company), publicCards: pay ? publicPayCards(pay) : undefined }));
    return html.slice(0, html.indexOf("커리어 연봉 로드맵")).replace(/<[^>]+>/g, "|").replace(/\|+/g, "|");
  };

  it("공공기관 두 곳은 공시된 '성과급 평균' 칸이 이미 있고, 나머지 21곳은 '최근 성과급' 칸이다", () => {
    expect([...COMPANY_BONUS_TITLE_IDS].filter((id) => !companyBonusCard(id)).sort()).toEqual(["korail", "lh"]);
    for (const id of ["korail", "lh"]) expect(fourth(id), id).toMatch(/\|성과급 평균\|[\d,]+만원\|20\d\d년 1인당\|/);
    for (const id of withCard) {
      const { value, sub } = companyBonusCard(id)!;
      expect(fourth(id), id).toContain(`|최근 성과급|${value}|${sub}|`);
      expect(fourth(id), id).not.toContain("인센티브 범위");
    }
  });

  it("값과 때는 그 회사의 급여 사실에 적힌 것이다", () => {
    for (const id of withCard) {
      const { value, sub } = companyBonusCard(id)!;
      const facts = factsOf(id);
      for (const number of value.match(/[\d.,]+/g)!) expect(facts, `${id} ${value}`).toMatch(new RegExp(`(?<![\\d.,])${number.replace(/[.,]/g, "\\$&")}(?![\\d,]*\\d)`));
      const when = /(20\d\d)년(?: (\d+)월)?/.exec(sub);
      if (when) expect(facts, `${id} ${sub}`).toContain(`${when[1]}년`);
      if (when?.[2]) expect(facts, `${id} ${sub}`).toMatch(new RegExp(`(?<!\\d)${when[2]}월`));
      expect(`${value} ${sub}`, id).not.toMatch(/올해|작년|지난해/);
    }
  });

  it("두 줄이 되지 않는 길이다 — 칸 바로 아래가 첫 광고다(폭은 브라우저로 잰다: docs/ad-experiments.md 2027-01-01 절)", () => {
    for (const id of withCard) {
      const { value, sub } = companyBonusCard(id)!;
      // 320px 에서 칸의 안쪽은 104px, 768px 에서 126px 이다. 한글 한 자를 1, 숫자와 기호를 0.6 으로 본 너비
      const width = (text: string) => [...text].reduce((sum, ch) => sum + (/[가-힣]/.test(ch) ? 1 : 0.6), 0);
      expect(width(value), value).toBeLessThanOrEqual(5.5);
      expect(width(sub), sub).toBeLessThanOrEqual(10.5);
    }
  });

  it("제목이 그대로인 회사의 칸은 종전 '인센티브 범위' 그대로다", () => {
    for (const { id } of companies.filter(({ id }) => !COMPANY_BONUS_TITLE_IDS.has(id))) expect(companyBonusCard(id), id).toBeUndefined();
    expect(fourth("hyundai")).toContain("|인센티브 범위|");
  });
});

describe("바뀐 회사 쪽의 수정일", () => {
  it("제목에 성과급이 들어간 23곳만 제목을 바꾼 날로 오르고, 새해 판의 회사 날짜보다 늦다(게시 뒤 그 쪽만 새로 알린다)", () => {
    const moved = companies.filter((company) => companyPageModified(company).getTime() === COMPANY_BONUS_TITLE_DATE.getTime()).map(({ id }) => id);
    expect(moved.sort()).toEqual([...COMPANY_BONUS_TITLE_IDS].sort());
    expect(COMPANY_BONUS_TITLE_DATE.getTime()).toBeGreaterThan(new Date(TAX_TABLE_EFFECTIVE_DATE).getTime());
  });

  // 새해 판에서는 모든 회사 쪽의 세후 금액이 2027년 요율로 바뀌어 전부 그날(TAX_TABLE_EFFECTIVE_DATE)로 오른다
  it.skipIf(new Date(TAX_TABLE_EFFECTIVE_DATE).getTime() > COMPANY_PAY_FACTS_DATE.getTime())("광고 아래 급여 사실이 생겼거나 공시 평균이 바뀐 곳만 그날로 오른다(제목이 바뀐 곳은 위의 날)", () => {
    const moved = companies.filter((company) => companyPageModified(company).getTime() === COMPANY_PAY_FACTS_DATE.getTime()).map(({ id }) => id);
    expect(moved.sort()).toEqual([...new Set([...companyPayBelowNotes.keys(), ...COMPANY_AVERAGE_CORRECTED_IDS])].filter((id) => !COMPANY_BONUS_TITLE_IDS.has(id)).sort());
    expect(moved.length).toBeGreaterThan(130);
    expect(moved.length).toBeLessThan(180); // 회사 430곳 가운데 실제로 바뀐 곳만
    expect(COMPANY_PAY_FACTS_DATE.toISOString()).toBe("2026-12-26T15:00:00.000Z"); // 한국 시각 2026-12-27 0시
  });
});
