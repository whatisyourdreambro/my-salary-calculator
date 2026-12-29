// bonus-01 (2026-12-25) — 성과급 허브·셀트리온·두산에너빌리티·내 집 마련 계산기 문구·입력 가드.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const read = (p: string) =>
  readFileSync(resolve(process.cwd(), "src/app/calc", p), "utf8").replace(/\s+/g, " ");
const tags = (src: string, tag: string) =>
  src.split(`<${tag} `).slice(1).map((s) => s.slice(0, s.indexOf("/>")));

const doosan = { page: read("doosan-enerbility-bonus/page.tsx"), client: read("doosan-enerbility-bonus/Client.tsx") };
const celltrion = { page: read("celltrion-bonus/page.tsx"), client: read("celltrion-bonus/Client.tsx") };
const home = { page: read("bonus-home-plan/page.tsx"), client: read("bonus-home-plan/Client.tsx") };

describe("두산에너빌리티", () => {
  it("2026 임단협은 12월 3일 부결 보도 기준이고, 지키지 못할 '즉시 반영' 약속이 없다", () => {
    expect(doosan.page).toContain("경남도민일보 2026-12-03");
    expect(doosan.page).not.toMatch(/9\/26|2026-09-26|즉시 (갱신|반영)/);
  });

  it("평가 배율 70~130%는 보도값이 아니라 계산기 가정이라고 적는다", () => {
    expect(doosan.client).toContain("배율 범위는 계산기 가정입니다.");
    expect(doosan.page).toContain("보도된 값이 아닌 계산기 가정");
  });

  it("삼성 OPI 를 기본급 기준이라고 쓰지 않는다", () => {
    expect(doosan.page).not.toContain("삼성 OPI처럼 개인별 '기본급의 N%'");
  });

  it("숫자 칸은 음수를 받지 않고, label 밖의 직접 입력 칸은 이름이 있다", () => {
    const inputs = tags(doosan.client, "NumberInput");
    expect(inputs).toHaveLength(1); // 연봉·기본급 칸은 공용 AmountField(음수 막기는 calcParts.test.ts)
    expect(tags(doosan.client, "AmountField")).toHaveLength(2);
    for (const t of inputs) expect(t).toContain("allowNegative={false}");
    expect(inputs.filter((t) => t.includes("aria-label="))).toHaveLength(1);
  });
});

describe("셀트리온", () => {
  it("보도에서 쓰는 이름 초과이익 성과급(PS)을 적고, '공식 명칭 없는'은 없다", () => {
    expect(celltrion.page).toContain("초과이익 성과급(PS)");
    expect(celltrion.page).not.toMatch(/공식 명칭(이 따로)? 없는/);
  });
});

describe.each([["셀트리온", celltrion.client], ["두산에너빌리티", doosan.client]])("%s 계산기 버튼", (_n, src) => {
  it("고른 버튼·펼친 상태를 화면 읽기 프로그램에 알린다", () => {
    expect(src).toContain("aria-pressed={scenarioId === s.id && !customMode}");
    expect(src).toContain("aria-pressed={customMode}");
    expect(src).toContain("<TaxAssumptions open={showAdvanced}");
  });
  it("4대보험이 들어간 비율을 실효세율이라 부르지 않는다", () => {
    expect(src).not.toContain("(실효세율 <strong>");
  });
});

describe("성과급으로 내 집 마련", () => {
  it("내부 통계 코드와 지키지 못한 갱신 약속을 화면에 쓰지 않는다", () => {
    expect(home.page).not.toContain("CLS {r.rOneClsId}");
    expect(home.page).not.toContain("매월 16일 이후 새 달 값으로 갱신");
  });
  it("음수가 뜻이 있는 칸만 allowNegative 를 켠다", () => {
    expect(home.client).toContain("allowNegative = false }");
    for (const id of ["bhp-custom-bonus", "bhp-savings"]) {
      expect(home.client).toContain(`id="${id}" inputMode="decimal" allowNegative={false}`);
    }
  });
});

describe("성과급 허브", () => {
  it("세금 FAQ 의 세율 연도는 요율 포인터를 따른다", () => {
    expect(read("bonus-calculators/page.tsx")).toContain("${CURRENT_RATES_YEAR}년 세율·요율을 사용합니다.");
  });
});
