// R5 AFTERADS (2026-11-18, RL-30 재착지 — 10월 f68e4d01f·dcc7fa586·6e2fff31c·df8b0b4f9 의 광고 아래 부분)
// 법인세 신구 세율표·전기요금표·BMI 6단계표와 세금·급여 간이 계산기의 상시 링크 줄. 표 수치는 같은 쪽 계산기 compute 와 같다.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

const nav = vi.hoisted(() => ({ pathname: null as string | null }));
vi.mock("next/navigation", () => ({ usePathname: () => nav.pathname }));

import CalcAfterAdsLink from "@/components/CalcAfterAdsLink";
import LinksView from "@/components/calc-after/LinksView";
import { CALC_AFTER_ADS_FACTS, CALC_AFTER_ADS_LINKS, calcAfterAdsFactsFor, calcAfterAdsLinkFor } from "@/components/calc-after/all";
import { getCalculatorBySlug } from "@/lib/simpleCalculators";
import { MINIMUM_WAGE_2027 } from "@/config/minimumWage";

const render = (pathname: string) => {
  nav.pathname = pathname;
  const links = calcAfterAdsLinkFor(pathname), facts = calcAfterAdsFactsFor(pathname);
  // 글이 있는 쪽은 자기 글만 next/dynamic 으로 받는다 — 여기서는 같은 그림(LinksView)에 글을 바로 넣어 본다
  return renderToStaticMarkup(links || facts ? createElement(LinksView, { links, facts }) : createElement(CalcAfterAdsLink));
};
const compute = (slug: string) => getCalculatorBySlug(slug)!.compute;

describe("공식 기준표 (RL-30)", () => {
  it("전기요금표는 compute 와 같은 기본요금·단가이고 기금 2.7%·하계 300/450kWh 를 밝힌다", () => {
    const facts = CALC_AFTER_ADS_FACTS.get("/calc/electricity-bill")!;
    expect(facts.rows).toEqual([
      ["200kWh 이하", "910", "120.0"],
      ["201~400kWh", "1,600", "214.6"],
      ["400kWh 초과", "7,300", "307.3"],
    ]);
    const c = compute("electricity-bill");
    expect(c({ kwh: 200 }).primary.value).toBe(Math.round((200 * 120 + 910) * 1.127));
    expect(c({ kwh: 400 }).primary.value).toBe(Math.round((24000 + 200 * 214.6 + 1600) * 1.127));
    expect(c({ kwh: 401 }).primary.value).toBe(Math.round((24000 + 42920 + 307.3 + 7300) * 1.127));
    expect(facts.note).toContain("2.7%");
    expect(facts.note).toContain("300kWh·450kWh");
    expect(facts.source.label).toContain("2026년 10월 15일 기준");
  });

  it("BMI 표는 질병관리청 6단계이고 계산기 판정 경계와 같다", () => {
    const facts = CALC_AFTER_ADS_FACTS.get("/calc/bmi-quick")!;
    expect(facts.rows.map((r) => r[1])).toEqual(["18.5 미만", "18.5~22.9", "23.0~24.9", "25.0~29.9", "30.0~34.9", "35.0 이상"]);
    const label = (bmi: number) => compute("bmi-quick")({ weight: bmi, height: 100 }).secondary?.[0]?.label ?? "";
    expect(label(18.4)).toContain("저체중");
    expect(label(18.5)).toContain("정상");
    expect(label(23)).toContain("과체중");
    expect(label(29.9)).toBe("판정: 1단계 비만");
    expect(label(30)).toBe("판정: 2단계 비만");
    expect(label(34.9)).toBe("판정: 2단계 비만");
    expect(label(35)).toContain("고도");
  });

  it("법인세표의 2026년 이후 개시 열은 계산기 compute 의 구간 한계세율과 같고, 2023~2025년 개시 열은 9·19·21·24%", () => {
    const facts = CALC_AFTER_ADS_FACTS.get("/calc/corporate-tax-quick")!;
    expect(facts.columns).toEqual(["과세표준", "2023~2025년 개시", "2026년 이후 개시"]);
    const c = compute("corporate-tax-quick");
    const marginal = (base: number) => Math.round(((c({ base: base + 1000000 }).primary.value - c({ base }).primary.value) / 1000000) * 100);
    expect([marginal(100000000), marginal(1000000000), marginal(100000000000), marginal(400000000000)]).toEqual([10, 20, 22, 25]);
    expect(facts.rows.map((r) => r[2])).toEqual(["10%", "20%", "22%", "25%"]);
    expect(facts.rows.map((r) => r[1])).toEqual(["9%", "19%", "21%", "24%"]);
    // 누진공제: 2억×10%p, +200억×2%p, +3,000억×3%p
    expect(facts.note).toContain("2,000만원·4억 2,000만원·94억 2,000만원");
    expect(c({ base: 20_000_000_000 }).primary.value).toBe(20_000_000_000 * 0.2 - 20_000_000);
    expect(c({ base: 300_000_000_000 }).primary.value).toBe(300_000_000_000 * 0.22 - 420_000_000);
  });

  it("중소기업 취업자 감면표는 조세특례제한법 제30조 제1항(법률 제22152호, 2026-12-22 공포) 제1호·제2호의 권역별 기간·율과 같다", () => {
    const facts = CALC_AFTER_ADS_FACTS.get("/calc/smb-income-tax-break")!;
    expect(facts.title).toBe("2027년 소득부터 적용되는 권역별 감면"); // 부칙 제12조 — 2026년 소득에는 이 표를 쓰지 않는다
    expect(facts.columns).toEqual(["사업장 권역", "청년", "60세 이상·장애인·경력단절"]);
    expect(facts.rows).toEqual([
      ["1권역", "90%, 5년", "70%, 3년"], // 각 호 가목
      ["2권역", "90%, 6년", "75%, 3년"], // 나목
      ["3권역", "90%, 7년", "80%, 3년"], // 다목
      ["4권역", "90%, 10년", "90%, 3년"], // 라목
    ]);
    expect(facts.note).toContain("과세기간당 200만원");
    expect(facts.note).toContain("2029년 12월 31일까지 취업한 사람");
    // 권역은 행정안전부고시 제2026-66호 별표(재정경제부 「2027년부터 이렇게 달라집니다」 17쪽) — 시·군은 글의 표가 보인다(y27RegionTier.test.ts)
    expect(facts.note).toContain("어느 시·군이 몇 권역인지는 위 '회사가 있는 곳은 몇 권역인가요' 표에 있습니다.");
  });

  it("기준표는 서버 HTML 에 table 로 들어가고 법인세 쪽은 표 다음에 링크 한 줄", () => {
    const html = render("/calc/electricity-bill");
    expect(html).toContain('data-msy-module="calc-after-ads-facts"');
    expect(html).toContain("<table");
    expect(html).toContain(">307.3</td>");
    const corp = render("/calc/corporate-tax-quick");
    expect(corp.indexOf("<table")).toBeLessThan(corp.indexOf('href="/tax-changes-2026"'));
    expect(corp).toContain("2023~2025년 개시 사업연도");
  });
});

