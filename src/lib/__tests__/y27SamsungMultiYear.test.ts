// /calc/samsung-bonus 다년도 시뮬레이터 두 개 — 문구·입력 가드·접근성 (2026-12-25 bonus-07)
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/calc/samsung-bonus" }));

import MultiYearBonusSimulator from "@/app/calc/samsung-bonus/MultiYearBonusSimulator";
import MultiYearRSUSimulator from "@/app/calc/samsung-bonus/MultiYearRSUSimulator";
import { DIVISIONS, defaultDivisionCounts, defaultDivisionRatios } from "@/app/calc/samsung-bonus/model";

const read = (name: string) =>
  readFileSync(resolve(process.cwd(), "src/app/calc/samsung-bonus", name), "utf8").replace(/\r\n/g, "\n");
const text = (html: string) => html.replace(/<!-- -->/g, "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ");

const renderBonus = (defaultDivId = "memory") =>
  renderToStaticMarkup(
    createElement(MultiYearBonusSimulator, {
      counts: defaultDivisionCounts(),
      ratios: defaultDivisionRatios(),
      salary: 80_000_000,
      creditRate: 0,
      applyInsurance: true,
      defaultDivId,
    }),
  );
const rsuHtml = renderToStaticMarkup(
  createElement(MultiYearRSUSimulator, {
    divisionTotals: DIVISIONS.map((d) => ({ ...d, total: 10_000 })),
  }),
);

describe("다년도 누적 성과급 시뮬레이터", () => {
  const src = read("MultiYearBonusSimulator.tsx");
  const html = renderBonus();

  it("안내 문장: 내부 용어(메인 시뮬·기존 동작)와 틀린 위치 안내(위 연도)가 없다", () => {
    const t = text(html);
    expect(t).toContain("위 인원·가중치·본인 연봉·OPI1 지급률을 그대로 사용.");
    expect(t).toContain("인원·가중치는 위 계산 그대로.");
    expect(t).not.toContain("메인 시뮬");
    expect(t).not.toContain("기존 동작");
    expect(src).not.toContain("위 연도");
  });

  it("인상률 안내는 보도된 2026년 값이고 앞 문장과 띄어 쓴다", () => {
    expect(src).toMatch(/10,210만\.\n\s+삼성전자 2026년 인상률은 6\.2%입니다\.\n/);
  });

  it("선택된 연봉 방식 카드는 파란 바탕의 밝은 글자 문맥(bg-electric)을 쓴다", () => {
    expect(src).toContain('"bg-electric shadow-md scale-[1.02]"');
    expect(src).not.toContain("accent.color");
  });

  it("사업부 색 띠: 파랑은 흰 글자, 주황·빨강은 짙은 글자", () => {
    expect(html).toContain("background-color:#0145F2;color:#FFFFFF");
    expect(renderBonus("common")).toContain("background-color:#F59E0B;color:#111827");
    expect(renderBonus("foundry")).toContain("background-color:#EF4444;color:#111827");
  });

  it("연도 추가: 마지막 행이 2035년이어도 앞쪽 빈 해를 찾고, 열 해가 다 차면 버튼을 끈다", () => {
    expect(src).toContain("if (newYear > 2035) newYear = 2026;");
    expect(src).toContain("disabled={allYearsUsed}");
  });

  it("차트 전환은 눌림 상태 버튼 묶음이고, 연도 칸 이름은 DS부문 기준", () => {
    expect(html).not.toContain('role="tab');
    expect(html).toContain('aria-label="2026년 DS부문 영업이익 (조원)"');
  });
});

describe("다년도 RSU 시뮬레이터", () => {
  it("처음 값이 예시임을 알리고, 입력칸은 이름표와 연결된다", () => {
    expect(text(rsuHtml)).toContain("누적 매도 가능 주식과 가치 합산, 처음 값은 모두 예시입니다. ");
    const ids = [...rsuHtml.matchAll(/<label for="([^"]+)"/g)].map((m) => m[1]);
    expect(ids).toHaveLength(21); // 다섯 해 × 4칸 + 기준 매도가
    expect(new Set(ids).size).toBe(21);
    for (const id of ids) expect(rsuHtml).toContain(`id="${id}"`);
    expect(rsuHtml).toContain('aria-label="2027년 조건"');
  });

  it("범례의 기준 매도가는 반올림해 다른 값이 되지 않는다", () => {
    expect(text(rsuHtml)).toContain("기준 매도가 (45만원)");
    expect(read("MultiYearRSUSimulator.tsx")).toContain("maximumFractionDigits: 1");
  });
});
