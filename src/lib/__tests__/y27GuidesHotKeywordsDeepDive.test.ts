import { describe, expect, it } from "vitest";
import { hotKeywordsGuides } from "@/lib/guides/hot-keywords-deepdive";
import { hotKeywordsGuidesEn } from "@/lib/guides/hot-keywords-deepdive-en";
import { hotNewsDeepDive } from "@/lib/guides/hot-news-2026-deep-dive";

// 2026-12-25 사실 정정(guides-05). 옛 제도·근거 없는 문장이 되돌아오지 않게 막는다.
type G = { slug: string; title: string; description: string; content: string };
const pick = (list: readonly G[], slug: string) => {
  const g = list.find((x) => x.slug === slug);
  if (!g) throw new Error(`가이드 없음: ${slug}`);
  return `${g.title}\n${g.description}\n${g.content}`;
};
const kw = (slug: string) => pick(hotKeywordsGuides, slug);
const en = (slug: string) => pick(hotKeywordsGuidesEn, slug);
const dd = (slug: string) => pick(hotNewsDeepDive, slug);

describe("guides-05 사실 정정", () => {
  const cases: [string, string, string[], string[]][] = [
    ["육아휴직 급여는 2025년 개편 뒤 기준", kw("parental-leave-complete-guide"),
      ["통상임금의 80~100%", "월 160~250만원", "첫 6개월 100%, 이후 80%", "만 12세(초6) 이하", "매주 첫 10시간", "노동위원회에 구제 신청"],
      ["상한:</strong> 월 150만원", "25%는 복직 후", "만 8세 이하 자녀를 둔", "첫 주 5시간", "근로복지공단에 구제"]],
    ["실업급여 조기재취업·신고 기준", kw("unemployment-benefits-complete"),
      ["절반 이상 남기고 취업, 12개월 이상 근무", "하루만 일해도"],
      ["30일 이상, 취업 후 6개월", "지급일수가 연장", "www.work.go.kr"]],
    ["임의가입 최저 보험료", kw("national-pension-strategy-2026"), ["월 101,300원", "1,013,000원"], ["39,000원", "96,230원"]],
    ["청년 월세·대출", kw("youth-benefits-2026"),
      ["최대 24개월", "연 2~3%대", "최대 1.5억원", "2차 모집 2026년 10월 마감"],
      ["12월 예정", "2인 가구 환산", "연 1.5~2.1%", "영영 못 받을"]],
    ["피부양자 재산 요건", kw("health-insurance-2026-guide"), ["5억 4,000만원 초과~9억원"], ["1억 8,000만원"]],
    ["지역보험료에 자동차 없음", kw("four-major-insurance-complete"), ["소득·재산에 보험료 부과"], ["소득·재산·자동차"]],
    ["가상자산은 2029년부터 3년 이월", dd("carryover-loss-15year-2026"), ["2029년 이후 생긴 손실은 3년 이월"], ["2027년 과세 시행"]],
    ["청년 월세 480만원", dd("youth-monthly-rent-support-2026"), ["× 24개월 = 최대 480만원"], ["240만원", "한시 특별지원"]],
    ["임금체불은 상시 절차", dd("wage-delayed-claim-2026"), ["연 1.5%", "확인서 발급 후 6개월"], ["세 가지 기한을 구분하세요</h2>\n<div class=\"overflow-x-auto\" role=\"region\" aria-label=\"2026 추석", "연 1.0% 생계비"]],
    ["생계급여 4인 221만원(2027년)", dd("low-income-support-4benefits-2026"), ["221만원"], ["195만원", "207만원", "의료 무료"]],
    ["성희롱 조사 의무 위반 500만원", dd("sexual-harassment-protection-2026"), ["500만 이하 과태료", "500만 과태료"], ["1천만"]],
    ["근로계약서는 벌금", dd("work-contract-check-7-2026"), ["500만원 이하 벌금"], ["과태료"]],
    ["부당해고는 구제신청", dd("dismissal-procedure-2026"), ["구제신청", "5인 미만도"], ["노동위원회 진정", "5인+ 사업장만"]],
    ["묵시적 갱신 6~2개월", dd("rental-dispute-protection-2026"), ["만기 6~2개월 전"], ["30일 이내", "90%+", "1개월 전"]],
    ["국가유공자 양도세 감면 문구 없음", dd("veteran-benefit-2026"), ["보훈병원"], ["양도세", "취득세", "150만원"]],
    ["파견 주재원은 거주자", dd("overseas-resident-tax-2026"), ["100% 자회사 파견자"], ["한국 소득세 부담 X"]],
    ["간이과세 매입 0.5%", dd("consumption-tax-simple-vs-general-2026"), ["1.04억 미만", "0.5%"], ["5~30%", "간이(4%)"]],
    ["디지털 노마드 소득·체류", dd("digital-nomad-visa-korea-2026"), ["GNI 1~2배", "최대 3년", "183일"], ["GNI 2배", "8만 달러", "한국 소득세 없음"]],
    ["EN 근로장려금", en("earned-income-credit-2026"), ["KRW 3.6 million start with 2027 income"], ["Proposed increases"]],
  ];
  it.each(cases)("%s", (_name, text, yes, no) => {
    for (const s of yes) expect(text).toContain(s);
    for (const s of no) expect(text).not.toContain(s);
  });

  it("은퇴 자산 계산은 물가 3% 식과 맞는다", () => {
    const factor = Array.from({ length: 30 }, (_, y) => 12 * 1.03 ** y).reduce((a, b) => a + b, 0);
    expect(Math.round((250 * factor) / 1e4)).toBe(14);
    expect(Math.round((120 * factor) / 1e3) / 10).toBeCloseTo(6.9, 1);
    const t = dd("life-expectancy-asset-2026");
    expect(t).toContain("약 6.9억");
    expect(t).not.toContain("8억 5천");
  });
});
