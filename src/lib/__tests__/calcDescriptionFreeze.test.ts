// /calc/[slug] 메타 동결 게이트 (2026-09-12 리뷰 — SI-04 cdf3176 이 설명문을 고치며 description 2쪽이 바뀐 사건)
//
// 배경: calculatorSeoDescription(seoText.ts)은 description 이 60자 미만이면 '제목 — description. explanation' 을
// 155자로 잘라 meta description 으로 쓴다. 그래서 explanation 의 앞부분을 고치면 메타가 바뀐다 — 2026-10-09 까지의
// 메타 동결 기간에는 202쪽 전부가 동결 시점(01ce9fe)의 스냅샷과 byte 단위로 같아야 한다.
// 스냅샷(fixtures/calcDescriptions-2026-09-11.json)은 01ce9fe 의 src/ + tsconfig.json 을 격리 디렉터리에 풀어
// 같은 두 함수(calculatorSeoTitle·calculatorSeoDescription)로 뽑은 값이다. 스냅샷은 그때 빌드의 기록이라 다시 만들지 않는다 —
// 메타를 의도적으로 바꿀 때는 corrective fixture 에 슬러그와 이유(reason)를 더하고 아래 목록에도 적는다.
// 2026-10-03 승인된 사실·기능 정정 8개 슬러그/9개 필드만 별도 corrective fixture로 덮어쓴다.
// 원래 202개 baseline은 유지하고 나머지 메타 동결은 그대로 검사한다.
// 2026-11-15 RL-10: 10월에 운영자가 승인한 계산기 사실 정정(등록면허세·직원 인건비·재산세 납기·209시간)의 메타를 같은 fixture 에 더했다.
// 슬러그마다 reason 에 근거를 적고, 아래 목록·필드 수를 함께 올린다(동결 게이트는 그대로 — 목록 밖 슬러그가 바뀌면 실패).
import { describe, expect, it } from "vitest";
import { CURRENT_RATES_YEAR } from "@/config/currentRates";
import { allCalculators } from "@/lib/simpleCalculators";
import { calculatorSeoDescription, calculatorSeoTitle, SEO_DESCRIPTION_MIN } from "@/lib/simpleCalculators/seoText";
import snapshotJson from "./fixtures/calcDescriptions-2026-09-11.json";
import correctiveJson from "./fixtures/calcDescriptions-corrective-2026-10-03.json";

const snapshot = snapshotJson as Record<string, { title: string; description: string }>;
const corrective = correctiveJson as Record<string, { reason: string; title?: string; description?: string }>;
const correctiveSlugs = [
  "real-estate-flip-cost", "freelancer-yearly-quick", "corporate-tax-quick", "side-business-net",
  "currency-converter", "unit-converter-length", "education-cost-cumulative", "alimony-quick",
];
// RL-10 (2026-11-15) — 각 슬러그는 description 1필드만 바꾼다.
const rl10CorrectiveSlugs = ["registration-tax-quick", "employee-cost-quick", "property-tax-quick", "yearly-to-hourly", "weekly-pay"];
// R5 CALC2 (2026-11-18) — 사실 정정으로 explanation 앞부분(메타 재료)이 바뀌는 간이 계산기. 슬러그마다 description 1필드만 바꾸고,
// 슬러그 한 줄은 그 정정 커밋 하나가 채운다. '──' 줄은 바뀌지 않는 칸막이다 — 스윕 수리로 정정 커밋 하나를 되돌려도
// 다른 칸과 맞닿지 않아 충돌 없이 그 줄만 '빈칸'으로 돌아간다(fixture 의 해당 항목도 같은 커밋이 넣고 뺀다).
const r5Calc2CorrectiveSlugs: string[] = [
  // ── 실손보험 청구 가능액 (RL-26)
  "medical-expense-coverage",
  // ── 결혼 평균 비용 (RL-26)
  "wedding-cost-quick",
  // ── 일급 계산기 (RL-26)
  "daily-pay",
  // ── 실업급여 간편 계산기 (N2-simple-calc-02)
  "unemployment-benefit",
];
// 2026-12-25 — 설명이 없는 입력·기능을 약속하던 계산기. 슬러그마다 description 1필드만 바꾼다(근거는 fixture 의 reason).
const y27CorrectiveSlugs = [
  "real-estate-capital-gains-quick",
  "dividend-tax-quick",
  "vat-quick",
  "moving-cost-quick",
  "auto-insurance-quick",
  "life-insurance-needs",
  "travel-insurance-quick",
  "business-cashflow-runway",
  "childcare-fee",
  "comprehensive-property-tax-quick",
  "earned-income-tax-quick",
  "jeonse-loan-cost",
  "monthly-rent-tax-credit-quick",
  "savings-rate-after-raise",
];

