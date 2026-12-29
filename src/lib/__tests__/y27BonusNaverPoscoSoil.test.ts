import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { DEFAULT_PI_PERCENT, PI_SCENARIOS } from "@/app/calc/naver-bonus/data";
import { DEFAULT_SCENARIO_ID, SCENARIOS } from "@/app/calc/posco-bonus/data";

const read = (rel: string) => readFileSync(path.join(process.cwd(), "src/app/calc", rel), "utf8");
/** 주석은 방문자에게 안 보이므로 뺀다 */
const visible = (rel: string) =>
  read(rel)
    .replace(/\{?\/\*[\s\S]*?\*\/\}?/g, "")
    .replace(/^\s*\/\/.*$/gm, "");

const PAGES = ["naver-bonus", "posco-bonus", "s-oil-bonus", "samsung-biologics-bonus"];

describe("네이버·포스코·S-OIL·삼성바이오로직스 성과급 — 2026-12-25 사실 확인", () => {
  it("포스코: 직고용 보도는 2026년 4월이고 흑자 때 최소 800% 가 기본 선택이다", () => {
    const text = visible("posco-bonus/page.tsx") + visible("posco-bonus/data.ts");
    expect(text).not.toContain("2025-04");
    expect(text).not.toContain("2025년 4월");
    expect(text).not.toContain("7조");
    expect(text).toContain("2026년 4월 21일 보도된 협력사 직고용 로드맵");
    expect(SCENARIOS.find((s) => s.id === DEFAULT_SCENARIO_ID)?.percent).toBe(800);
    // 두 기사(부산일보·국민일보)에 없는 회사 발언을 넣지 않고, 연봉 총액이 유지된다는 조건을 함께 적는다
    expect(text).not.toContain("확정되지 않았다고 밝혔");
    expect(text).toContain("전체 연봉은 협력사에서 받던 수준을 유지");
  });

  it("네이버: 평균 등급 A(16%)가 기본 선택이고 버튼은 네 개다", () => {
    expect(PI_SCENARIOS).toHaveLength(4);
    expect(PI_SCENARIOS.find((s) => s.value === DEFAULT_PI_PERCENT)?.label).toBe("16% (A)");
    const page = visible("naver-bonus/page.tsx");
    expect(page).toContain("평균 등급 A의 최소 지급률이 연봉의 16%");
    expect(page).not.toContain("51% 상승");
    expect(page).not.toContain("5.6억");
  });

  it("S-OIL: 1,470% 는 2021년 실적분으로만 적고, 지키지 못한 '즉시 반영' 약속이 없다", () => {
    const text = visible("s-oil-bonus/page.tsx") + visible("s-oil-bonus/Client.tsx");
    expect(text).not.toContain("즉시 반영");
    expect(text).not.toContain("미확정");
    expect(text).not.toContain("매체 간");
    expect(text).toContain("2021년 실적분 1,470%");
  });

  it("네 쪽 모두 '실효세율' 대신 '공제율', 'marginal' 없음", () => {
    for (const slug of PAGES) {
      const text = visible(`${slug}/Client.tsx`) + visible(`${slug}/page.tsx`);
      expect(text, slug).not.toContain("실효세율");
      expect(text, slug).not.toContain("marginal");
    }
  });

  it("네이버·S-OIL 입력칸은 음수를 막고, 고른 버튼과 펼침 상태를 알린다", () => {
    for (const slug of ["naver-bonus", "s-oil-bonus"]) {
      const src = read(`${slug}/Client.tsx`);
      const inputs = src.match(/<NumberInput[\s\S]*?\/>/g) ?? [];
      expect(inputs.length + (src.match(/<AmountField/g) ?? []).length, slug).toBeGreaterThan(1);
      for (const input of inputs) expect(input, slug).toContain("allowNegative={false}");
      expect(src, slug).toContain("aria-pressed=");
      // 펼침 상태와 막대의 이름은 공용 칸이 맡는다(calcParts.test.ts)
      expect(src, slug).toContain("<TaxAssumptions open={showAdvanced}");
    }
  });
});
