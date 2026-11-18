// R5 CALC2 (2026-11-18) — 접힌 FAQ 답변(닫힌 details, 기본 화면 높이 불변)의 사실 정정 고정.
// FAQ 답은 FAQPage JSON-LD 에도 같은 글로 나간다. 광고 위에 보이는 줄을 바꾼 커밋은 각자 따로 r5Calc2<주제>.test.ts 를 둔다
// (스윕에서 되돌릴 때 그 커밋만 깨끗이 빠지게).
import { describe, expect, it } from "vitest";
import { getCalculatorBySlug } from "@/lib/simpleCalculators";
import type { CalculatorDef } from "@/lib/simpleCalculators/types";

const calc = (slug: string): CalculatorDef => {
  const c = getCalculatorBySlug(slug);
  if (!c) throw new Error(`missing calculator ${slug}`);
  return c;
};
const faq = (slug: string, q: string) => {
  const hit = calc(slug).faqs?.find((f) => f.q === q);
  if (!hit) throw new Error(`no faq ${slug} ${q}`);
  return hit.a;
};

describe("RL-26 T05c-4 — 배당 FAQ 2곳에 2026년 고배당기업 배당 분리과세(14~30%) (국세청 2026-03-09 보도자료)", () => {
  it("배당소득세 계산기: 구간 세율과 적용 기간(2029년 지급분, 2030년 5월 신고분까지)", () => {
    const a = faq("dividend-tax-quick", "배당금 2,000만원이 넘으면 어떻게 되나요?");
    expect(a).toContain("2026년 1월 1일 이후 받은 고배당기업 배당은 다음 해 5월 종합소득세 신고 때 분리과세 신청서를 내면");
    expect(a).toContain("2천만원 이하 14%, 3억원 이하 20%, 50억원 이하 25%, 초과 30%");
    expect(a).toContain("2029년에 받는 배당을 신고하는 2030년 5월 신고분까지 한시 적용");
    // 사업연도 기준으로 읽히던 옛 괄호('2029년 배당분까지')는 쓰지 않는다
    expect(a).not.toContain("2029년 배당분까지");
  });
  it("배당 수익률 계산기: 신청하면 14~30% 분리과세", () => {
    const a = faq("dividend-yield-quick", "배당을 많이 받으면 종합소득세 신고를 해야 하나요?");
    expect(a).toContain("2026년 1월 1일 이후 받은 고배당기업 배당은 다음 해 5월 신고 때 분리과세 신청서를 내면 14~30% 세율로 따로 과세받을 수 있습니다(국세청 2026년 3월 9일 보도자료).");
  });
});

describe("RL-26 T05c-2 — 부업 순수입 FAQ2 는 compute 와 같은 8단계 기본세율(6~45%)", () => {
  it("단순 세율 표현이 없다", () => {
    const a = faq("side-business-net", "이 계산기 세금이 실제와 다른 이유는 무엇인가요?");
    expect(a).toContain("부업 소득만 떼어 기본세율(6~45%)을 적용하지만");
    expect(a).not.toContain("단순 세율");
  });
});

describe("RL-26 T05a/T05b-4 — 실손보험 청구 가능액 접힌 FAQ 2곳 (금융위원회 2024-06-07·2026-05-06 보도자료)", () => {
  it("세대 차이: 4세대 급여 20%·비급여 30%, 2026년 5월 6일 5세대 비중증 자기부담률 50%", () => {
    const c = calc("medical-expense-coverage");
    const a = c.faqs?.[0]?.a ?? "";
    expect(a).toContain("4세대(2021년 7월~)는 급여 20%·비급여 30%를 본인이 내고");
    expect(a).toContain("2026년 5월 6일 나온 5세대는 비급여를 중증·비중증으로 나누고 비중증 자기부담률을 50%로 높였습니다.");
    expect(a).not.toContain("절대 해지하지 말고");
  });
  it("4세대 비급여 보험료 할인·할증: 0원 약 5% 할인, 100만원 미만 유지, +100/200/300%", () => {
    const a = faq("medical-expense-coverage", "실손보험 청구를 안 하면 보험료가 안 오르나요?");
    expect(a).toContain("0원이면 약 5% 할인(보험사별 상이), 100만원 미만은 유지, 100만~150만원 +100%, 150만~300만원 +200%, 300만원 이상 +300% 할증입니다(2024년 7월~).");
    expect(a).not.toContain("50~100% 할증");
    expect(a).not.toContain("매 5년 갱신");
  });
});

