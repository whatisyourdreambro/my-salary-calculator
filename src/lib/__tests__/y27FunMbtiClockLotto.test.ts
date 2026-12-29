// fun-03 (2026-12-25): 연봉 MBTI 테스트 · 월급 시계 · 로또 생성기 · 활동 추천 카드
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { FUN_CONTEXT_LINKS } from "@/lib/funRelatedPages";
import { generateLottoSets, type GenerationStrategy } from "@/lib/lottoGenerator";
import { questions } from "@/lib/salaryMBTI";
import { workCalendarKeyTarget } from "@/lib/workClockCalendar";

const read = (path: string) => readFileSync(path, "utf8").replace(/\r\n/g, "\n");
const mbti = read("src/app/mbti-salary/page.tsx");

describe("/mbti-salary", () => {
  it("the box around the result ad has no entrance animation (BRAND-15)", () => {
    const box = mbti.slice(mbti.indexOf('{step === "result" && result && ('), mbti.indexOf("<GuideMidAd />"));
    expect(box).toContain('<div className="w-full max-w-4xl">');
    expect(box).not.toContain("animate-fade-in-up");
  });

  it("draws the background dots without random numbers, so server and browser agree", () => {
    expect(mbti).not.toContain("Math.random");
  });

  it("uses card colors that follow the dark theme", () => {
    expect(mbti).not.toMatch(/bg-white\/80|from-gray-100/);
    expect(mbti).toContain("bg-card/80");
    expect(mbti).toContain("bg-gray-100 p-8");
  });

  it("cards and description name the real number of questions", () => {
    expect(questions).toHaveLength(5);
    expect(read("src/app/mbti-salary/layout.tsx")).toContain("5가지 질문");
    for (const slug of ["financial-mbti", "rich-dna-test"] as const) {
      expect(FUN_CONTEXT_LINKS[slug]!.description).toContain("질문 5개");
      expect(FUN_CONTEXT_LINKS[slug]!.description).not.toContain("직장 생활");
    }
  });
});

describe("lotto balance conditions", () => {
  it.each([
    ["balancedOddEven", [1, 3, 5, 7, 9], "홀짝"],
    ["balancedOddEven", [2, 4, 6, 8, 10], "홀짝"],
    ["balancedHighLow", [41, 42, 43, 44, 45], "고저"],
  ] as const)("%s with included %j says that it is impossible", (strategy, include, word) => {
    expect(() => generateLottoSets(1, [...include], [], strategy)).toThrow(`${word} 균형을 맞출 수 없습니다`);
  });

  it("says so when the exclusions leave only one side", () => {
    const evens = Array.from({ length: 22 }, (_, i) => (i + 1) * 2);
    expect(() => generateLottoSets(1, [], evens, "balancedOddEven")).toThrow("홀짝 균형");
    expect(generateLottoSets(3, [], evens, "random")).toHaveLength(3);
  });

  it.each(["dream", "zodiac"])("another strategy value ('%s') means random and never asks for a balance", (strategy) => {
    const set = generateLottoSets(1, [41, 42, 43, 44, 45], [], strategy as GenerationStrategy)[0];
    expect(set).toHaveLength(6);
    expect(set).toEqual(expect.arrayContaining([41, 42, 43, 44, 45]));
  });

  it("finds the balanced set even when only one pair of even numbers is left", () => {
    const evensButTwo = Array.from({ length: 22 }, (_, i) => (i + 1) * 2).filter((n) => n !== 8 && n !== 30);
    for (const set of generateLottoSets(30, [1, 3, 5, 7], evensButTwo, "balancedOddEven")) {
      expect(set).toEqual([1, 3, 5, 7, 8, 30]);
    }
  });

  it.each([[[]], [[1, 3, 5, 7]], [[2, 4]]])("possible conditions keep 2 to 4 odd numbers (included %j)", (include) => {
    for (const set of generateLottoSets(20, include, [], "balancedOddEven")) {
      expect(new Set(set).size).toBe(6);
      for (const n of include) expect(set).toContain(n);
      const odd = set.filter((n) => n % 2 !== 0).length;
      expect(odd).toBeGreaterThanOrEqual(2);
      expect(odd).toBeLessThanOrEqual(4);
    }
  });
});

describe("/work-clock", () => {
  it("keeps Home and End inside the week and the month", () => {
    // 2026-12 은 화요일(2)에 시작해 목요일(4)에 끝난다
    expect(workCalendarKeyTarget("Home", 2, 4, 31)).toBe(0);
    expect(workCalendarKeyTarget("End", 2, 4, 31)).toBe(4);
    expect(workCalendarKeyTarget("Home", 9, 4, 31)).toBe(5);
    expect(workCalendarKeyTarget("End", 28, 2, 31)).toBe(30);
    expect(workCalendarKeyTarget("ArrowDown", 2, 4, 31)).toBe(9);
    expect(workCalendarKeyTarget("Enter", 2, 4, 31)).toBeNull();
  });

  it("announces the state of the focus timer", () => {
    expect(read("src/app/work-clock/WorkClockClient.tsx")).toContain('<p className={styles.focusStatus} role="status">');
  });

  it("has no unused class in the stylesheet", () => {
    const css = read("src/app/work-clock/work-clock.module.css").replace(/\{[^{}]*\}/g, " ");
    const code = ["page.tsx", "WorkClockClient.tsx", "ClockHero.tsx", "WorkCalendar.tsx"].map((f) => read(`src/app/work-clock/${f}`)).join("\n");
    const names = new Set([...css.matchAll(/\.([a-z][A-Za-z]+)/g)].map((m) => m[1]));
    for (const name of names) expect(code, name).toMatch(new RegExp(`styles\\.${name}\\b`));
  });
});
