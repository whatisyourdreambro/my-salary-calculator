// 회사 쪽의 직급 계단(SalaryLadder, 2026-12-27) — 종전 recharts 로드맵 차트의 지연 게이트 시험(PERF-03, 2026-09-25)을 대신한다.
//  - 계단은 첫 광고(CalcResultAd) 아래, 종전과 같은 h-[300px] 상자 안에만 있다(아래 광고가 움직이지 않는다).
//  - 금액은 종전 그래프와 같은 식(기본급 + 성과급 평균), 세후 월급은 아래 연봉표의 월 실수령과 같은 엔진·같은 조건이다.
//  - 금액이 서버 HTML 에 있다(스크립트가 없어도 읽힌다). recharts·framer 는 회사 쪽에 돌아오지 않는다.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/components/AppLink", () => ({
  default: ({ children, ...props }: { children: ReactNode }) => createElement("a", props, children),
}));
import CompanyDetailClient from "@/app/salary-db/[id]/CompanyDetailClient";
import { bodyCompany, bodyNumbers, ladderSteps } from "@/app/salary-db/[id]/companyBody";
import SalaryLadder, { ladderHeights, ladderLabel, ladderPlace, readManwon } from "@/app/salary-db/[id]/SalaryLadder";
import { companySalaryTableRow, officialEntryPayById } from "@/data/publicEntryPay";
import { getPublicPay, publicEntryWon } from "@/data/publicPay";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { getStaticSalaryAmounts } from "@/lib/salaryStaticParams";
import { calculateSalary2026 } from "@/lib/TaxLogic";

const read = (file: string) => readFileSync(path.resolve(process.cwd(), file), "utf8").replace(/\r\n/g, "\n");
const page = read("src/app/salary-db/[id]/CompanyDetailClient.tsx");
const ladder = read("src/app/salary-db/[id]/SalaryLadder.tsx");
const companies = companyRepository.getAll();
const LEVELS = ["entry", "junior", "senior", "lead", "executive"] as const;
/** 쪽이 넘기는 공시 초임 — src/app/salary-db/[id]/page.tsx 와 같은 식 */
const publicEntry = (id: string) => {
  const pay = getPublicPay(id);
  const won = publicEntryWon(id);
  return pay && won ? { base: won - pay.entryBonus * 1000, total: won } : undefined;
};
const stepsOf = (id: string) => ladderSteps(companyRepository.getById(id)!, publicEntry(id));

