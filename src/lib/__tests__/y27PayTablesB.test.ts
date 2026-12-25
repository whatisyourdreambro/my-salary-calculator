// 은행·보험 직급별 연봉표 — 같은 쪽에 적힌 직급별 평균(은행연합회 공시)·성과급 지급률(보도)·알리오 공시와 어긋나지 않게 고정한다(2026-12-25).
// 종전에는 은행의 11~15년차가 공시된 책임자 평균보다 1,700만~3,000만원 높았다.
import { describe, expect, it } from "vitest";
import { getCompanyPayNotes } from "@/data/companyPay";
import { officialEntryPayById } from "@/data/publicEntryPay";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { getSalaryGroupPeers } from "@/lib/companyContentBuilder";
import type { JobLevel } from "@/types/company";

const RANKS: JobLevel[] = ["entry", "junior", "senior", "lead", "executive"];
const get = (id: string) => companyRepository.getById(id)!;
const base = (id: string, rank: JobLevel) => get(id).salary[rank].base / 10_000;
const incentive = (id: string, rank: JobLevel) => (get(id).salary[rank].incentive.avgAmount ?? 0) / 10_000;
const total = (id: string, rank: JobLevel) => base(id, rank) + incentive(id, rank);
const facts = (id: string) => getCompanyPayNotes(id)!.points.map((p) => `${p.title} ${p.text}`).join(" ");

/** 고친 회사의 총액 다섯 개(만원) */
const TOTALS: Readonly<Record<string, readonly number[]>> = {
  // 임원은 2025년 공시된 미등기임원 1인평균(농협은행은 은행연합회 보고서의 임원 평균) — y27Top4BankFacts.test.ts
  "hana-bank": [6700, 8600, 12000, 14500, 41500],
  "shinhan-bank": [6400, 8200, 11400, 13500, 45800],
  "kb-bank": [6450, 8350, 11600, 14200, 61800],
  "woori-bank": [6100, 7900, 10900, 13500, 38600],
  ibk: [6000, 6800, 8350, 11700, 29100],
  "nh-bank": [6500, 8200, 11200, 15300, 22300],
  "hyundai-marine": [5800, 7350, 9900, 13350, 34600],
  "kb-insurance": [5800, 7200, 9850, 13450, 28100],
  "meritz-fire": [9750, 10900, 14700, 20000, 74835],
};

