// src/lib/yearEndDatedFaqs.ts
//
// 연말정산 정밀 계산기 4쪽의 '날짜 박힌 FAQ' (SEASON-15 2026-09-26 작성, 2026-11-01 B30 이식).
// 각 쪽 마지막 광고(MultiplexAd)보다 아래, 페이지 맨 끝에 따로 렌더하고 그 쪽 FAQPage JSON-LD 에 합친다.
// 기존 FAQS 배열(쿠팡·멀티플렉스 위)에는 덧붙이지 않는다 — 광고 위 높이 불변.
// 수치는 정본 상수에서 만든다(cardDeduction2026·taxConstants2026·donationCredit). 조문은 2026-12-25 국가법령정보센터에서 다시 읽었다.
// 2026년 귀속 값은 종전 조문 — 조세특례제한법 법률 제21467호(부칙 법률 제21223호 §13·§17·§47 포함), 같은 법 시행령
// [시행 2026. 12. 3.] 대통령령 제36902호, 소득세법 시행령 [시행 2026. 12. 3.] 대통령령 제36878호.
// 2027년분 값은 2026-12-22 공포된 조세특례제한법 법률 제22152호의 조문·부칙 — 지역·청년 범위는 시행령 몫이라 숫자로 적지 않는다.
//   카드   §126의2 ②(대중교통 40%)·⑩(자녀 한도) — 개정: 대중교통 별도 40% 삭제, ⑪ 추가공제 200만/100만원, 문화체육 소득 조건 삭제
//          (부칙 §68 시행 전 사용분은 종전 규정)
//   월세   §95의2 ①(연 1천만원)·②(배우자), 시행령 §95 ②(국민주택규모·기준시가 4억원)·⑤(시·군·구 상이)
//          — 개정: 한도 1,400만원, 총급여 8천만원 이하 청년 17%(2027-01-01~2029-12-31 지급분), 부칙 §55
//   고향사랑 §58 ①2호(10만원 초과 20만원 이하 40%, 2026-01-01 이후 기부분)·②(산출세액 한도)
//          — 개정: 같은 구간 40%/50%, 20만원 초과분 15%/25%, 지역은 대통령령, 부칙 §51 시행 전 기부분은 종전 규정
//   의료비 소득세법 §59의4 ②1호(총급여 3% 초과분 15%), 시행령 §118의5 ①(실손의료보험금 제외)·①4호(안경·렌즈 1명당 연 50만원)
// ★2027-03-11 귀속연도 전환 때 이 파일은 2026년 귀속 기록으로 남기고 2027년 귀속 FAQ 를 새로 만든다(제자리 교체 금지).

import { cardBaseLimit, CARD_RATES_2026, CARD_SALARY_THRESHOLD } from "@/lib/cardDeduction2026";
import { DONATION_CREDIT_2026 } from "@/lib/donationCredit";
import { formatManwonKorean } from "@/lib/manwonFormat";
import { INSURANCE_RATES_2026, MEDICAL_CREDIT_2026, RENT_CREDIT_2026 } from "@/lib/taxConstants2026";
import { YEAR_END_ATTRIBUTION_LABEL, YEAR_END_FILING_QUERY } from "@/lib/yearEndSeason";

export interface YearEndDatedFaqItem {
  question: string;
  answer: string;
}

/** 조문·공식 발표를 확인한 날 (화면에 날짜로 표기) — 내용을 고치거나 다시 확인하면 함께 바꾼다 */
export const YEAR_END_DATED_FAQ_CHECKED_ON = "2026-12-25";
export const YEAR_END_DATED_FAQ_CHECKED_LABEL = "2026년 12월 25일";

/** "2027 연말정산(2026년 귀속) 기준 — 날짜로 확인한 FAQ" */
export const YEAR_END_DATED_FAQ_HEADING = `${YEAR_END_FILING_QUERY}(${YEAR_END_ATTRIBUTION_LABEL}) 기준 — 날짜로 확인한 FAQ`;

const man = (won: number) => formatManwonKorean(won / 10_000);
const pct = (rate: number) => `${Number((rate * 100).toFixed(1))}%`;
const LOCAL = 1 + INSURANCE_RATES_2026.LOCAL_INCOME_TAX_RATIO; // 지방소득세 = 소득세의 10%
const won = (n: number) => `${Math.round(n).toLocaleString("ko-KR")}원`;