describe("RL-26 T05a/T05b-5 — 결혼 평균 비용 접힌 FAQ1 은 출처 없는 결혼정보회사 조사 대신 계산기 기본값 예시", () => {
  it("기본값 2억 3,500만원 중 신혼집 약 85% (= 계산 결과)", () => {
    const c = calc("wedding-cost-quick");
    const a = faq("wedding-cost-quick", "결혼 비용에서 가장 큰 비중을 차지하는 것은 무엇인가요?");
    expect(a).toContain("총 2억 3,500만원 가운데 신혼집이 약 85%를 차지합니다.");
    expect(a).not.toContain("결혼정보회사");
    const d = Object.fromEntries(c.fields.map((f) => [f.name, f.defaultValue])) as Record<string, number>;
    expect(c.compute(d).primary.value).toBe(235_000_000);
    expect(Math.round((d.home / 235_000_000) * 100)).toBe(85);
  });
});

describe("RL-26 T05b-8 — 일급 계산기 접힌 FAQ1 의 연 근무일수는 공휴일 표(koreanHolidays.ts)와 같은 값, 연도별", () => {
  it("2026년 245일(평일 공휴일 16일)·2027년 246일(15일), 연차 15일을 다 쓰면 2026년 230일", async () => {
    const { countWorkdays } = await import("@/lib/koreanHolidays");
    const y = (year: number) => countWorkdays(new Date(Date.UTC(year, 0, 1)), new Date(Date.UTC(year, 11, 31)));
    const r26 = y(2026);
    const r27 = y(2027);
    expect([r26.workdays, r26.holidaysExcluded, r27.workdays, r27.holidaysExcluded]).toEqual([245, 16, 246, 15]);
    const a = faq("daily-pay", "연 근무일수는 보통 며칠로 잡나요?");
    expect(a).toContain(`2026년 ${r26.workdays}일(${r26.holidaysExcluded}일 — 6월 3일 지방선거일과 노동절·제헌절 포함), 2027년 ${r27.workdays}일(${r27.holidaysExcluded}일)`);
    expect(a).toContain(`연차 15일을 모두 쓰면 2026년 기준 ${r26.workdays - 15}일`);
    expect(a).not.toContain("올해");
    expect(a).not.toContain("240일대 후반");
  });
});

describe("N2-simple-calc-02 4단계(simple-calc-b03-F05) — 더치페이 FAQ2 예시 숫자 = 계산 결과", () => {
  it("12만원 ÷ 7명 = 17,143원(반올림)", () => {
    const a = faq("split-bill", "1인당 금액에 소수점이 생기면 어떻게 처리하나요?");
    expect(a).toContain("12만원을 7명이 나누면 17,143원이지만");
    expect(calc("split-bill").compute({ total: 120000, people: 7 }).primary.value).toBe(17143);
  });
});

describe("RL-29 남은 조각 — 전기료 추정 FAQ3 여름 누진 구간은 요금표의 상시 하계 구간 (한전 사이버지점 주택용 저압 요금표)", () => {
  it("7월 1일~8월 31일 300kWh 이하·301~450kWh·450kWh 초과, 계산기 미반영", () => {
    const a = faq("electricity-bill", "여름철 전기요금 할인 제도가 있나요?");
    expect(a).toContain("7월 1일부터 8월 31일까지 누진 구간을 300kWh 이하·301~450kWh·450kWh 초과로 넓혀");
    expect(a).toContain("이 계산기는 여름 구간 확대를 반영하지 않습니다.");
    expect(a).not.toContain("한시적으로");
  });
});

