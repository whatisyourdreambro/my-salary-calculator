// 제목에 '성과급'이 든 회사(src/config/companyBonusTitles.ts)의 첫 화면 넷째 칸 (2027-01-01)
// 왜: '{회사} 연봉·성과급 2026'을 보고 들어온 사람에게 첫 화면이 '인센티브 범위 최대 45%' 같은 추정만 보여 주고, 실제로 준 성과급은 마지막 광고
//   아래(휴대폰에서 스무 화면쯤 뒤)에 있었다. 같은 사실을 첫 화면의 그 칸에 먼저 적는다. 칸 수와 높이는 그대로다.
// 값은 그 회사의 급여 사실과 한 곳에 적는다: companyBonusLines.ts 나 companyPay/below01~06.ts 의 card(meta 바로 아래). 자세한 설명과 출처는 쪽 아래에 있다.
// 공공기관 두 곳(코레일·LH)은 이미 공시된 '성과급 평균' 칸이 있어 넣지 않는다.
// ★ 칸 바로 아래가 첫 광고다 — 값과 설명이 두 줄이 되면 광고가 내려간다. 글을 바꾸면 320~340px 과 768~830px 을 다시 잰다.
// ★ 서버 전용(회사 63곳과 84곳의 글이 실린다).
import { COMPANY_BONUS_TITLE_IDS } from "@/config/companyBonusTitles";
import { COMPANY_BONUS_LINES } from "@/data/companyBonusLines";
import { getCompanyPayBelowNotes } from "@/data/companyPay/below";

export interface BonusCard { value: string; sub: string }

export function companyBonusCard(companyId: string): BonusCard | undefined {
  if (!COMPANY_BONUS_TITLE_IDS.has(companyId)) return undefined;
  const card = COMPANY_BONUS_LINES[companyId]?.card ?? getCompanyPayBelowNotes(companyId)?.card;
  return card && { value: card[0], sub: card[1] };
}