const R = CARD_RATES_2026;
const K7 = man(CARD_SALARY_THRESHOLD);
export const CARD_DATED_FAQS: readonly YearEndDatedFaqItem[] = [
  {
    question: "2027년 1~2월 연말정산(2026년 사용분)에도 대중교통 40%가 적용되나요?",
    answer: `네. 2026년에 쓴 대중교통 이용분에는 조세특례제한법 제126조의2에 따라 ${pct(R.TRANSIT)} 공제율이 적용됩니다. 2026년 12월 22일 공포된 개정법은 2027년 1월 1일 이후 사용분(2028년 초 연말정산)부터 대중교통 40% 공제를 없애, 결제수단에 따라 신용카드 15%·체크카드 30%로 공제합니다. 전통시장 등에 더해 주는 추가공제 한도도 2027년 사용분부터 200만원(총급여 ${K7} 초과 100만원)으로 줄고, 문화체육 30% 공제는 총급여와 관계없이 받을 수 있습니다.`,
  },
  {
    question: "2026년 사용분은 총급여 25%를 넘겨야 공제되나요? 체크카드 비중은 어떻게 할까요?",
    answer: `네. 카드·현금영수증 사용액 합계가 총급여의 25%(최저사용금액)를 넘은 부분부터 공제되고, 최저사용금액은 공제율이 낮은 신용카드 사용분(${pct(R.CREDIT)})부터 차감합니다. 그래서 25%를 넘긴 뒤의 사용분을 체크카드·현금영수증(${pct(R.CHECK_CASH)})으로 쓰는 쪽이 공제액이 커집니다. 2026년 사용분 기본 한도는 총급여 ${K7} 이하 ${man(cardBaseLimit(true, 0))}(자녀 1명 ${man(cardBaseLimit(true, 1))}·2명 이상 ${man(cardBaseLimit(true, 2))}), 초과 ${man(cardBaseLimit(false, 0))}(${man(cardBaseLimit(false, 1))}·${man(cardBaseLimit(false, 2))})입니다.`,
  },
];

const RC = RENT_CREDIT_2026;
export const RENT_DATED_FAQS: readonly YearEndDatedFaqItem[] = [
  {
    question: "2027년 1~2월 연말정산(2026년 귀속) 월세 한도는 1,000만원인가요, 1,400만원인가요?",
    answer: `2026년에 낸 월세는 연 ${man(RC.CAP)}까지 인정됩니다(조세특례제한법 제95조의2 제1항, 공제율 ${pct(RC.RATE_LOW)}·총급여 ${man(RC.SALARY_17_MAX)} 이하 ${pct(RC.RATE_HIGH)}). 2026년 12월 22일 공포된 개정법에 따라 2027년 1월 1일 이후 지급하는 월세분(2028년 초 연말정산)부터 한도가 연 1,400만원으로 늘고, 총급여 8,000만원 이하 청년은 2029년 지급분까지 ${pct(RC.RATE_HIGH)}를 적용합니다(청년 나이는 시행령에서 정함).`,
  },
  {
    question: "어떤 집이어야 하고, 따로 사는 배우자도 공제받을 수 있나요?",
    answer: `국민주택규모 이하이거나 기준시가 4억원 이하인 주택(오피스텔·고시원 포함) 등이어야 하고, 임대차계약서의 주소지와 주민등록 주소지가 같아야 합니다(조세특례제한법 시행령 제95조 제2항). 2026년에 낸 월세부터는 세대주와 다른 시·군·구에 주소를 둔 배우자도 요건을 갖추면 부부 합산 한도(2026년 지급분 연 ${man(RC.CAP)}) 안에서 따로 공제받을 수 있습니다(같은 법 제95조의2 제2항·시행령 제95조 제5항).`,
  },
];

// 기부금 쪽(/donation-tax-credit-2026) 블록은 확인일·근거 문구를 따로 둔다 — 2026-11-15 SEASONB(app-pages ideas[7])에서 12/31 문항을 더했고,
// 2026-12-25 두 문항의 조문을 모두 다시 읽었다: 조세특례제한법 제58조 제1항(지출한 해당 과세연도, 제2호 40%)·제2항(산출세액 한도),
// 개정 제58조(법률 제22152호)와 부칙 제51조(시행 전 기부분은 종전 규정), 고향사랑 기부금에 관한 법률 [시행 2025. 1. 1.]
// 제4조 제1항(주민이 아닌 사람에게서만 모금·접수)·제8조 제3항(연간 상한 2천만원).
// 2027-01-02: 3·4권역이라는 말은 재정경제부 책자 18쪽에서 온 것이라 근거 이름에 넣고, 조문(법률 제22152호 제58조)을 다시 읽었다.
export const DONATION_DATED_FAQ_CHECKED_ON = "2027-01-02";
export const DONATION_DATED_FAQ_CHECKED_LABEL = "2027년 1월 2일";
export const DONATION_DATED_FAQ_BASIS = "국가법령정보센터 조문과 재정경제부 안내로";

