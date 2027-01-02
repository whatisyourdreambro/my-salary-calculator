// 2026-12-25 — 간이 계산기 설명(enrichments.ts)의 2027년 개정법 안내와 사실 정정 회귀 가드.
// 근거: 소득세법 제104조 제8항·부칙 제14조(법률 제22151호), 조세특례제한법 제95조의2·부칙 제55조(제22152호),
// 종합부동산세법 제8조(제22153호) — 모두 2026-12-22 공포, 2027-01-01 시행.
import { describe, expect, it } from "vitest";
import { getCalculatorBySlug } from "@/lib/simpleCalculators";

const calc = (slug: string) => getCalculatorBySlug(slug)!;
const faq = (slug: string, start: string) => {
  const hit = calc(slug).faqs?.find((f) => f.q.startsWith(start));
  if (!hit) throw new Error(`no faq ${slug} ${start}`);
  return hit.a;
};

describe("월세 세액공제 — 낸 해에 따라 한도가 다르다", () => {
  it("2026년에 낸 월세 1,000만원, 2027년부터 1,400만원, 청년 17%", () => {
    const a = faq("monthly-rent-tax-credit-quick", "월세 100만원이면");
    expect(a).toContain("2026년에 낸 월세(2027년 초 연말정산) 기준");
    expect(a).toContain("2027년 1월 1일 이후 낸 월세부터는 한도가 1,400만원");
    expect(a).toContain(`${(Math.min(12_000_000, 14_000_000) * 0.17).toLocaleString("ko-KR")}원`);
    expect(a).toContain("2027~2029년에 낸 월세");
    // 계산은 2026년에 낸 월세 기준 그대로
    expect(calc("monthly-rent-tax-credit-quick").compute({ monthly: 1_000_000 }).primary.value).toBe(1_700_000);
  });
  it("본인 명의 계약·세대주만 된다고 하지 않는다", () => {
    expect(calc("monthly-rent-tax-credit-quick").explanation).not.toMatch(/본인 명의|세대주/);
    expect(faq("monthly-rent-tax-credit-quick", "주거형태별")).toContain("세대원도 가능");
    // 한도 1,000만원은 2026년에 낸 월세의 것 — 설명은 메타에도 쓰이므로 연도를 함께 적는다
    expect(calc("monthly-rent-tax-credit-quick").explanation).toContain("2026년에 낸 월세의 15~17%(연 1,000만원 한도");
  });
});

describe("부동산 세금 — 2027년 개정법", () => {
  it("양도세: 기본 중과율과 2027·2028년 완화율, 2027년에 신고하는 2026년 양도분", () => {
    const a = faq("real-estate-capital-gains-quick", "2주택자도 비과세");
    expect(a).toContain("2주택 20%p, 3주택 이상 30%p");
    expect(a).toContain("2027년 양도분에 5%p·10%p, 2028년 양도분에 10%p·15%p");
    expect(a).toContain("2027년 1월 1일 이후 양도세를 신고하면 5%p·10%p");
    expect(a).toContain("대상 주택은 시행령에서 정합니다.");
  });
  it("종부세: 2026년분 기준을 밝히고 2027년분 공제는 접힌 답에서만 안내한다", () => {
    const c = calc("comprehensive-property-tax-quick");
    expect(c.explanation).toContain("2026년 기준 1주택자 기본공제 12억, 다주택자 9억");
    expect(c.explanation).not.toMatch(/부가세|현행/);
    expect(c.details).toContain("과세표준은 180,000,000원");
    const a = faq("comprehensive-property-tax-quick", "1주택자도 종부세");
    expect(a).toContain("11억원에서 12억원으로");
    expect(a).toContain("실거주 14억원, 비거주 12억원");
    expect(a).toContain("70~100% 범위에서 시행령으로");
    // 납세의무 기준(제7조)은 비거주자도 14억원, 공제액(제8조)만 거주 여부로 갈린다
    expect(a).toContain("공시가격이 14억원을 넘는 1세대 1주택자가 냅니다");
    expect(faq("comprehensive-property-tax-quick", "종부세 합산배제")).not.toContain("매년 별도 신청");
  });
});

describe("부동산 세금 — 한시 규정과 새 공제 (검토 보강)", () => {
  it("양도세: 10년 거주 1주택 기본공제 2,500만원은 2027년 양도분부터 (소득세법 제103조 제1항 단서)", () => {
    const a = faq("real-estate-capital-gains-quick", "1세대 1주택 비과세");
    expect(a).toContain("2027년 1월 1일 이후 파는 경우");
    expect(a).toContain("연 2,500만원");
  });
  // 2027-01-02: 지방세법(법률 제22177호, 2026-12-31 공포)이 특례세율을 2029년 12월 31일까지 성립한 납세의무로 늘렸다. 시행령 제109조의 43~45% 는 2026년도분까지 그대로다
  it("재산세: 특례세율은 2029년분까지, 43~45% 비율은 2026년분까지라고 나누어 적는다", () => {
    const a = faq("property-tax-quick", "1주택자 재산세 감면");
    expect(a).toContain("특례세율은 2026년 12월 31일 공포된 지방세법으로 2029년분까지 이어집니다(제111조의2)");
    expect(a).toContain("43~45% 비율은 2026년분까지만 정해져");
    expect(a).not.toMatch(/행정안전위원회|개정안|보도에 따르면/);
  });
});

describe("설명과 실제 계산이 같다", () => {
  it("대출 갈아타기 공식은 이자 차이만 적는다 (수수료는 빼지 않는다)", () => {
    const c = calc("loan-refinance-savings");
    expect(c.formula).toBe("절감액 = 기존 잔여 이자 - 신규 잔여 이자\n월 절감 = 절감액 ÷ 잔여 개월 수");
    expect(c.explanation).not.toContain("0.5%p");
    expect(faq("loan-refinance-savings", "대환할 때 만기를")).not.toContain("30년 → 30년");
  });
  it("자동차보험 공식은 차량가 × 2.5% × 연령요율(1.0~1.6)", () => {
    const c = calc("auto-insurance-quick");
    expect(c.formula).toBe("연 보험료 = 차량가 × 2.5% × 연령요율(1.0~1.6)");
    const at = (age: number) => c.compute({ carPrice: 10_000_000, age }).primary.value;
    expect([at(25), at(29), at(35), at(50)]).toEqual([400_000, 325_000, 250_000, 275_000]);
  });
});
