// 2026-12-25 부동산·커리어 가이드(legacy-rewrite-7·8·9)의 사실 고정 (guides-11).
// 근거: 도시정비법 제35조제3항, 종합부동산세법 제2조·제7조, 지방세법 시행령 제28조의4제6항제8호,
//       조세특례제한법 제87조제2항, 전세사기피해자법 부칙 제2조, HUG 공지(2026-09-09),
//       마이홈포털 행복주택 안내, 서울시 청년안심주택 입주자격안내(2026년 기준).
import { describe, expect, it } from "vitest";
import { koGuides } from "@/lib/guidesContent";
import { legacyRewrite7 } from "@/lib/guides/legacy-rewrite-7";
import { legacyRewrite8 } from "@/lib/guides/legacy-rewrite-8";
import { legacyRewrite9 } from "@/lib/guides/legacy-rewrite-9";

const body = (slug: string) => koGuides.find((g) => g.slug === slug)?.content ?? "";

const FACTS: Array<[slug: string, must: string[], mustNot: string[]]> = [
  ["jeonse-scam-prevention", ["2026년 10월 30일부터 이름은 전세반환보증", "2025년 5월까지 처음 계약했다면", "브이월드"], ["국가공간정보포털", "지원 경로도 열립니다"]],
  ["subscription-account-tips", ["무주택 세대주와 배우자는", "연 300만원 한도"], ["240만→300만원"]],
  ["reconstruction-redevelopment", ["재건축은 구분소유자 70% 이상(+동별 과반수)"], ["재건축은 구분소유자 4분의 3"]],
  ["officetel-investment", ["7월 연 2.75% → 11월 3.25%", "종부세는 재산세가 주택분이면 합산", "준공돼 최초로 유상취득한 오피스텔"], ["8월 27일 3.00%", "양도세·종부세는 여전히 실질 용도"]],
  ["happy-housing-qualifications", ["1인 가구 20%p, 2인 10%p", "청년 2억5,100만원, 대학생 1억800만원 이하", "최대 <strong>10년</strong>(전에는 6년)"], ["6~10년 거주기간"]],
  ["youth-housing-station", ["신청자 본인 기준 — 부모가 집을 갖고 있어도 됩니다", "본인 자산가액 <strong>2억5,100만원 이하</strong>", "1인 가구는 둘 다 도시근로자 월평균소득 120% 이하"], ["무주택세대구성원 요건에서", "문턱이 상대적으로 낮아"]],
  ["gap-investment-risk", ["그리고 갭투자는"], ["그리고 2026년 현재"]],
  ["resume-writing-tips", ["7.4초"], ["3초 스크리닝"]],
  ["remote-work-tools", ["MS 365"], ["오피스 365", "둘 다다"]],
];

describe("부동산·커리어 가이드 — 확인된 사실", () => {
  for (const [slug, must, mustNot] of FACTS) {
    it(slug, () => {
      const html = body(slug);
      expect(html.length).toBeGreaterThan(4000);
      for (const s of must) expect(html).toContain(s);
      for (const s of mustNot) expect(html).not.toContain(s);
    });
  }

  it("'실수 N가지' 제목의 숫자는 목록 개수와 같다", () => {
    let checked = 0;
    for (const [slug, html] of Object.entries({ ...legacyRewrite7, ...legacyRewrite8, ...legacyRewrite9 })) {
      const m = html.match(/실수 (\d)가지<\/h2>[\s\S]*?<ul>([\s\S]*?)<\/ul>/);
      if (!m) continue;
      checked += 1;
      expect((m[2].match(/<li>/g) ?? []).length, slug).toBe(Number(m[1]));
    }
    expect(checked).toBeGreaterThan(2);
  });
});