const D = DONATION_CREDIT_2026;
const HOMETOWN_EXAMPLE = D.HOMETOWN_MID_UPPER; // 20만원
const hometownIncomeTax = D.FULL_CREDIT_LIMIT * D.FULL_CREDIT_RATIO + (HOMETOWN_EXAMPLE - D.FULL_CREDIT_LIMIT) * D.HOMETOWN_RATE_MID;
export const DONATION_DATED_FAQS: readonly YearEndDatedFaqItem[] = [
  {
    question: `2026년에 고향사랑기부금 ${man(HOMETOWN_EXAMPLE)}을 내면 2027년 연말정산에서 얼마를 돌려받나요?`,
    answer: `2026년에 낸 기부금은 ${man(D.FULL_CREDIT_LIMIT)} 초과 ${man(D.HOMETOWN_MID_UPPER)} 이하 구간에 ${pct(D.HOMETOWN_RATE_MID)} 세액공제가 적용됩니다(조세특례제한법 제58조 제1항 제2호, 2025년 12월 23일 개정). ${man(HOMETOWN_EXAMPLE)}을 기부하면 ${man(D.FULL_CREDIT_LIMIT)}까지는 110분의 100, 나머지는 ${pct(D.HOMETOWN_RATE_MID)}를 소득세에서 공제해 소득세 공제액이 약 ${won(hometownIncomeTax)}이고, 지방소득세(소득세의 10%)까지 합치면 약 ${won(hometownIncomeTax * LOCAL)}입니다. 지방소득세를 포함한 체감 공제율은 ${man(D.FULL_CREDIT_LIMIT)}까지 100%, 그다음 ${man(D.HOMETOWN_MID_UPPER)}까지 ${pct(D.HOMETOWN_RATE_MID * LOCAL)}, 그 초과분 ${pct(D.HOMETOWN_RATE * LOCAL)}입니다. 공제액은 그해 산출세액을 넘을 수 없습니다(같은 조 제2항).`,
  },
  {
    question: "고향사랑기부금을 2027년 연말정산에 넣으려면 언제까지 기부해야 하나요?",
    answer: `2026년 12월 31일까지 기부한 금액이 2027년 1~2월 연말정산(${YEAR_END_ATTRIBUTION_LABEL})에 들어갑니다. 고향사랑 기부금 세액공제는 기부금을 지출한 과세연도의 소득세에서 공제하므로(조세특례제한법 제58조 제1항), 2027년 1월 1일 이후 기부분은 2028년 초 연말정산 몫입니다. 2027년 기부분부터는 ${man(D.FULL_CREDIT_LIMIT)} 초과 ${man(D.HOMETOWN_MID_UPPER)} 이하 구간 공제율이 기부한 지역에 따라 40% 또는 50%로 달라집니다(2026년 12월 22일 개정, 50%는 행정안전부 지방우대 권역의 3·4권역). 본인이 주민으로 있는 지방자치단체에는 기부할 수 없고(고향사랑 기부금에 관한 법률 제4조 제1항), 1명당 연간 ${man(D.HOMETOWN_CAP)}까지 기부할 수 있습니다(같은 법 제8조 제3항).`,
  },
];

const M = MEDICAL_CREDIT_2026;
export const MEDICAL_DATED_FAQS: readonly YearEndDatedFaqItem[] = [
  {
    question: "2026년에 산 안경·콘택트렌즈는 얼마까지 의료비로 인정되나요?",
    answer: "시력보정용 안경·콘택트렌즈 구입비는 기본공제대상자 1명당 연 50만원까지 의료비에 들어갑니다(소득세법 시행령 제118조의5 제1항 제4호). 이때 부양가족의 나이·소득 요건은 따지지 않습니다.",
  },
  {
    question: "실손보험금을 받은 병원비도 2027년 연말정산에서 공제되나요?",
    answer: `보험회사에서 받은 실손의료보험금만큼은 공제 대상 의료비에서 뺍니다(소득세법 시행령 제118조의5 제1항). 예를 들어 병원비 100만원 가운데 실손보험금 70만원을 받았다면 본인이 부담한 30만원만 의료비로 계산하고, 의료비 합계가 총급여의 ${pct(M.THRESHOLD_RATIO)}를 넘는 금액부터 ${pct(M.RATE)}가 공제됩니다.`,
  },
];