describe("직급 계단이 놓인 자리", () => {
  it("첫 광고 아래, 종전 차트와 같은 300px 상자 안이다", () => {
    const ad = page.indexOf("<CalcResultAd />");
    const at = page.indexOf("<SalaryLadder steps=");
    expect(ad).toBeGreaterThan(0);
    expect(at).toBeGreaterThan(ad);
    expect(page.match(/<CalcResultAd \/>/g)).toHaveLength(1);
    expect(page).toMatch(/<div className="h-\[300px\] w-full">\s*<SalaryLadder steps=\{numbers\.ladder\} \/>\s*<\/div>/);
  });

  it("회사 쪽은 무거운 차트와 세액표를 방문자에게 보내지 않는다", () => {
    expect(existsSync("src/app/salary-db/[id]/SalaryRoadmapChart.tsx")).toBe(false);
    for (const source of [page, ladder]) expect(source).not.toMatch(/from "(?:recharts|framer-motion|next\/dynamic)"/);
    // 셈은 서버(companyBody.ts)가 끝낸다 — 클라이언트 조각은 그 파일에서 타입만 가져간다
    for (const source of [page, ladder]) {
      expect(source.startsWith('"use client"')).toBe(true);
      expect(source).not.toMatch(/from "@\/(?:lib\/(?:TaxLogic|salaryRedirect|companyDisplayTier)|data\/)/);
      expect(source).not.toMatch(/^import (?!type )[^;]*from "\.\/companyBody"/m);
    }
  });

  it("본문에 넘기는 자료에는 직급별 급여·공시·연혁이 없고, 화면의 글은 회사 자료 전체를 넘길 때와 같다", () => {
    for (const id of ["samsung-electronics", "hanwha-ocean", "kepco", "coupang", "toss"]) {
      const company = companyRepository.getById(id)!;
      const numbers = bodyNumbers(company, publicEntry(id));
      const slim = bodyCompany(company);
      expect(Object.keys(slim.salary), id).toEqual(["entry"]);
      expect(JSON.stringify(slim).length, id).toBeLessThan(JSON.stringify(company).length * 0.6);
      const draw = (body: Parameters<typeof CompanyDetailClient>[0]["company"]) => renderToStaticMarkup(createElement(CompanyDetailClient, { company: body, numbers }));
      expect(draw(slim), id).toBe(draw(company));
    }
  });
});

describe("계단의 금액", () => {
  it("모든 회사: 다섯 단, 총액은 아래 연봉표와 같고 세후 월급도 같은 엔진의 값이다", () => {
    expect(companies.length).toBeGreaterThanOrEqual(400);
    for (const c of companies) {
      const steps = stepsOf(c.id);
      expect(steps.map((s) => s.name), c.id).toEqual(["신입", "주니어", "시니어", "리드", "임원"]);
      steps.forEach((step, i) => {
        // 산업은행·기업은행은 표의 신입 줄만 공시 초임이고, 요약 카드와 계단은 자체 추정이다(종전 그래프 그대로)
        const estimateOnly = i === 0 && officialEntryPayById.has(c.id) && !publicEntry(c.id);
        const total = estimateOnly ? c.salary.entry.base + (c.salary.entry.incentive.avgAmount || 0) : companySalaryTableRow(c, LEVELS[i]).total;
        expect(step.base + step.bonus, `${c.id} ${step.name}`).toBe(Math.round(total / 10_000));
        expect(step.net, `${c.id} ${step.name}`).toBe(Math.round(calculateSalary2026(total, 200_000, 1, 0).netPay / 10_000));
        expect(step.bonus, `${c.id} ${step.name}`).toBeGreaterThanOrEqual(0);
      });
    }
  });

  it("공시 초임을 쓰는 기관은 네 칸도 공시값인 기관과 같다 — 계단 아래의 '공시' 문장이 그 조건으로 갈린다", () => {
    const filed = companies.filter((c) => publicEntry(c.id)).map((c) => c.id);
    expect(filed.length).toBeGreaterThan(10);
    expect(companies.filter((c) => getPublicPay(c.id)).map((c) => c.id)).toEqual(filed);
    expect(page).toContain('{publicCards ? "* 신입·임원은 공시, 나머지는 추정치입니다."');
  });

  it("자세히 링크는 실제로 있는 /salary 쪽으로만 간다", () => {
    const amounts = new Set(getStaticSalaryAmounts());
    let linked = 0;
    for (const c of companies) for (const step of stepsOf(c.id)) {
      if (!step.href) continue;
      linked++;
      expect(amounts.has(Number(step.href.replace("/salary/", ""))), `${c.id} ${step.href}`).toBe(true);
    }
    expect(linked).toBeGreaterThan(1_500);
  });

  it("막대 높이는 금액 순서를 지키고, 임원이 리드의 1.7배를 넘을 때만 자른다", () => {
    let cuts = 0;
    for (const c of companies) {
      const totals = stepsOf(c.id).map((s) => s.base + s.bonus);
      const { heights, cut } = ladderHeights(totals);
      expect(cut, c.id).toBe(totals[4] > totals[3] * 1.7);
      if (cut) cuts++;
      heights.forEach((height, i) => {
        expect(height, c.id).toBeGreaterThan(0.05);
        expect(height, c.id).toBeLessThanOrEqual(1);
        if (i) expect(height, c.id).toBeGreaterThanOrEqual(heights[i - 1]);
      });
      // 자르지 않은 막대끼리는 금액과 비례한다
      expect(heights[0] / heights[3]).toBeCloseTo(totals[0] / totals[3], 6);
    }
    expect(cuts).toBeGreaterThan(50);
  });

  it.each([[5_500, "5,500만"], [10_000, "1억"], [12_500, "1.25억"], [10_765, "1.08억"], [74_400, "7.44억"]])("막대 위 글 %i만원 → %s", (manwon, label) => {
    expect(ladderLabel(manwon)).toBe(label);
  });
});

describe("서버가 그린 계단", () => {
  it("금액·세후 월급·단추 이름이 처음부터 HTML 에 있다", () => {
    const html = renderToStaticMarkup(createElement(SalaryLadder, { steps: stepsOf("hanwha-ocean") }));
    for (const text of ["5,500만", "7,000만", "9,700만", "1.25억", "2.12억", ">387<", "기본급 5,000만", "성과급 500만"]) expect(html).toContain(text);
    expect(html).toContain('aria-label="시니어 6~10년차 세전 9,700만원, 세후 월 635만원"');
    expect(html.match(/aria-pressed="true"/g)).toHaveLength(1);
    expect(html.match(/<button type="button"/g)).toHaveLength(6); // 다섯 단 + 나와 비교
    expect(html).toContain('href="/salary/55000000"');
    expect(html).toContain('data-ms-scene=""'); // 움직임을 기다리지 않는 끝난 모습
  });

  it("합계만 공시된 임원은 나눠 적지 않고, 잘라 그린 막대는 잘랐다고 적는다", () => {
    const samsung = stepsOf("samsung-electronics");
    expect(samsung[4]).toMatchObject({ filed: true, bonus: 0 });
    expect(samsung[4].years).toMatch(/^미등기 \d+명 평균$/);
    expect(ladder).toContain("합계만 공시");
    expect(ladder).toContain("막대는 줄여 그림");
  });
});

describe("나와 비교", () => {
  const names = ["신입", "주니어", "시니어", "리드", "임원"];
  const totals = [5_500, 7_000, 9_700, 12_500, 21_200];

  it.each([
    [4_000, "신입보다 1,500만원 적어요"],
    [5_500, "신입과 같아요"],
    [6_300, "신입보다 800만원 많아요"],
    [9_800, "시니어보다 100만원 많아요"],
    [35_000, "임원보다 1억 3,800만원 많아요"],
  ])("연봉 %i만원 → %s", (mine, text) => {
    expect(ladderPlace(mine, names, totals)).toBe(text);
  });

  it("사람들이 치는 대로 읽는다 — 원 단위로 친 큰 수도, 쉼표와 '만원'도. 말이 안 되는 값은 받지 않는다", () => {
    expect(["5000", "5,000만원", "50000000", "50,000,000원", "12500"].map(readManwon)).toEqual([5_000, 5_000, 5_000, 5_000, 12_500]);
    expect(["", "연봉", "3", "99999999999999"].map(readManwon)).toEqual([null, null, null, null]);
  });

  it("넣은 연봉은 이 화면에만 있다 — 저장하거나 보내지 않는다", () => {
    expect(ladder).not.toMatch(/localStorage|sessionStorage|fetch\(|analytics|track[A-Z]|gtag/);
  });
});
