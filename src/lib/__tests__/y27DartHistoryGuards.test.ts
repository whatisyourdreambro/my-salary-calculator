// src/lib/__tests__/y27DartHistoryGuards.test.ts
//
// 전년 공시 값이 어긋난 회사의 가짜 인상률 가드 (2026-12-25, dartHistoryGuards).
// HK이노엔(+59.1%)·한화투자증권(+68.7%)은 2024 사업보고서의 급여총액÷인원이 같은 보고서의 1인평균급여액보다
// 30~40% 낮아 생긴 숫자였다 — 인상률 순위·회사 카드 전년 대비·공시기업 추이 표에 다시 나오면 안 된다.
import { describe, expect, it } from "vitest";
import { dartDisclosed } from "@/data/dart/dartDisclosed";
import {
  comparableHistory,
  HISTORY_DIVERGENT_CORPS,
  historyPassesDivergence,
} from "@/lib/salary-data/dartHistoryGuards";
import {
  DART_FISCAL_YEAR,
  DART_PREV_FISCAL_YEAR,
  decodeDartName,
} from "@/lib/salary-data/dartRankingGuards";
import { disclosedHistoryRows } from "@/components/CompanyDisclosedSalary";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { listedCohort } from "@/lib/salary-data/dartLite";
import {
  raiseEligibleCount,
  topRaiseOutlierRows,
  topRaiseRows,
} from "@/lib/salary-data/dartRanking";
import { dartCompanyStatsById } from "@/lib/salary-data/dartReport";

const corpByStock = new Map(dartDisclosed.map((d) => [d.stockCode, d.corpCode]));

describe("과년도 집계 괴리 목록", () => {
  it("현행 자료의 모든 과년도에 목록이 있고, 적힌 corpCode 는 그해 이력이 있는 회사다", () => {
    const years = new Set(dartDisclosed.flatMap((d) => (d.history ?? []).map((h) => h.fiscalYear)));
    expect(years.has(DART_PREV_FISCAL_YEAR)).toBe(true);
    for (const year of years) {
      const corps = HISTORY_DIVERGENT_CORPS[year];
      expect(corps, `${year} 목록 누락 — DART 갱신 때 함께 만든다`).toBeDefined();
      const withYear = new Set(
        dartDisclosed.filter((d) => d.history?.some((h) => h.fiscalYear === year)).map((d) => d.corpCode)
      );
      for (const corp of corps) {
        expect(corp).toMatch(/^\d{8}$/);
        expect(withYear.has(corp), `${year} ${corp}`).toBe(true);
      }
    }
  });

  it("가운데 해만 빼지 않고 어긋난 해부터 자른다 · 현행과 판정이 같은 해만 남긴다", () => {
    const bad = [...HISTORY_DIVERGENT_CORPS["2024"]].find((c) => HISTORY_DIVERGENT_CORPS["2023"].has(c))!;
    const history = [
      { fiscalYear: "2024", avgSalaryManwonRaw: 5000, employeeCount: 100 },
      { fiscalYear: "2023", avgSalaryManwonRaw: 6000, employeeCount: 100 },
    ];
    expect(comparableHistory({ corpCode: bad, divergencePct: 1, history })).toEqual([]);
    expect(comparableHistory({ corpCode: bad, divergencePct: 25, history })).toEqual(history);
    expect(comparableHistory({ corpCode: "none", divergencePct: 1, history })).toEqual(history);
    expect(comparableHistory({ corpCode: "none", divergencePct: 25, history })).toEqual([]);
    expect(comparableHistory({ corpCode: bad })).toEqual([]);
  });
});

describe("화면에 나가는 값", () => {
  it("인상률 순위·이상치 목록에 전년 값이 어긋난 회사가 없다", () => {
    for (const row of [...topRaiseRows, ...topRaiseOutlierRows]) {
      const corp = corpByStock.get(row.stockCode)!;
      expect(historyPassesDivergence(corp, DART_PREV_FISCAL_YEAR), row.nameKo).toBe(true);
    }
    const names = new Set(topRaiseRows.map((r) => r.nameKo));
    expect(names.has("HK이노엔")).toBe(false);
    expect(names.has("한화투자증권")).toBe(false);
    expect(topRaiseRows).toHaveLength(100);
    expect(raiseEligibleCount).toBeGreaterThan(1500);
  });

  it("회사 카드 — HK이노엔·한화투자증권은 전년 대비가 없고, 두 해 기준이 같은 롯데카드는 그대로", () => {
    // YG엔터테인먼트·신한카드는 현행 연도만 어긋난 회사 (급여총액÷인원 +28.9%·+15.6%, 1인평균 -3.4%·+2.8%)
    for (const id of ["hkinon", "hanwha-securities", "yg-entertainment", "shinhan-card"]) {
      const stats = dartCompanyStatsById.get(id)!;
      expect(stats.yoyPct, id).toBeNull();
      expect(stats.prevSalaryManwon, id).toBeNull();
      expect(stats.history, id).toBeUndefined();
    }
    expect(dartCompanyStatsById.get("lotte-card")!.yoyPct).toBe(9.5);
    expect(dartCompanyStatsById.get("sk-hynix")!.yoyPct).toBe(56.2);
  });

  it("회사 카드 — 전년 대비 배지가 있으면 두 해 값이 모두 이력 표에 보인다", () => {
    // 2023년 값만 어긋난 회사: 표에는 원래 2025·2024년만 보이므로 두 행이 그대로 남아야 한다
    for (const id of ["hybe", "ecopro", "nepes", "il-dong-pharma", "lotte-card"]) {
      const stats = dartCompanyStatsById.get(id)!;
      expect(stats.yoyPct, id).not.toBeNull();
      const rows = disclosedHistoryRows(companyRepository.getById(id)!.disclosed!, stats);
      expect(rows.map((r) => r.fiscalYear), id).toEqual([DART_FISCAL_YEAR, DART_PREV_FISCAL_YEAR]);
    }
  });

  it("공시기업 추이 표 — 이력은 현행 바로 앞 해부터 빠짐없이 이어진다 (전년 대비 칸이 두 해를 건너뛰지 않는다)", () => {
    const cohort = new Map(listedCohort.map((c) => [c.stockCode, c]));
    for (const c of listedCohort) {
      (c.history ?? []).forEach((h, i) => {
        if (dartDisclosed.find((d) => d.corpCode === c.corpCode)?.history?.[i]?.fiscalYear !== h.fiscalYear) {
          throw new Error(`${c.nameKo} ${h.fiscalYear}`);
        }
      });
    }
    expect(cohort.get("071840")!.history).toBeUndefined(); // 롯데하이마트 2024: 4,788 vs 공시 1인평균 5,957
    expect(cohort.get("035000")!.history!.map((h) => h.fiscalYear)).toEqual(["2024"]); // HS애드 2023 어긋남
  });
});

it("DART 이름 엔티티 디코드 · 연도 상수", () => {
  expect(decodeDartName("삼성E&amp;A")).toBe("삼성E&A");
  expect(Number(DART_FISCAL_YEAR) - Number(DART_PREV_FISCAL_YEAR)).toBe(1);
});