// ── 연말정산 허브 /year-end-tax-2027 맨 끝(시즌 도구 더 보기 뒤, 마지막 광고 MultiplexAd 아래) 질문형 FAQ
//    (SE-04 2026-10-22 작성, 2026-11-01 B30 이식, 2026-12-25 국세청 일정으로 갱신·3문항 추가) ──
// 허브 FAQPage JSON-LD 에 기존 FAQS 와 합쳐 하나로 낸다. 광고 위 FAQS 배열과 질문이 겹치지 않는다(seasonAboveAdListGuard.test.ts).
//   반영 시기·분납 = 소득세법 제137조 제1항·제4항(국가법령정보센터, 법률 제22151호 — 두 항은 개정되지 않음)
//   2027년 일정(1.14 명단·1.15 개통·1.20 회사 제공·3.10 지급명세서·4.9 환급금) = 국세청 2026-12-16 보도자료(nttSn=1356780)
//   일괄제공 동의(근로자·부양가족 1.19 까지, 회사 제공 1.20~1.22) = 국세청 2026-12-02 보도자료(nttSn=1356610)
//   소득 기준을 넘은 부양가족도 의료비·교육비·보험료 자료는 나온다(2026-12-26 정정) = 국세청 2026년 귀속 간소화·일괄제공 문답,
//     소득세법 제59조의4 제2항·제5항. 2026-12-16 안내도 이 경우 의료비·교육비는 공제된다고 적었다(nttSn=1356780)
//   4월 9일은 국세청이 '회사에' 환급금을 주는 법정 기한이다(국세청 2026-03-06 nttSn=1349564 — 2026년은 3월 18일 지급 예정,
//     근로자가 받는 날은 회사마다 다름). 회사가 근로자에게 줘야 하는 기한으로 쓰지 않는다.
//   지난 개통일 = 국세청 발표(정책브리핑 newsId=148924777·148938629·148958025)
export const YEAR_END_HUB_DATED_FAQ_CHECKED_ON = "2026-12-26";
export const YEAR_END_HUB_DATED_FAQ_CHECKED_LABEL = "2026년 12월 26일";
export const YEAR_END_HUB_DATED_FAQ_BASIS = "국가법령정보센터 조문과 국세청 발표로";
export const YEAR_END_HUB_DATED_FAQS: readonly YearEndDatedFaqItem[] = [
  {
    question: "연말정산 환급금이나 추가로 낼 세금은 언제 반영되나요?",
    answer: "회사는 2026년 귀속 연말정산을 2027년 2월분 급여를 지급할 때 합니다(소득세법 제137조 제1항). 그래서 환급액은 보통 2월이나 3월 급여에 반영되고, 더 낼 세금은 2월분 급여에서 원천징수됩니다. 국세청이 회사에 환급금을 지급하는 법정 기한은 2027년 4월 9일입니다(국세청 2026년 12월 16일 안내). 2026년에는 3월 18일에 앞당겨 지급한다고 발표했습니다. 급여 지급일과 처리 방식은 회사마다 다르니 정확한 날짜는 회사 공지를 확인하세요.",
  },
  {
    question: "추가로 낼 세금이 많으면 나눠서 낼 수 있나요?",
    answer: "추가로 낼 세금이 10만원을 넘으면 회사는 2027년 2월분부터 4월분 급여를 지급할 때까지 나누어 원천징수할 수 있습니다(소득세법 제137조 제4항). 나눠 낼지는 회사(원천징수의무자)가 정하므로, 필요하면 연말정산 서류를 낼 때 회사에 요청하세요.",
  },
  {
    question: "연말정산 간소화 서비스는 언제 열리나요?",
    answer: "2027년은 1월 15일(금)에 열립니다(국세청 2026년 12월 16일 안내). 최근 3년도 2024년 1월 15일, 2025년 1월 15일, 2026년 1월 15일이었습니다.",
  },
  {
    question: "연말정산 환급액은 어디서 확인하나요?",
    answer: "회사가 주는 근로소득 원천징수영수증에서 차감징수세액을 보세요. 마이너스로 적혀 있으면 돌려받는 금액이고, 플러스면 더 낼 금액입니다. 홈택스에서는 회사가 지급명세서를 낸 뒤에 조회할 수 있고, 회사의 제출 기한은 2027년 3월 10일입니다.",
  },
  {
    question: "간소화 자료 일괄제공 동의는 언제까지 하나요?",
    answer: "2027년 1월 19일까지 홈택스나 모바일 홈택스에서 합니다(국세청 2026년 12월 2일 안내). 회사가 1월 14일까지 근로자 명단을 등록한 경우에 이용할 수 있고, 국세청은 1월 20일부터 자료를 회사에 제공합니다. 같은 회사에서 이미 동의했다면 다시 하지 않아도 되지만, 이직했다면 새로 동의해야 합니다. 동의하지 않았다면 간소화 서비스에서 자료를 내려받아 회사에 내면 됩니다.",
  },
  {
    question: "부양가족 자료도 회사에 같이 제공되나요?",
    answer: "부양가족이 2027년 1월 19일까지 자료 제공에 동의하면 함께 제공됩니다. 다만 2026년 소득금액이 100만원(근로소득만 있으면 총급여 500만원)을 넘는 부양가족은 의료비·교육비·보험료 자료만 나오고, 카드와 기부금 자료는 빠집니다(국세청 2026년 귀속 간소화 문답).",
  },
];
