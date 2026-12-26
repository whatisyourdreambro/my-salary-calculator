// 공시 평균연봉은 회사가 사업보고서 합계 줄에 적은 1인평균과 같다(2026-12-27, scripts/dart-filing-totals.py → dart-filing-totals.json)
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { COMPANY_AVERAGE_CORRECTED_IDS, isCompanyAverageCorrected } from "@/config/companyAverageCorrected";
import { corpCodeMap } from "@/data/dart/corpCodeMap";
import { dartDisclosed } from "@/data/dart/dartDisclosed";
import { dartInjection } from "@/data/dart/dartInjection";
import { companyRepository, WEIGHTED_AVERAGE_IDS } from "@/lib/salary-data/CompanyRepository";

const totals: Record<string, { rceptNo: string; manwon: number }> = JSON.parse(readFileSync("scripts/dart-filing-totals.json", "utf8"));
const byCorp = new Map(dartDisclosed.map((d) => [d.corpCode, d]));
/** dart-etl.mjs 에 사람이 원문을 읽고 적은 네 곳 — 삼성전자, GS건설, HMM, 메리츠화재 */
const BY_HAND = new Set(["00126380", "00120030", "00164645", "00117744"]);

describe("사업보고서 합계 줄", () => {
  it("받아 둔 보고서마다 접수번호와 만원 단위 값이 있다", () => {
    expect(Object.keys(totals).length).toBeGreaterThan(330);
    for (const [corp, { rceptNo, manwon }] of Object.entries(totals)) {
      expect(corp).toMatch(/^\d{8}$/);
      expect(rceptNo, corp).toMatch(/^\d{14}$/);
      expect(manwon, corp).toBeGreaterThanOrEqual(1200);
      expect(manwon, corp).toBeLessThanOrEqual(30000);
    }
    expect(totals["00888347"]).toBeUndefined(); // 휴젤 — 합계 칸에 남녀 평균을 더해 적었다
  });

  it("같은 보고서를 쓰는 회사의 공시 평균이 그 값이다", () => {
    let checked = 0;
    for (const [corp, { rceptNo, manwon }] of Object.entries(totals)) {
      const d = byCorp.get(corp);
      if (!d || d.rceptNo !== rceptNo || BY_HAND.has(corp)) continue;
      expect(d.reportedAvgManwonRaw, d.corpNameKo).toBe(Math.round(manwon));
      checked += 1;
    }
    expect(checked).toBeGreaterThan(320);
  });

  it("회사 쪽과 위젯은 그 값을 100만원 단위로 적는다", () => {
    for (const [id, entry] of Object.entries(dartInjection)) {
      const total = totals[corpCodeMap[id].corpCode];
      if (!total || total.rceptNo !== entry.r || BY_HAND.has(corpCodeMap[id].corpCode)) continue;
      expect(entry.a, id).toBe(Math.round(total.manwon / 100) * 100);
    }
    expect(dartInjection["kiwoom"].a).toBe(16600);
    expect(dartInjection["gs-retail"].a).toBe(7700);
    expect(dartInjection["hd-hyundai-heavy"]).toMatchObject({ a: 11400 });
  });

  it("합계 줄을 쓸 수 없는 회사만 '인원 가중 평균'이라고 적고, 나머지는 회사가 계산한 값이라고 적는다", () => {
    const ours = Object.entries(dartInjection).filter(([id, entry]) => {
      const corp = corpCodeMap[id].corpCode;
      return entry.b !== "c" && !BY_HAND.has(corp) && totals[corp]?.rceptNo !== entry.r;
    });
    expect(ours.map(([id]) => id).sort()).toEqual([...WEIGHTED_AVERAGE_IDS].sort());
    expect(companyRepository.getById("hugel")!.disclosed!.note).toContain("인원 가중 평균한 값");
    expect(companyRepository.getById("kiwoom")!.disclosed!.note).toContain("회사 측이 계산한 값");
    // 두 문구는 낱말마다 한글 수가 같다 — 공시 카드는 광고 위라 줄바꿈이 달라지면 안 된다
    const shape = (text: string) => text.split(" ").map((word) => word.replace(/[가-힣]/g, "가"));
    expect(shape("사업부문·성별을 합쳐서 1인평균급여액을 회사 측이 계산한 값(등기임원 제외).")).toEqual(shape("사업부문·성별로 공시된 1인평균급여액을 인원 가중 평균한 값(등기임원 제외)."));
  });

  it("평균 근속도 합계 줄과 반년 넘게 다르던 곳은 회사가 적은 값이다", () => {
    expect(dartInjection["cjcheiljedang"].t).toBe(7.7);
    expect(dartInjection["soulbrain"].t).toBe(8.5);
  });

  it("급여총액에 합병 전 급여가 빠진 HD현대중공업은 두 계산의 차이가 커서 순위 모수에서 빠진다", () => {
    expect(byCorp.get(corpCodeMap["hd-hyundai-heavy"].corpCode)!.divergencePct!).toBeGreaterThan(10);
  });

  it("바로잡은 목록은 실제 회사이고, 자동으로 넣은 공시 값을 쓰는 쪽이다", () => {
    for (const id of COMPANY_AVERAGE_CORRECTED_IDS) {
      const company = companyRepository.getById(id);
      expect(company, id).toBeDefined();
      expect(id === "korea-investment" || Boolean((company as { disclosed?: { basis?: string } }).disclosed?.basis), id).toBe(true);
      expect(isCompanyAverageCorrected(id)).toBe(true);
    }
    expect(isCompanyAverageCorrected("samsung-electronics")).toBe(false);
  });
});

describe("순위에서 빼는 기준", () => {
  it("줄별로는 10% 안인데 합계 줄과는 10% 넘게 다른 회사는 순위에 넣지 않고, 업종 순위 아래에 회사가 적은 평균을 보여 준다", async () => {
    const kiwoom = byCorp.get(corpCodeMap["kiwoom"].corpCode)!;
    expect(kiwoom.divergencePct!).toBeGreaterThan(20);
    const { industryLeftOut, rankedRows } = await import("@/lib/salary-data/dartRanking");
    expect(rankedRows.some((row) => row.stockCode === kiwoom.stockCode)).toBe(false);
    expect(industryLeftOut("securities").find((row) => row.stockCode === kiwoom.stockCode)?.avgSalaryManwon).toBe(16603);
    expect(industryLeftOut("heavy-industry")[0]).toMatchObject({ avgSalaryManwon: 11422 });
  });
});
