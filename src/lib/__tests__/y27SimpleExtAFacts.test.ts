// 2026-12-25 — enrichments-ext-a.ts 사실 정정 고정: 본문이 말하는 숫자·결과 이름·다음 계산기 설명이 실제와 같은지 본다.
import { describe, expect, it } from "vitest";
import { defaultInputsOf, getCalculatorBySlug } from "@/lib/simpleCalculators";

const calc = (slug: string) => {
  const c = getCalculatorBySlug(slug);
  if (!c) throw new Error(`missing calculator ${slug}`);
  return c;
};
const won = (n: number) => n.toLocaleString("ko-KR");
const run = (slug: string, over: Record<string, number> = {}) => {
  const c = calc(slug);
  return c.compute({ ...defaultInputsOf(c), ...over });
};
const allText = (slug: string) => {
  const c = calc(slug);
  return [c.explanation, c.details, ...(c.faqs ?? []).flatMap((f) => [f.q, f.a]), ...(c.caveats ?? []), ...(c.sources ?? []).map((s) => s.title)].join("\n");
};

describe("접힌 답의 예시 금액 = 계산 결과", () => {
  it("대출 총 이자 10년·30년, 100%를 넘는 금리 약 5.3%", () => {
    const text = allText("loan-total-interest");
    expect(text).toContain(`10년 ${won(run("loan-total-interest", { years: 10 }).primary.value)}원에서 30년 ${won(run("loan-total-interest").primary.value)}원`);
    expect(run("loan-total-interest", { rate: 5.29 }).secondary![0].value).toBeLessThan(100);
    expect(run("loan-total-interest", { rate: 5.35 }).secondary![0].value).toBeGreaterThan(100);
    expect(text).not.toContain("기하급수");
  });
  it("원금균등과 원리금균등 총 이자", () => {
    const equalPrincipal = run("level-principal-payment").secondary![1].value;
    const equalPayment = run("loan-monthly-payment").secondary![1].value;
    expect(allText("level-principal-payment")).toContain(`원금균등 ${won(equalPrincipal)}원, 원리금균등 ${won(equalPayment)}원`);
    expect(Math.round((equalPayment - equalPrincipal) / 10_000)).toBe(133);
  });
  it("물가 2%·20년 실질 가치", () => {
    const r = run("inflation-impact-quick", { inflation: 2 });
    expect(allText("inflation-impact-quick")).toContain(`${won(r.primary.value)}원으로 구매력이 ${r.secondary![0].value.toFixed(2)}%`);
  });
  it("72의 법칙 정확한 값 10.24년", () => {
    expect((Math.log(2) / Math.log(1.07)).toFixed(2)).toBe("10.24");
    expect(allText("rule-of-72-quick")).toContain("10.24년");
  });
});

describe("본문이 부르는 결과 이름·연결 계산기가 실제와 같다", () => {
  it("저축 목표 결과 이름", () => {
    expect(run("savings-goal-time").primary.label).toBe("예상 달성 기간");
    expect(calc("savings-goal-time").details).toContain("예상 달성 기간 6.98년, 납입 개월수 84개월");
  });
  it("없는 기능(전세 보증료·카드사 구간·환율 입력)을 약속하지 않는다", () => {
    expect(allText("bullet-loan")).not.toContain("보증료까지 포함한 비용");
    expect(allText("monthly-installment")).not.toContain("구간을 반영한 계산");
    expect(allText("stock-capital-gains-quick")).not.toContain("시점 환율과 필요경비까지 넣어");
    expect(allText("daily-pay")).toContain("통상임금 계산기(/calc/ordinary-wage)");
  });
});

describe("공표 통계·제도", () => {
  it("2025년 생명표 (국가데이터처 2026-12-09)", () => {
    const text = allText("fire-target");
    expect(text).toContain("남녀 전체 84.0년, 남자 81.2년, 여자 86.9년");
    expect(text).not.toMatch(/2024년 생명표|23\.7년|28\.4년/);
  });
  it("소비자물가지수 기준연도 2025년 (KOSIS)", () => {
    expect(allText("inflation-impact-quick")).not.toContain("2020=100");
  });
  it("2026년 국내주식 매도 세금은 코스피·코스닥 모두 0.2%", () => {
    expect(calc("stock-pl-quick").caveats?.[0]).toContain("모두 매도금액의 0.2%");
    expect(run("stock-pl-quick").secondary![1].value * 0.002).toBe(12_000);
  });
  it("개인투자용 국채 3년물은 분리과세가 없다 (재정경제부 2026-03-30)", () => {
    expect(allText("bond-yield-quick")).toContain("3년물은 분리과세 혜택이 없습니다");
  });
});