// 2027-01-01 요율 전환 — 제목 끝 연도가 2027 로 바뀐다(설명 앞에 붙는 같은 제목도 함께). 2026년 규정으로 계산하는 5종만 2026 유지.
const STAY_2026 = ["income-tax-bracket-sim", "earned-income-tax-quick", "property-tax-quick", "comprehensive-property-tax-quick", "real-estate-capital-gains-quick"];
function withSwitchedYear(slug: string, meta: { title: string; description: string }) {
  if (!meta.title.endsWith(" 2026") || STAY_2026.includes(slug)) return meta;
  const title = meta.title.replace(/ 2026$/, " 2027");
  return { title, description: meta.description.replace(`${meta.title} — `, `${title} — `) };
}
// 2026-12-27 — 사람들이 검색창에 치는 이름으로 바꾸고 셈도 그 물음에 맞춘 계산기. 제목과 설명을 정의(seo)에 직접 적으므로
// 동결 스냅샷 대신 여기서 붙잡는다. {year} 는 계산에 쓰는 요율의 해(currentRates.ts)라 새해 전환과 함께 넘어간다.
const renamed1227: Record<string, string> = {
  "freelancer-yearly-quick": "3.3% 계산기: 프리랜서·알바 세금, 2027년부터 2.2%",
  "hourly-to-yearly": `시급 계산기 ${CURRENT_RATES_YEAR}: 알바 월급, 주휴수당, 3.3% 세금`,
  "unpaid-leave-budget": `월급 일할계산기 ${CURRENT_RATES_YEAR}: 입사·퇴사한 달, 무급휴가`,
  "night-shift-pay-quick": `야간수당 계산기 ${CURRENT_RATES_YEAR}: 월급·시급, 밤 10시~6시`,
  "overtime-pay-quick": `야근수당·시간외수당 계산기 ${CURRENT_RATES_YEAR}: 월급으로 계산`,
  "weekend-pay-quick": `휴일근무수당 계산기 ${CURRENT_RATES_YEAR}: 주말·공휴일 1.5배, 2배`,
  "daily-pay": `일당 계산기 ${CURRENT_RATES_YEAR}: 일용직 세금, 연봉 → 일당`,
  "severance-pay-quick": `퇴직금 계산기 ${CURRENT_RATES_YEAR}: 세금 떼고 받는 금액까지`,
  // 아래 둘은 2026년 요율과 2026년 간이세액표로 셈한다 — 셈을 바꾸는 커밋에서 제목의 해도 함께 바꾼다
  "employee-cost-quick": `인건비 계산기 ${CURRENT_RATES_YEAR}: 4대보험·퇴직금까지 회사 부담`,
  "earned-income-tax-quick": "근로소득세 계산기 2026: 간이세액표 월급별 세금",
};