describe("세금·급여 간이 계산기 상시 링크 줄 (RL-30)", () => {
  const EXPECT: Record<string, string[]> = {
    "/calc/corporate-tax-quick": ["/tax-changes-2026"],
    "/calc/dividend-tax-quick": ["/tax-reform-2026#already-2026"], // 2026-12-27: 가리키는 구역이 쪽 아래로 내려가 바로 간다
    "/calc/registration-tax-quick": ["/tools/real-estate/acquisition-tax"],
    "/calc/employee-cost-quick": ["/social-insurance-rates-2027"],
    "/calc/hourly-to-yearly": ["/minimum-wage-2027"],
    "/calc/parental-leave-household-gap": ["/parental-leave"],
    "/calc/medical-expense-coverage": ["/medical-tax-credit-2026"],
  };

  it("경로별 대상 스냅숏(한 줄씩)", () => {
    for (const [from, hrefs] of Object.entries(EXPECT)) {
      expect((CALC_AFTER_ADS_LINKS.get(from) ?? []).map((i) => i.href), from).toEqual(hrefs);
      expect(render(from).match(/data-msy-module="calc-after-ads"/g), from).toHaveLength(1);
    }
  });

  // 처음에는 표결 전 정부안이라 뺐다. 2026-12-22 공포 뒤 중소기업 감면은 링크 줄이 아니라 기준표(CALC_AFTER_ADS_FACTS)로 넣었다.
  it("월세 한도·종부세·중소기업 감면·스트레스 DSR 쪽에는 상시 링크 줄이 없다", () => {
    for (const from of ["/calc/monthly-rent-tax-credit-quick", "/calc/comprehensive-property-tax-quick", "/calc/smb-income-tax-break", "/calc/dsr-quick"]) {
      expect(CALC_AFTER_ADS_LINKS.has(from), from).toBe(false);
    }
  });

  it("최저임금 줄은 src/config/minimumWage.ts 의 2027년 값과 같다", () => {
    const [item] = CALC_AFTER_ADS_LINKS.get("/calc/hourly-to-yearly")!;
    expect(item.before).toContain(`시급 ${MINIMUM_WAGE_2027.hourly.toLocaleString("ko-KR")}원`);
    expect(item.before).toContain(`월 ${MINIMUM_WAGE_2027.monthly.toLocaleString("ko-KR")}원`);
  });

  it("배당 줄은 2026년 1월 1일 이후 지급분·다음 해 5월 신고·14~30% 를 국세청 안내로 적는다", () => {
    const [item] = CALC_AFTER_ADS_LINKS.get("/calc/dividend-tax-quick")!;
    expect(item.before).toContain("2026년 1월 1일 이후 받은 고배당기업 배당");
    expect(item.before).toContain("다음 해 5월 종합소득세 신고 때 분리과세(14~30%)");
    expect(item.before).toContain("국세청");
  });
});
