// 도구 묶음 1 (2026-12-25) — 기준금리 3.25%·가정 설명·영업일 메타가 실제 동작과 맞는지 고정
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { CURRENT_RATES_YEAR } from "@/config/currentRates";
import { EMBED_WIDGETS } from "@/app/embed/widgets";
import { metadata as embedMetadata } from "@/app/embed/page";
import { moveEventsIntoPeriod, runCareerSimulation, type CareerEvent } from "@/lib/careerPlanner";
import { metadata as workDaysMetadata } from "@/app/tools/date/work-days/page";

const read = (file: string) => readFileSync(resolve(process.cwd(), file), "utf8").replace(/\r\n/g, "\n");

const monthlyPayment = (principal: number, annualRate: number, months: number) => {
  const r = annualRate / 100 / 12;
  return (principal * r) / (1 - (1 + r) ** -months);
};
const totalInterest = (principal: number, annualRate: number, months: number) =>
  monthlyPayment(principal, annualRate, months) * months - principal;

describe("기준금리 3.25% (한국은행 2026-11-26)", () => {
  it("/home-loan 은 11월 26일 결정과 그 발표 주소를 적는다", () => {
    const src = read("src/app/home-loan/page.tsx");
    expect(src).toContain("기준금리 3.25%와 내 대출금리는");
    expect(src).toContain("2026년 11월 26일 기준금리를");
    expect(src).toContain("nttId=11067084");
    expect(src).not.toContain("기준금리 3.00%");
  });

  it("/savings-interest-2026 은 출처 없는 은행별 금리 범위를 적지 않는다", () => {
    const src = read("src/app/savings-interest-2026/page.tsx");
    for (const old of ["3.0~4.5%", "5~6% 적금", "(연 3~4%)", "(연 4~5%)", "현재 연 3.00%"]) {
      expect(src).not.toContain(old);
    }
  });
});

describe("/car-loan 설명과 계산의 일치", () => {
  const src = read("src/app/car-loan/page.tsx");

  it("FAQ 예시 금액이 원리금균등 공식과 맞는다", () => {
    expect(Math.round(monthlyPayment(30_000_000, 5.5, 60) / 10_000)).toBe(57);
    expect(Math.round(totalInterest(30_000_000, 5.5, 60) / 10_000)).toBe(438);
    expect(Math.round(totalInterest(10_000_000, 5.5, 60) / 10_000)).toBe(146);
    expect(
      Math.round((totalInterest(30_000_000, 6.5, 60) - totalInterest(30_000_000, 5.5, 60)) / 10_000),
    ).toBe(84);
    for (const text of ["약 57만원", "약 438만원", "약 146만원", "약 84만원"]) expect(src).toContain(text);
  });

  it("선수금 없이 전액 할부로 계산한다고 밝히고, 결과에 영향 없는 할부 기간을 권하지 않는다", () => {
    expect(src).toContain("선수금 없이 차량 가격 전액을 할부로");
    expect(src).not.toContain("할부 기간을 늘려보세요");
  });
});

describe("/embed 문구의 연도", () => {
  it("설명의 연봉 연도는 현행 요율 연도를 따른다", () => {
    expect(String(embedMetadata.description)).toContain(`${CURRENT_RATES_YEAR} 연봉 실수령액`);
  });

  it("DSR 위젯 코드는 연도를 박지 않는다 (블로그에 붙이면 못 고친다)", () => {
    const dsr = EMBED_WIDGETS.filter((widget) => JSON.stringify(widget).includes("DSR 대출 한도 계산기"));
    expect(dsr.length).toBeGreaterThan(0);
    expect(JSON.stringify(dsr)).not.toContain("2026 DSR");
  });
});

describe("/tools/date/work-days 메타", () => {
  it("공휴일도 뺀다고 적는다 — 계산기 동작과 같다", () => {
    expect(String(workDaysMetadata.description)).toContain("주말과 2026~2027년 공휴일을 뺀");
    expect(String(workDaysMetadata.description)).not.toContain("주말(토·일)을 제외한");
  });
});

describe("/pro/career-planner 기간을 줄일 때", () => {
  it("범위를 벗어난 이벤트를 마지막 해로 옮긴다", () => {
    const events: CareerEvent[] = [
      { year: 2, type: "job_change", description: "이직", newSalary: 60_000_000 },
      { year: 9, type: "job_change", description: "늦은 이직", newSalary: 70_000_000 },
    ];
    const moved = moveEventsIntoPeriod(events, 5);
    expect(moved.map((event) => event.year)).toEqual([2, 4]);
    expect(events[1].year).toBe(9);

    // 옮긴 이벤트가 마지막 해 계산에 실제로 들어간다
    const rows = runCareerSimulation({
      currentAge: 30, simulationYears: 5, initialSalary: 50_000_000, initialAssets: 0,
      baseSalaryIncreasePercent: 0, inflationPercent: 0, investmentReturnPercent: 0, events: moved,
    });
    expect(rows.at(-1)!.salary).toBe(70_000_000);
    expect(rows.at(-1)!.eventDescription).toBe("늦은 이직");
  });
});
