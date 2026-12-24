// 2026년 하반기 TAI(12월 22일 보도, 24일 지급) 반영과 소수 지급률 입력 (2026-12-25, CALC-01·CALC-02·CALC-11)
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import TaiCalculator from "@/app/calc/samsung-bonus/TaiCalculator";
import {
  normalizeTaiRate, TAI_LATEST, TAI_MAX_INPUT_RATE, TAI_PREVIOUS, TAI_RATES_2026_H1, TAI_RATES_2026_H2, taiRateSummary,
} from "@/app/calc/samsung-bonus/taiData";

const read = (p: string) => readFileSync(resolve(process.cwd(), p), "utf8").replace(/\r\n/g, "\n");
const text = (html: string) => html.replace(/<!-- -->/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

describe("삼성전자 2026 하반기 TAI", () => {
  it("보도된 지급률이 최신 반기로 쓰이고, 직전 반기는 상반기다", () => {
    expect(TAI_LATEST).toMatchObject({ half: "H2", announcedDate: "2026년 12월 22일", payDate: "2026년 12월 24일" });
    expect(Object.fromEntries(TAI_RATES_2026_H2!.map((r) => [r.id, r.rate]))).toEqual({
      memory: 100, lab: 100, css: 100, lsi: 75, foundry: 75, network: 62.5, korea: 37.5, mx: 25, vd: 25, biz: 25, da: 12.5,
    });
    expect(TAI_PREVIOUS?.rates).toBe(TAI_RATES_2026_H1);
    expect(taiRateSummary()).toBe(
      "메모리·반도체연구소·SAIT·DS공통·CSS (화합물반도체) 100%, 시스템LSI·파운드리 75%, 네트워크·의료기기 62.5%, 한국총괄 37.5%, MX (스마트폰)·VD (TV)·SR·경영지원·기타 25%, 생활가전 (DA) 12.5%",
    );
  });

  it("표·버튼이 광고 위라 행 수는 상반기를 넘지 않고, bonusHome 이 찾는 id 가 남아 있다", () => {
    expect(TAI_RATES_2026_H2!.length).toBeLessThanOrEqual(TAI_RATES_2026_H1.length);
    for (const id of ["memory", "lab", "foundry"]) expect(TAI_RATES_2026_H2!.some((r) => r.id === id), id).toBe(true);
  });

  it("계산기 버튼에 하반기 지급률이 나온다", () => {
    const html = text(renderToStaticMarkup(createElement(TaiCalculator)));
    for (const label of ["네트워크·의료기기 62.5%", "한국총괄 37.5%", "MX (스마트폰) 25%", "생활가전 (DA) 12.5%"]) expect(html).toContain(label);
  });
});

describe("TAI 지급률 직접 입력", () => {
  it("소수점을 지우지 않는다 — 12.5 가 125 가 되지 않는다", () => {
    for (const n of [12.5, 37.5, 62.5]) expect(normalizeTaiRate(String(n))).toBe(n);
  });
  it("빈 칸·잘못된 값은 0, 음수는 0, 상한 200, 소수 첫째 자리까지", () => {
    for (const bad of ["", ".", "abc", "NaN", "Infinity", "-5"]) expect(normalizeTaiRate(bad), bad).toBe(0);
    expect(normalizeTaiRate("999")).toBe(TAI_MAX_INPUT_RATE);
    expect(normalizeTaiRate("12.34")).toBe(12.3);
  });
  it("입력 칸은 소수 자판을 띄우고 음수를 받지 않는다", () => {
    const src = read("src/app/calc/samsung-bonus/TaiCalculator.tsx");
    const input = src.match(/<NumberInput\s+type="text"\s+inputMode="decimal"[\s\S]*?\/>/)?.[0] ?? "";
    expect(input).toContain("allowNegative={false}");
    expect(input).toContain("normalizeTaiRate(e.target.value)");
  });
});

describe("삼성디스플레이 2026년 TAI", () => {
  const page = read("src/app/calc/samsung-display-bonus/page.tsx");
  it("상·하반기 대형 75%·중소형 100% 를 표·FAQ 에 적고, 미확정이라고 하지 않는다", () => {
    expect(page).toContain("TAI 2026년 하반기 (12월 지급)");
    expect(page).toContain("2026년 하반기 TAI는 대형사업부 월 기본급의 75%, 중·소형사업부 100%로 보도됐습니다");
    expect(page).not.toMatch(/2026년 TAI는 미확정|확정치 보도가 없어|확정치 보도 미확보/);
  });
});