describe("은행·보험 직급별 연봉표", () => {
  it.each(Object.entries(TOTALS))("%s: 총액 다섯 개가 고친 값이고 직급마다 커진다", (id, totals) => {
    const now = RANKS.map((rank) => total(id, rank));
    expect(now).toEqual(totals);
    for (let i = 1; i < now.length; i++) {
      expect(now[i]).toBeGreaterThan(now[i - 1]);
      if (RANKS[i] === "executive" && get(id).salary.executive.filedPeople) continue; // 공시된 임원 평균은 합계뿐이다
      expect(base(id, RANKS[i])).toBeGreaterThan(base(id, RANKS[i - 1]));
      expect(incentive(id, RANKS[i])).toBeGreaterThanOrEqual(incentive(id, RANKS[i - 1]));
    }
    expect((now[0] * 10_000) % 500_000).toBe(0);
    expect(get(id).lastUpdated >= "2026-12-25").toBe(true);
  });

  // 같은 쪽 사실에 적힌 2025년 책임자 평균
  it.each([
    ["hana-bank", 14500, "책임자 1억4,500만원"],
    ["shinhan-bank", 13500, "책임자 1억3,500만원"],
    ["kb-bank", 14200, "책임자 1억4,200만원"],
    ["woori-bank", 13500, "책임자급 1억3,500만원"],
  ])("%s: 11~15년차 총액이 공시된 책임자 평균과 같다", (id, manager, written) => {
    expect(facts(id)).toContain(written);
    expect(total(id, "lead")).toBe(manager);
  });

  // 은행연합회 지배구조공시(2025년) 직급별 평균(만원): 행원, 책임자 — hana 6151 · kb 6155 · woori 6002 · nh 6034 · ibk 6008
  it("하나·국민·우리·농협은행의 6~10년차는 행원 평균과 책임자 평균의 가운데에서 3% 안이다", () => {
    for (const [id, staff, manager] of [["hana-bank", 8900, 14500], ["kb-bank", 9400, 14200], ["woori-bank", 8400, 13500], ["nh-bank", 7700, 15200]] as const) {
      expect(Math.abs(total(id, "senior") / ((staff + manager) / 2) - 1), id).toBeLessThan(0.03);
    }
  });

  it("농협·기업은행의 11~15년차도 공시된 책임자 평균(1억5,200만원, 1억1,700만원)에서 1% 안이다", () => {
    expect(Math.abs(total("nh-bank", "lead") / 15200 - 1)).toBeLessThan(0.01);
    expect(total("ibk", "lead")).toBe(11700);
  });

  it("은행 책임자급 인센티브는 공시된 지급액의 비중과 1.5%포인트 안에서 맞는다", () => {
    // 하나: 경영성과급+특별보로금 (1,019+100, 1,055+383만원) ÷ 1인당 보수 (11,654, 11,984만원)
    // 신한·농협·기업: 책임자 성과보수액 ÷ 책임자 보수총액 (억원, 2024 · 2025년)
    // 국민: 평균 260%(230 · 250 · 300%) × 100%당 334만원 + 현금 300만원, 우리: 경영성과급 738 · 976만원 + 포인트 200 · 300만원 (직원 1인당 보수 대비)
    const mean = (...rates: number[]) => rates.reduce((sum, rate) => sum + rate, 0) / rates.length;
    const disclosed: Readonly<Record<string, number>> = {
      "hana-bank": mean((1019 + 100) / 11654, (1055 + 383) / 11984),
      "shinhan-bank": mean(594 / 5201, 575 / 5169),
      "nh-bank": mean(560 / 6203, 574 / 6243),
      ibk: mean(981 / 6321, 961 / 6884),
      "kb-bank": (((230 + 250 + 300) / 3) * (836 / 250) + 300) / 11821,
      "woori-bank": mean((738 + 200) / 11129, (976 + 300) / 11823),
    };
    for (const [id, rate] of Object.entries(disclosed)) {
      expect(Math.abs(incentive(id, "lead") / total(id, "lead") - rate), id).toBeLessThan(0.015);
    }
  });

  it("기업은행 3~10년차: 공시 초임 5,820만원과 일반정규직 평균 1억1,544만원(근속 195개월)을 이은 선 위에 있다", () => {
    expect(facts("ibk")).toContain("5,820만원");
    expect(facts("ibk")).toContain("1억1,544만원");
    const at = (year: number) => 5820.2 + ((11543.9 - 5820.2) / (195 / 12 - 1.5)) * (year - 1.5);
    for (const [rank, year] of [["junior", 4], ["senior", 8]] as const) {
      expect(Math.abs(total("ibk", rank) / at(year) - 1), rank).toBeLessThan(0.01);
    }
  });

  it("메리츠화재 신입 기본급은 보도된 2025년 공채 초봉 6,100만원이다", () => {
    expect(base("meritz-fire", "entry")).toBe(6100);
  });

  it("보험사 인센티브는 보도된 지급률이다 — 현대해상 11.3%(17·17·0%), KB손해보험 20%, 메리츠화재 60%", () => {
    for (const [id, rate, ranks] of [
      ["hyundai-marine", (17 + 17 + 0) / 3 / 100, ["entry", "junior", "senior", "lead"]],
      ["kb-insurance", 0.2, ["junior", "senior", "lead"]],
      ["meritz-fire", 0.6, ["entry", "junior", "senior", "lead"]],
    ] as const) {
      for (const rank of ranks) expect(Math.abs(incentive(id, rank) / base(id, rank) - rate), `${id} ${rank}`).toBeLessThan(0.01);
    }
  });

  it("하나은행과 신한은행의 기본급 추정이 달라져 '수치가 동일한 회사들' 안내에서 빠진다", () => {
    expect(getSalaryGroupPeers(get("hana-bank"))).toEqual([]);
    expect(getSalaryGroupPeers(get("shinhan-bank"))).toEqual([]);
  });
});

describe("산업은행 신입 행", () => {
  it.each([
    ["kdb", "5,483만원", 6100], // 2026-12-25 두 번째 확인부터 다른 공공기관과 같은 방법(publicPayEstimate) — 6,100만원은 성과급까지 받는 2년차 추정
  ])("%s: 표와 제목의 신입은 알리오 초임이다", (id, written, estimate) => {
    const pay = officialEntryPayById.get(id)!;
    expect(facts(id)).toContain(written);
    expect(Math.round(pay.totalWon / 10_000).toLocaleString("ko-KR") + "만원").toBe(written);
    expect(total(id, "entry")).toBe(estimate);
    expect(estimate * 10_000).toBeGreaterThan(pay.totalWon);
  });
});
