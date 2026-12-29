// 한전·기아·LG 계열 성과급 계산기 — 2026-12-25 사실 정정 고정 (bonus-04)
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { BONUS_CALCS } from "@/data/bonusCalcHub";

const SLUGS = ["kepco-bonus", "kia-bonus", "lg-chem-bonus", "lg-display-bonus", "lg-energy-bonus"] as const;
const read = (slug: string, file: "page.tsx" | "Client.tsx") =>
  readFileSync(resolve(process.cwd(), `src/app/calc/${slug}/${file}`), "utf8");

describe("기아 주식 가치 — 지급일 종가(2026-11-30 99,000원, DART)에 맞춘 예시", () => {
  const client = read("kia-bonus", "Client.tsx");
  const page = read("kia-bonus", "page.tsx");
  it("기본 주가 × 47주가 FAQ 의 금액과 같다", () => {
    const price = Number(client.match(/DEFAULT_KIA_STOCK = ([\d_]+)/)![1].replace(/_/g, ""));
    const shares = Number(client.match(/id: "2026-agreed"[\s\S]*?freeShares: (\d+)/)![1]);
    expect(page).toContain(`기본값 ${price / 10_000}만원으로는 ${(price * shares) / 10_000}만원입니다`);
    expect(page).toContain(`이 종가로 47주는 약 ${Math.round((99_000 * shares) / 10_000)}만원`);
  });
  it("현대차 계산기와 다른 옛 주가(12만·23만원)가 남지 않는다", () => {
    expect(page).not.toMatch(/약 12만원|약 23만원/);
    expect(client).not.toContain("10~14만원");
  });
});

describe("LG화학 PI 200% 는 보도가 없는 가정값으로만 적는다", () => {
  it("'연간 고정'·'적자 사업부는 0%대' 없음(2024년 초 석유화학은 적자에도 46%)", () => {
    const text = read("lg-chem-bonus", "page.tsx") + read("lg-chem-bonus", "Client.tsx");
    expect(text).not.toMatch(/연간 고정|PI \(고정\)|적자 사업부는 0%대/);
    expect(text).toContain("PI(200% 가정)");
  });
});

describe("해가 바뀌면 틀리는 말·근거 없는 오차 범위가 없다", () => {
  it.each(SLUGS)("%s", (slug) => {
    const text = read(slug, "page.tsx") + read(slug, "Client.tsx");
    expect(text).not.toMatch(/\d+년 전(인| 보도| 이력| 수치)|즉시 반영/);
    expect(text).not.toMatch(/±\d+%/);
    expect(text).not.toContain("marginal");
    expect(text).not.toContain("실효세율");
  });
});

describe("선택·펼침 상태를 화면 읽기 프로그램에 알린다", () => {
  it.each(SLUGS)("%s", (slug) => {
    const src = read(slug, "Client.tsx");
    expect(src).toContain("aria-pressed={scenarioId === s.id && !customMode}");
    expect(src).toContain("aria-pressed={customMode}");
    // 세금 가정 칸은 공용 부품이 여닫고 알린다 (2026-12-27)
    expect(src).toContain("<TaxAssumptions open={showAdvanced}");
    expect(readFileSync(resolve(process.cwd(), "src/components/calc/TaxAssumptions.tsx"), "utf8")).toContain("aria-expanded={open}");
  });
  it("다섯 계산기 모두 허브에 있다", () => {
    for (const slug of SLUGS) expect(BONUS_CALCS.some((c) => c.slug === slug), slug).toBe(true);
  });
});
