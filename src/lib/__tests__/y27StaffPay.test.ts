// 사업보고서 '직원 등의 현황'(부문·성별)이 회사·상장사 쪽에 그대로 실리는지 고정한다(2026-12-25).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { corpCodeMap } from "@/data/dart/corpCodeMap";
import { dartDisclosed } from "@/data/dart/dartDisclosed";
import { DART_STAFF_FISCAL_YEAR, dartStaff } from "@/data/dart/dartStaff";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { LISTED_MORE_CODES, LISTED_STOCK_CODES } from "@/data/dart/listedStockCodes";
import { LISTED_MORE_PAGES_LIVE } from "@/config/newPages";
import { allListedCompanies, listedCohort } from "@/lib/salary-data/dartLite";
import { getStaffPayByCompany, getStaffPayByCorp, staffPaySentences } from "@/lib/salary-data/staffPay";
import { buildStaff, tenureYears } from "../../../scripts/gen-dart-staff";

const disclosed = new Map(dartDisclosed.filter((d) => d.fiscalYear === DART_STAFF_FISCAL_YEAR).map((d) => [d.corpCode, d]));

describe("상장사 공시 연봉 쪽 주소", () => {
  it("고정한 219곳이 모두 열리고, 더할 522곳도 자료가 있으며, 회사 상세 쪽이 있는 법인과 겹치지 않는다", () => {
    expect(LISTED_STOCK_CODES).toHaveLength(219);
    expect(LISTED_MORE_CODES).toHaveLength(522);
    const all = [...LISTED_STOCK_CODES, ...LISTED_MORE_CODES].sort();
    expect(allListedCompanies.map((c) => c.stockCode).sort()).toEqual(all);
    // 522곳은 문(newPages.ts)이 열려야 쪽이 된다
    expect(listedCohort.map((c) => c.stockCode).sort()).toEqual(LISTED_MORE_PAGES_LIVE ? all : [...LISTED_STOCK_CODES].sort());
    const detailed = new Set(Object.values(corpCodeMap).map((e) => e.corpCode));
    expect(allListedCompanies.filter((c) => detailed.has(c.corpCode)).map((c) => c.nameKo)).toEqual([]);
    const plain = (name: string) => name.replace(/㈜|주식회사|\(주\)/g, "").replace(/[\s·.,'"&()-]/g, "").toLowerCase();
    const names = new Set(companyRepository.getAll().map((c) => plain(c.name.ko)));
    expect(allListedCompanies.filter((c) => names.has(plain(c.nameKo))).map((c) => c.nameKo)).toEqual([]);
  });
});

const filingTotals: Record<string, { rceptNo: string }> = JSON.parse(readFileSync("scripts/dart-filing-totals.json", "utf8"));

describe("부문·성별 직원 자료", () => {
  it("400곳이 넘는 쪽에 실리고, 모두 회사 쪽이나 상장사 쪽에 연결된 법인이다", () => {
    const linked = new Set([...Object.values(corpCodeMap).map((e) => e.corpCode), ...allListedCompanies.map((c) => c.corpCode)]);
    expect(Object.keys(dartStaff).length).toBeGreaterThan(400);
    for (const corp of Object.keys(dartStaff)) expect(linked.has(corp), corp).toBe(true);
  });

  it("직원 수 합계가 같은 사업보고서의 직원 수와 맞고, 1인 평균은 회사가 적은 값에서 벗어나지 않는다", () => {
    let compared = 0;
    for (const corp of Object.keys(dartStaff)) {
      const staff = getStaffPayByCorp(corp);
      const known = disclosed.get(corp);
      if (!staff || !known) continue;
      // 임원을 따로 적은 회사는 그만큼 적다
      expect(staff.people / known.employeeCount, `${known.corpNameKo} ${staff.people}/${known.employeeCount}`).toBeGreaterThan(0.9);
      expect(staff.people / known.employeeCount, known.corpNameKo).toBeLessThanOrEqual(1.001);
      // 메리츠화재는 합계 행(1억 4,397만원)이 남녀 행을 직원 수로 가중한 값과 다르게 적혀 있다(companyFixes1102.test.ts)
      if (corp !== "00117744" && !staff.executivesApart && known.reportedAvgManwonRaw && staff.men?.[2] && staff.women?.[2]) {
        const mean = (staff.men[0] * staff.men[2] + staff.women[0] * staff.women[2]) / staff.people;
        // 합계 줄은 회사가 따로 셈한 값이라 남녀 가중 평균과 다를 수 있다(시간제를 뺀 GS리테일 12.6%, 키움증권 13.6% — scripts/dart-filing-totals.py 가 줄별 범위 안인지 본다)
        const limit = filingTotals[corp]?.rceptNo === known.rceptNo ? 0.2 : 0.06;
        expect(Math.abs(mean / known.reportedAvgManwonRaw - 1), `${known.corpNameKo} ${mean} ${known.reportedAvgManwonRaw}`).toBeLessThan(limit);
        compared++;
      }
    }
    expect(compared).toBeGreaterThan(300);
  });

  it("삼성전자: 회사가 적은 성별 합계를 쓴다(남 1억6,700만·14.0년, 여 1억3,000만·13.0년)", () => {
    const staff = getStaffPayByCompany("samsung-electronics")!;
    expect(staff.weighted).toBe(false);
    expect(staff.men).toEqual([94273, 14, 16700]);
    expect(staff.women).toEqual([34608, 13, 13000]);
    // DX·DS 는 직원 수만 적고 급여는 합계 줄에만 적는다 — 급여 없는 부문 표는 싣지 않는다
    expect(staff.segments).toEqual([]);
    expect(staffPaySentences("삼성전자", staff)[0]).toBe(
      "삼성전자가 사업보고서에 적은 2025년 1인 평균 급여는 남성(94,273명, 평균 근속 14년) 1억 6,700만원, 여성(34,608명, 평균 근속 13년) 1억 3,000만원입니다.",
    );
  });

  it("DL이앤씨: 부문별 값을 직원 수로 가중하고, 가장 높고 낮은 부문을 말한다", () => {
    const staff = getStaffPayByCompany("dl-enc")!;
    expect(staff.weighted).toBe(true);
    expect(staff.segments.map((s) => s[0])).toEqual(["주택", "플랜트", "토목", "지원"]);
    const text = staffPaySentences("DL이앤씨", staff).join(" ");
    expect(text).toContain("가장 높은 곳은 지원 남성(1억 1,500만원), 가장 낮은 곳은 토목 여성(5,700만원)입니다.");
  });

  it("근속은 '년 개월'·'개월'·소수 어느 꼴이든 년으로 읽고, 뜻이 없으면 비운다", () => {
    expect(["2년 8개월", "12년10월", "92개월", "6년", "14.3", " 17.4 ", "0.7"].map(tenureYears)).toEqual([2.7, 12.8, 7.7, 6, 14.3, 17.4, 0.7]);
    expect(["-", "", "년", "120"].map(tenureYears)).toEqual([null, null, null, null]);
  });

  it("합계 줄·빈 칸·이름 없는 부문을 구분해 읽는다", () => {
    const row = (fo_bbm: string, sexdstn: string, sm: string, pay: string) =>
      ({ rcept_no: "1", fo_bbm, sexdstn, sm, cnttk_co: "-", avrg_cnwk_sdytrn: "10", jan_salary_am: pay });
    // 하나카드: 둘째 줄의 부문 칸이 병합돼 '-' 로 온다
    expect(buildStaff([row("신용카드", "남", "372", "141,000,000"), row("-", "여", "355", "97,000,000")])!.segments).toEqual([
      ["신용카드", [372, 10, 14100], [355, 10, 9700]],
    ]);
    // 롯데건설·삼성전기: 급여는 합계 줄에만 있다 — 부문 줄은 싣지 않는다
    expect(
      buildStaff([row("주택", "남", "300", "-"), row("토목", "남", "100", "-"), row("소계", "남", "400", "98,000,000")])!.segments,
    ).toEqual([["전체", [400, 10, 9800], null]]);
    // 이름 없는 줄이 나머지보다 작으면 합계가 아니다
    expect(
      buildStaff([row("화학", "남", "500", "90,000,000"), row("기계", "남", "300", "80,000,000"), row("-", "남", "72", "70,000,000")])!.segments.map((s) => s[0]),
    ).toEqual(["화학", "기계", "그 밖"]);
  });

  it("회사 이름이 문장에 자연스럽게 들어간다 — 모든 회사", () => {
    for (const company of companyRepository.getAll()) {
      const staff = getStaffPayByCompany(company.id);
      if (!staff) continue;
      const text = staffPaySentences(company.name.ko, staff).join(" ");
      // 남녀 합계 줄이 없어 부문별 금액을 평균한 회사는 그렇게 밝힌다
      expect(text, company.id).toMatch(staff.weighted ? /^.+ 사업보고서의 부문별 급여를 평균하면 2025년 .+입니다\./ : /^.+(이|가|이\(가\)) 사업보고서에 적은 2025년 1인 평균 급여는 .+입니다\./);
      expect(text, company.id).not.toMatch(/undefined|NaN|null|\d{5,}만원/);
    }
  });
});
