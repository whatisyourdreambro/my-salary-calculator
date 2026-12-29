// 2027년에 오르는 공무원 수당 표 — 2026년 12월 29일 국무회의를 통과한 개정(인사혁신처·행정안전부 발표)
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ALLOWANCE_CHANGES_2027 } from "@/app/civil-servant-pay-2027/AllowanceChanges";

const page = readFileSync("src/app/civil-servant-pay-2027/page.tsx", "utf8");

describe("2027년에 오르는 공무원 수당", () => {
  it("발표된 금액을 그대로 적는다", () => {
    const line = (who: string) => ALLOWANCE_CHANGES_2027.filter((row) => row.who.includes(who)).map((row) => `${row.name} ${row.before} ${row.after}`);
    expect(line("경찰·소방")).toEqual(["위험근무수당 월 8만원 월 9만원"]);
    expect(line("인명구조")).toEqual(["특수업무수당 월 8만원 월 12만원"]);
    expect(line("교정")).toEqual(["위험근무수당 없음 월 4만원"]);
    expect(line("대신하는")).toEqual(["업무대행수당 월 20만원 월 30만원"]);
    expect(line("하사")).toEqual(["직급보조비 월 16만 5,000원 월 17만 5,000원"]);
  });
  it("같은 수당과 대상이 두 번 나오지 않는다", () => {
    const keys = ALLOWANCE_CHANGES_2027.map((row) => `${row.name}|${row.who}`);
    expect(new Set(keys).size).toBe(keys.length);
  });
  it("표는 마지막 광고 아래에 있다", () => {
    const at = page.indexOf("<AllowanceChanges />");
    expect(at).toBeGreaterThan(page.lastIndexOf("<MultiplexAd />"));
    expect(at).toBeGreaterThan(page.lastIndexOf("<CoupangBanner"));
  });
});