describe("N2-simple-calc-06 2단계(simple-calc-b06-F03) — 짐 보관 예산 FAQ 산식에 3개월 곱셈", () => {
  it("360,000원 × 3개월 = 1,080,000원 + 운송비 300,000원 = 1,380,000원 (= 계산 결과), publishedAt 은 define() 고정값 그대로", () => {
    const c = calc("storage-unit-cost");
    const a = faq("storage-unit-cost", "짐 보관 예산은 얼마나 잡아야 하나요?");
    expect(a).toContain("월 임대료 합계 360,000원에 3개월을 곱한 1,080,000원과 운송비 300,000원을 더해 총 보관 예산이 1,380,000원입니다.");
    const d = Object.fromEntries(c.fields.map((f) => [f.name, f.defaultValue])) as Record<string, number>;
    expect(c.compute(d).primary.value).toBe(1_380_000);
    expect(c.publishedAt).toBe("2026-09-10");
  });
});

describe("N2-lib-07 2·4단계 — 접힌 FAQ: 비과세종합저축 가입 대상(기초연금 수급자), 배당 도구의 고배당 분리과세 특례", () => {
  it("이자소득세 계산기 FAQ2: 2026년부터 비과세종합저축은 기초연금 수급자 등 (조특법 제88조의2, 법률 제21223호)", () => {
    const a = faq("interest-tax-quick", "세금을 덜 내는 예금 상품이 있나요?");
    expect(a).toContain("기초연금 수급자 등이 가입하는 비과세종합저축");
    expect(a).not.toContain("만 65세 이상 등이");
  });
  it("배당소득세 도구 FAQ: 조특법 제104조의27 고배당기업 분리과세 14~30%, 계산기 미반영 — 구간 문턱·ETF 는 적지 않는다", async () => {
    const { getToolContent } = await import("@/lib/toolContent");
    const t = getToolContent("/tools/finance/dividend-tax");
    const item = t?.faqs?.find((f) => f.question === "종합과세 대상이 되면 세금이 갑자기 크게 늘어나나요?");
    const a = item?.answer ?? "";
    expect(a).toContain("요건을 갖춘 고배당 상장기업(코넥스 제외)의 배당은 신청하면 다른 금융소득과 합산하지 않고 14~30% 세율로 따로 과세받을 수 있습니다(조세특례제한법 제104조의27, 2028년 12월 31일이 속하는 사업연도까지 발생한 배당).");
    expect(a).toContain("이 계산기는 이 특례를 반영하지 않으므로");
    expect(a).not.toContain("50억");
    expect(a).not.toContain("ETF");
    expect(t?.faqs?.length).toBe(5);
  });
});

describe("RL-50 T20c C1 — 양도세 간편 계산 접힌 FAQ: 조정대상지역 두 주택이면 종전 주택 처분 기한 2년 (대통령령 제36737호)", () => {
  it("2026-10-01 시행, 8/4 이후 취득분·10/1 이후 양도분, 8/3 이전 취득·계약금은 3년 유지", () => {
    const a = faq("real-estate-capital-gains-quick", "2주택자도 비과세 받을 방법이 있나요?");
    expect(a).toContain("신규 주택을 취득한 날 종전 주택과 신규 주택이 모두 조정대상지역에 있으면 이 기한이 신규 주택 취득일부터 2년입니다.");
    expect(a).toContain("2026년 8월 4일 이후 신규 주택을 취득하고 10월 1일 이후 종전 주택을 파는 경우부터 적용하며");
    expect(a).toContain("8월 3일 이전에 취득했거나 매매계약을 맺고 계약금을 낸 사실이 증명서류로 확인되면 3년이 유지됩니다.");
  });
});
