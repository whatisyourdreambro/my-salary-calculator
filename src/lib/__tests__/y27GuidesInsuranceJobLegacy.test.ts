// 2026-12-25 사실 정정(보험·투자·세금 10편, 직업별 연봉 5편, 기본 가이드) — 틀렸던 문장으로 되돌아가지 않게 막는다.
import { describe, expect, it } from "vitest";
import { koGuides } from "@/lib/guidesContent";

const guide = (slug: string) => {
  const g = koGuides.find((x) => x.slug === slug);
  if (!g) throw new Error(`missing guide ${slug}`);
  return `${g.title}\n${g.description}\n${g.content}`;
};

/** [슬러그, 있어야 할 문장, 있으면 안 되는 문장] */
const CASES: [string, string[], string[]][] = [
  ["health-insurance-vs-life-insurance", ["5세대(2026년 5월 출시)", "나눠서 보상"], ["90% 환급", "한쪽만 환급"]],
  ["child-education-tax-strategy", ["대출 1.7% (2026)", "신고 권장"], ["대출 2.7%", "신고 필수"]],
  ["vat-filing-2026", ["연 2회 (1·7월)", "일반 승용차 제외"], ["분기 (1·4·7·10월)", "4천만까지"]],
  ["fund-vs-etf-2026", ["30년 1.2억 차이"], ["1.4억"]],
  ["currency-exchange-2026", ["수익이 보장되지 않는 투자"], ["월 30만 만들기", "추가 수익 가능", "회복 기대"]],
  ["auto-insurance-comparison", ["늦어서 커진 손해는 보상 제외 가능"], ["지급 거부"]],
  ["korean-bond-investment", ["1억 보호", "KIWOOM 국고채10년"], ["5천만 보호", "KOSEF"]],
  ["rental-income-tax-2026", ["2026년 귀속부터 2주택도", "보증금 합계 12억 초과", "6년·10년"], ["2주택 이하는 보증금에 과세하지 않음", "4년 또는 8년", "특별공제 80%"]],
  ["remote-work-tax-2026", ["출국 전날까지", "급여정지 신고", "면제·감면"], ["1년 이상 해외 거주 시 비거주자", "출국 1개월 전"]],
  ["freelancer-tax-essentials", ["기장세액공제", "최대 600만 소득공제"], ["중소기업 청년 취업자 감면", "연 500만 한도", "사업자 등록 면제 가능"]],
  ["cpa-salary-table-2026", ["1억9,024만원", "1억1,510만원"], ["입구가 좁아지고 있다", "1억8,667만원", "1억1,711만원"]],
  ["banker-starting-salary-2026", ["IBK기업은행 6,022만원", "6,500만~7,000만원", "15.6년", "16.4년"], ["초봉의 공시·보도 수치는 아직 없습니다", "하나 4,520만", "채용을 아예 건너뛰는"]],
  ["public-company-salary-ranking-2026", ["4,099만원", "5,777만원"], ["3,961만원", "5,466만원"]],
  ["salary-guide-2026", ["약 10%이고"], ["약 9.2%", "약 9.7%"]],
  ["severance-pay-guide", ["11년차 40%, 21년차 50%", "30~50% 감면"], ["30~40% 감면"]],
];

describe("가이드 사실 정정 2026-12-25", () => {
  it.each(CASES)("%s", (slug, has, not) => {
    const t = guide(slug);
    for (const s of has) expect(t).toContain(s);
    for (const s of not) expect(t).not.toContain(s);
  });
});