describe("/calc 메타 — 01ce9fe 스냅샷 + 이유를 적은 정정 목록과 일치", () => {
  it("스냅샷과 레지스트리가 같은 202개 슬러그", () => {
    expect(allCalculators.length).toBe(202);
    expect(Object.keys(snapshot).sort()).toEqual(allCalculators.map((c) => c.slug).sort());
  });

  it("corrective fixture 는 10/3 의 8개 슬러그·9개 필드 + 그 뒤 목록(RL-10·R5·2026-12-25) 슬러그당 description 1필드만 바꾼다", () => {
    expect(Object.keys(corrective).sort()).toEqual([...correctiveSlugs, ...rl10CorrectiveSlugs, ...r5Calc2CorrectiveSlugs, ...y27CorrectiveSlugs].sort());
    let changedFields = 0;
    for (const [slug, correction] of Object.entries(corrective)) {
      expect(correction.reason.trim().length, slug).toBeGreaterThan(0);
      expect(Object.keys(correction).sort(), slug).toEqual(
        slug === "education-cost-cumulative" ? ["description", "reason", "title"] : ["description", "reason"],
      );
      for (const field of ["title", "description"] as const) {
        if (correction[field] === undefined) continue;
        expect(correction[field], `${slug} ${field}`).not.toBe(snapshot[slug][field]);
        changedFields += 1;
      }
    }
    expect(changedFields).toBe(9 + rl10CorrectiveSlugs.length + r5Calc2CorrectiveSlugs.length + y27CorrectiveSlugs.length);
  });

  it("202쪽 전부 원래 baseline + 정정 메타(corrective fixture)와 byte 단위로 같다", () => {
    const diffs: string[] = [];
    for (const calc of allCalculators) {
      if (renamed1227[calc.slug]) continue;
      const s = withSwitchedYear(calc.slug, { ...snapshot[calc.slug], ...corrective[calc.slug] });
      if (calculatorSeoTitle(calc) !== s.title) diffs.push(`${calc.slug} title`);
      if (calculatorSeoDescription(calc) !== s.description) {
        diffs.push(`${calc.slug} description: ${calculatorSeoDescription(calc)} !== ${s.description}`);
      }
    }
    expect(diffs).toEqual([]);
  });

  it("이름을 새로 지은 계산기: 제목은 34자, 설명은 60~126자 안이고 다른 계산기에는 직접 적은 제목이 없다", () => {
    expect(allCalculators.filter((c) => c.seo).map((c) => c.slug).sort()).toEqual(Object.keys(renamed1227).sort());
    for (const calc of allCalculators.filter((c) => c.seo)) {
      const title = calculatorSeoTitle(calc), description = calculatorSeoDescription(calc);
      expect(title).toBe(renamed1227[calc.slug]);
      expect([...title].length, title).toBeLessThanOrEqual(34);
      expect(description.length, calc.slug).toBeGreaterThanOrEqual(SEO_DESCRIPTION_MIN);
      expect(description.length, calc.slug).toBeLessThanOrEqual(126);
      // 카드에 쓰는 이름은 종전 이름보다 넓지 않다 — 다른 쪽에서 광고 위에 놓인다
      expect(calc.title.length, calc.slug).toBeLessThanOrEqual(12);
    }
  });

  it("동결 사건의 2쪽(yearly-to-hourly·weekly-pay)은 explanation 이 description 에 이어 붙는 경우다 (테스트가 공허하지 않음)", () => {
    for (const slug of ["yearly-to-hourly", "weekly-pay"]) {
      const calc = allCalculators.find((c) => c.slug === slug)!;
      expect(calc.description.length, slug).toBeLessThan(SEO_DESCRIPTION_MIN);
      // 01ce9fe baseline 은 옛 4.345주 문구 그대로 두고, RL-10(CS-23, 2026-11-15)이 corrective fixture 로 209 기준 메타를 덮어쓴다.
      expect(snapshot[slug].description, slug).toContain("4.345주(연 52주 ÷ 12개월)");
      expect(corrective[slug]?.description, slug).toContain("월 209시간");
      expect(corrective[slug]?.description, slug).not.toContain("4.345주(연 52주 ÷ 12개월)");
      expect(calculatorSeoDescription(calc), slug).not.toContain("4.345주(연 52주 ÷ 12개월)");
      // 잘려 들어가는 앞부분 — 여기를 고치면 메타가 바뀐다
      expect(calculatorSeoDescription(calc), slug).toContain((calc.explanation ?? "").slice(0, 40));
    }
  });
});
