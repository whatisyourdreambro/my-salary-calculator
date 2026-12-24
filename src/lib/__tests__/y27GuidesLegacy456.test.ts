// 2026-12-25 생활 세금·투자 가이드 15편(legacy-rewrite-4·5·6)의 2027년 사실 고정 (guides-10).
// 근거: 소득세법 제37조·제46조의3·부칙(법률 제22151호), 조세특례제한법 제87조의7·제91조의29(법률 제22152호),
//       종합부동산세법 제8조(법률 제22153호), 연준 성명 2026-12-09,
//       현금영수증 미발급 신고 포상금 건당 25만원(국세기본법 시행령 2025-02-28 개정).
import { describe, expect, it } from "vitest";
import { koGuides } from "@/lib/guidesContent";

const body = (slug: string) => koGuides.find((g) => g.slug === slug)?.content ?? "";

const FACTS: Array<[slug: string, must: string[], mustNot: string[]]> = [
  ["cash-receipt-guide", ["대중교통 40%는 2026년까지", "(건당 25만원 한도 — 국세청)"], ["2028년 말까지 적용 연장", "건당 50만원", "연간 200만원"]],
  ["car-tax-annual-payment", ["(2027년 기준, 행정안전부·위택스)", "<strong>2027년 기준 5%</strong>", "신청 시기(2027년)", "전 주인이 승계 동의서를 내면 이어받습니다"], ["2026년 현재 5%", "연납이 승계되지 않으므로", "신규·이전 등록한 차량"]],
  ["real-estate-tax-comprehensive", ["2026년분까지 공시가격 12억원", "2027년분부터 실거주 1주택은 14억원", "2027년분부터는 70~100% 안에서 시행령"], ["12월 고지서를 받기 전에", "2026년 현재 동일"]],
  ["donation-tax-credit", ["2027년 기부분부터 지역별로 40% 또는 50%"], ["올해 연말정산 전체 전략"]],
  ["isa-account-guide", ["생산적금융 ISA</strong>(연 2,000만원·총 2억원, 3년 이상)", "공제 대상에 더합니다"], ["국회 통과 전의 정부안", "연 4,000만원", "정부 개편안이 통과되면", "추가 세액공제를 받습니다"]],
  ["bitcoin-halving-strategy", ["2029년 1월 1일 양도·대여분부터 시행", "2028년 12월 31일 시가 중 큰 금액", "3년 동안 이월"], ["2027년 1월 1일 양도", "2026년 12월 31일 시가", "올해 말까지", "사이클론"]],
  ["us-treasury-bond", ["4.00~4.25%"], ["3.75~4.00%", "2026년 현재 금리 국면"]],
  ["dollar-investment", ["2026년 말 연 1.5%"], ["초저금리 구조상", "원금 보장형 구조"]],
  ["reits-investment", ["전용계좌(1인 1계좌, 5,000만원 한도)", "2029년 말까지 발생하는 배당"], ["2026년 말까지 적용", "3년 이상 보유를 약정"]],
  ["ipo-strategy", ["20만원어치(공모가 2만원이면 10주)"], ["약 200주 상당 청약"]],
  ["pension-savings-fund", ["청년 IRP는 2027년부터 소득과 관계없이 16.5%"], ["2026년 현행 기준"]],
];

describe("생활 세금·투자 가이드 — 2027년 법 기준", () => {
  for (const [slug, must, mustNot] of FACTS) {
    it(slug, () => {
      const html = body(slug);
      expect(html.length).toBeGreaterThan(4000);
      for (const s of must) expect(html).toContain(s);
      for (const s of mustNot) expect(html).not.toContain(s);
    });
  }

  it("IPO 비례배정 예시: 증거금 1억원·경쟁률 1,000:1·공모가 2만원 = 10주", () => {
    // 숫자는 본문 문장에서 읽는다(본문이 틀리면 실패).
    const m = body("ipo-strategy").match(
      /경쟁률 ([\d,]+):1이면 (\d+)억원 증거금으로 (\d+)억원어치를 청약해 (\d+)만원어치\(공모가 (\d+)만원이면 (\d+)주\)/,
    );
    expect(m).not.toBeNull();
    const [rate, deposit, applied, allotted, price, shares] = m!.slice(1).map((s) => Number(s.replace(/,/g, "")));
    expect(applied).toBe(deposit / 0.5);
    expect(allotted).toBe((applied * 10_000) / rate);
    expect(shares).toBe(allotted / price);
  });

  it("'실수 N가지' 제목의 숫자는 목록 개수와 같다", () => {
    let checked = 0;
    for (const [slug] of [...FACTS, ["financial-income-tax"], ["etf-investment-starter"], ["gold-investment-methods"], ["robo-advisor"]] as Array<[string]>) {
      const m = body(slug).match(/실수 (\d)가지<\/h2>([\s\S]*?)<\/ul>/);
      if (!m) continue;
      checked += 1;
      expect(m[2].match(/<li>/g)?.length, slug).toBe(Number(m[1]));
    }
    expect(checked).toBeGreaterThanOrEqual(10);
  });
});
