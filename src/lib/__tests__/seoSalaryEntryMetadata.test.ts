import { describe, expect, it } from "vitest";
import { industriesData } from "@/data/industriesData";
import { regionsData, type RegionProfile } from "@/data/regionsData";
import { regionAverage } from "@/lib/regionAverage";
import { CURRENT_INSURANCE_RATES } from "@/config/currentRates";
import { calculateSalary2026 } from "@/lib/TaxLogic";
import { INSURANCE_RATES_2026 } from "@/lib/taxConstants2026";
import { getMonthlyNetEstimateManwon } from "@/lib/salaryMetadataEstimate";
import { generateMetadata as industryMetadata } from "@/app/industry/[slug]/page";
import { generateMetadata as regionMetadata } from "@/app/region/[slug]/page";

const entries = [
  ...industriesData.map((entry) => ({ kind: "industry", entry, metadata: industryMetadata })),
  ...regionsData.map((entry) => ({ kind: "region", entry, metadata: regionMetadata })),
];

describe("산업·지역 검색 설명과 연결된 연봉 계산의 정합성", () => {
  it.each(entries)("$kind/$entry.id: 동일 기본 조건의 세후 추정과 canonical을 제공한다", async ({ kind, entry, metadata }) => {
    const result = await metadata({ params: Promise.resolve({ slug: entry.id }) });
    // 지역 17곳은 국세청 평균, 업계·판교·여의도는 자체 추정 — 화면에 적힌 그 금액의 세후여야 한다
    const official = kind === "region" && regionAverage(entry as RegionProfile).official;
    const overall = kind === "region" ? regionAverage(entry as RegionProfile).manwon : entry.salary.overall!;
    // /salary/[amount] 기본값: 비과세 월 20만원, 본인 포함 부양가족 1명, 자녀 0명.
    const monthlyNet = Math.round(calculateSalary2026(overall * 10_000, 200_000, 1, 0).netPay / 10_000);
    expect(result.description).toContain(`월 실수령 추정 ${monthlyNet}만원`);
    expect(result.description).toContain(official ? "2025년 평균 연봉은" : "추정 평균 연봉");
    expect(result.description).toContain("본인 1명·자녀 0명·비과세 월 20만원 가정");
    expect(result.alternates?.canonical).toBe(`https://www.moneysalary.com/${kind}/${entry.id}`);
    expect(result.openGraph?.description).toBe(result.description);
    expect(result.twitter?.description).toBe(result.description);
    expect(result.title).toMatchObject({ absolute: expect.stringContaining(official ? "만원 — 2025년 " : "추정") });
  });

  it.each([
    [3_400, 253],
    [8_000, 537],
    [13_000, 807],
  ])("연봉 %i만원은 고정 83%% 공제율로 되돌아가지 않는다", (annualManwon, expectedMonthlyManwon) => {
    const net = (rates: typeof CURRENT_INSURANCE_RATES) =>
      Math.round(calculateSalary2026(annualManwon * 10_000, 200_000, 1, 0, rates).netPay / 10_000);
    // 위 표의 금액은 2026 요율 기준이다. 설명문은 현행 요율 포인터를 따르므로 연도 전환 뒤에는 그해 요율 값과 비교된다.
    expect(net(INSURANCE_RATES_2026)).toBe(expectedMonthlyManwon);
    expect(getMonthlyNetEstimateManwon(annualManwon)).toBe(net(CURRENT_INSURANCE_RATES)); // 엔진 기본값에 기대지 않고 포인터 요율을 직접 넘긴다
    expect(getMonthlyNetEstimateManwon(annualManwon)).not.toBe(Math.round(annualManwon / 12 * 0.83));
  });
});
