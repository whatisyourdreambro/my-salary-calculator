// src/lib/changes2027.ts
//
// '2027년 달라지는 제도'(/tax-reform-2026)의 자료 — 첫 화면 숫자, 날짜순 표, 아직 정해지지 않은 것, 월급별 실수령 (2026-12-27).
//
//  - 요율·최저임금·실업급여는 정본 상수에서, 실수령은 사이트 엔진(calculateSalary2026)에서 나온다. 글에 숫자로 적지 않는다.
//    소득세는 두 해 모두 2026년 간이세액표로 셈한다(소득세법 제55조의 구간·세율이 2027년에도 같다).
//  - DATED_CHANGES 에는 2026년 12월 27일까지 공포됐거나 결정된 것만 넣는다. 줄마다 조문과 공포일(basis)을 단다.
//    공포되지 않은 것은 OPEN_ITEMS 에만 둔다. 모두 그날 국가법령정보센터(시행일별 조문·부칙)와 부처 자료를 열어 확인했다.
//  - '올해'·'내년' 대신 연도와 날짜로 쓴다. 값은 y27Changes2027.test.ts 가 손으로 셈한 값과 견준다.
//  서버 전용(쪽과 글 부품에서만 가져온다).
//
// ★ 공포되면 고칠 곳
//  · 고용보험료율: taxConstants2027.ts 의 요율이 1.0% 가 되면 이 쪽의 숫자·문장이 따라 바뀌고, 대기 줄이 날짜순 표로 옮겨 간다
//    (y27Changes2027Rate.test.ts 가 1.0% 판을 확인한다). 그날 employment-rate 줄의 basis 에 대통령령 번호와 공포일을 적는다.
//    0.9% 로 해를 넘기면 요율의 상태가 confirmed 여도 대기 줄은 남는다 — 안이 없어지면 OPEN_ITEMS 에서 뺀다.
//  · 실업급여 상한: UNEMPLOYMENT_BENEFIT_2026.DAILY_UPPER 를 쓴다. 2027년 값(UNEMPLOYMENT_BENEFIT_2027)이 들어오면 CAP_2027 을 그쪽으로.
//  · 두루누리: 고용노동부 고시(공고 제2026-560호 안, 2026-12-28 까지 의견)와 보건복지부 고시가 나오면 날짜순 표의 국민연금 줄 다음으로.
//  · 나머지(가입 기준 80만원, 출산휴가 급여 상한, 연차 단위, 봉급표)는 OPEN_ITEMS 에서 빼고 DATED_CHANGES 에 넣는다.
//  · ★ 날짜순 표는 둘째 광고 위에 있다. 이 쪽을 게시하기 전에는 두 줄까지만 더할 수 있다: 한 줄이 53px 이고 셋째 줄부터 761~1023px 에서
//    둘째 광고가 내려간다(2026-12-27 실측, 여유 114px@804px). 게시한 뒤에는 넣는 만큼 뺀다. 뺄 줄은 아래 글(ReformMore)에 이미 있는
//    중위소득(median-income), 생산적금융 ISA(isa), 아동수당(child-allowance)부터. 실업급여 상한은 새 줄이 아니라 하한 줄에 합친다.

import { rateLabels } from "@/config/currentRates";
import { MINIMUM_WAGE_2026, MINIMUM_WAGE_2027 } from "@/config/minimumWage";
import { UNEMPLOYMENT_BENEFIT_2026, unemploymentDailyLowerBound } from "@/config/unemploymentBenefit";
import { calculateSalary2026 } from "@/lib/TaxLogic";
import { INSURANCE_RATES_2026, PENSION_BASE_2026, type InsuranceRates } from "@/lib/taxConstants2026";
import { INSURANCE_RATES_2027 } from "@/lib/taxConstants2027";

export const num = (value: number) => Math.round(value).toLocaleString("ko-KR");
export const won = (value: number) => `${num(value)}원`;

/** 이 쪽의 법령·보도자료를 모두 다시 연 날 */
export const CHECKED_ON = "2026-12-27";
export const CHECKED_ON_KO = "2026년 12월 27일";

const R26 = rateLabels(INSURANCE_RATES_2026);
const R27 = rateLabels(INSURANCE_RATES_2027);
/** 장기요양은 고시와 같은 자릿수(13.90%)로 */
const care = (rates: InsuranceRates) => `${(rates.LONG_TERM_CARE_RATIO * 100).toFixed(2)}%`;

// ── 월급 → 실수령 ─────────────────────────────────────────────

/** 보기로 쓰는 월급 */
export const EXAMPLE_PAY = 3_000_000;

const pay = (monthly: number, rates: InsuranceRates) => calculateSalary2026(monthly * 12, 0, 1, 0, rates);

/** 비과세 없음, 본인 1명 */
export function netPay(monthly: number) {
  const y2026 = pay(monthly, INSURANCE_RATES_2026);
  const y2027 = pay(monthly, INSURANCE_RATES_2027);
  return {
    monthly,
    y2026: y2026.netPay,
    y2027: y2027.netPay,
    less: y2026.netPay - y2027.netPay,
    pension: y2027.nationalPension - y2026.nationalPension,
    care: y2027.longTermCare - y2026.longTermCare,
    employment: y2027.employmentInsurance - y2026.employmentInsurance,
  };
}

export const EXAMPLE = netPay(EXAMPLE_PAY);
export const NET_PAY_ROWS = [2_500_000, 3_000_000, 3_500_000, 4_000_000, 5_000_000, 6_000_000, 7_000_000].map(netPay);

/** 고용보험료율 인상안 — 고용노동부공고 제2026-450호(2026-09-22): 실업급여 요율 1천분의 18 → 1천분의 20, 근로자와 회사가 절반씩 */
const EMPLOYMENT_PLAN = 20 / 1000 / 2;
/** 인상안이 정본 요율에 아직 들어오지 않았나 */
export const EMPLOYMENT_OPEN = INSURANCE_RATES_2027.EMPLOYMENT_INSURANCE < EMPLOYMENT_PLAN;
export const EMPLOYMENT_PLAN_LABEL = `${(EMPLOYMENT_PLAN * 100).toFixed(1)}%`;
/** 인상안이 공포되면 보기 월급에서 더 빠지는 돈 */
export const EMPLOYMENT_PLAN_MORE = Math.round(EXAMPLE_PAY * (EMPLOYMENT_PLAN - INSURANCE_RATES_2026.EMPLOYMENT_INSURANCE));

/** 육아휴직 급여 상한(만원) — 고용보험법 시행령 제95조 제1항: 처음 3개월, 4~6개월, 7개월부터. 2027년에 시행되는 개정은 없다 */
export const LEAVE_PAY_CAPS = [250, 200, 160] as const;

/** 두루누리: 월급 200만원인 사람이 지원을 받고 내는 국민연금 (지원율 80% → 60%, 국민연금공단 2026-12-21 안내) */
const SUPPORTED_PAY = 2_000_000;
const DURUNURI_2026 = SUPPORTED_PAY * INSURANCE_RATES_2026.NATIONAL_PENSION * (1 - 0.8);
const DURUNURI_2027 = SUPPORTED_PAY * INSURANCE_RATES_2027.NATIONAL_PENSION * (1 - 0.6);
/** '월급 200만원이면 국민연금 본인 몫이 …원에서 …원으로' — 대기 목록과 아래 글이 같은 값을 쓴다 */
export const DURUNURI_EXAMPLE = `월급 200만원이면 국민연금 본인 몫이 ${won(DURUNURI_2026)}에서 ${won(DURUNURI_2027)}으로 늘어납니다`;

const FLOOR_2026 = unemploymentDailyLowerBound(UNEMPLOYMENT_BENEFIT_2026.MAX_DAILY_HOURS, MINIMUM_WAGE_2026);
const FLOOR_2027 = unemploymentDailyLowerBound(UNEMPLOYMENT_BENEFIT_2026.MAX_DAILY_HOURS, MINIMUM_WAGE_2027);
const CAP_2027 = UNEMPLOYMENT_BENEFIT_2026.DAILY_UPPER;

// ── 첫 화면 ──────────────────────────────────────────────────

export interface KeyRow {
  label: string;
  y2026: string;
  y2027: string;
}

export const KEY_ROWS: KeyRow[] = [
  { label: "최저임금 시급", y2026: won(MINIMUM_WAGE_2026.hourly), y2027: won(MINIMUM_WAGE_2027.hourly) },
  { label: "프리랜서 원천징수", y2026: "3.3%", y2027: "2.2%" },
  // \u00a0: 좁은 화면에서 '(첫' 과 '3개월)' 이 갈라지지 않게
  { label: "육아휴직 급여 상한 (첫\u00a03개월)", y2026: `월 ${LEAVE_PAY_CAPS[0]}만원`, y2027: `월 ${LEAVE_PAY_CAPS[0]}만원` },
  { label: "국민연금 본인 부담", y2026: R26.pension, y2027: R27.pension },
  { label: "건강보험 본인 부담", y2026: R26.health, y2027: R27.health },
  { label: "장기요양 (건강보험료의)", y2026: care(INSURANCE_RATES_2026), y2027: care(INSURANCE_RATES_2027) },
  { label: "고용보험 본인 부담", y2026: R26.employment, y2027: R27.employment },
];

// ── 날짜순 표 ────────────────────────────────────────────────

const LAW = "https://www.law.go.kr/법령";
const INCOME_TAX = `${LAW}/소득세법/(22151,20261222)`;
const SPECIAL_TAX = `${LAW}/조세특례제한법/(22152,20261222)`;
const HOLDING_TAX = `${LAW}/종합부동산세법/(22153,20261222)`;
const MOEL_NEWS = "https://www.moel.go.kr/news/enews/report/enewsView.do?news_seq=";
const MOEL_DRAFT = "https://www.moel.go.kr/info/lawinfo/lawmaking/view.do?bbs_seq=";
const MOHW_NEWS = "https://www.mohw.go.kr/board.es?act=view&bid=0027&mid=a10503010100&list_no=";
/** 인구전략위원회 「2027년 꼭 챙겨야 할 인구정책 22선」(2026-12-22) — 혼인지원금, 아이맞이지원금, 아동기본수당의 금액 */
const POPULATION_22 = "https://www.korea.kr/briefing/pressReleaseView.do?newsId=156794927";

export interface ChangeRow {
  id: string;
  /** 사람에게 무엇이 달라지나 — 줄의 첫말 */
  change: string;
  before: string;
  after: string;
  /** 누가 느끼나 */
  who: string;
  /** 계산기나 자세한 글. '#' 으로 시작하면 이 쪽 아래의 설명 */
  href?: string;
  /** 조문과 공포일(고시·의결일) */
  basis: string;
  source: string;
}

export interface ChangeGroup {
  /** 차례를 정하는 날 */
  from: string;
  label: string;
  rows: ChangeRow[];
}

export const DATED_CHANGES: ChangeGroup[] = [
  {
    from: "2027-01-01",
    label: "1월 1일부터",
    rows: [
      {
        id: "minimum-wage",
        change: `최저시급이 ${num(MINIMUM_WAGE_2027.hourly - MINIMUM_WAGE_2026.hourly)}원 오릅니다`,
        before: won(MINIMUM_WAGE_2026.hourly),
        after: won(MINIMUM_WAGE_2027.hourly),
        who: `최저임금을 받는 알바와 직장인. 주 40시간 월급은 ${won(MINIMUM_WAGE_2027.monthly)}`,
        href: "/minimum-wage-2027",
        basis: "2027년 최저임금 고시(고용노동부, 2026-08-05)",
        source: `${MOEL_NEWS}19744`,
      },
      {
        id: "freelancer",
        change: "프리랜서는 세금을 덜 떼고 받습니다",
        before: "3.3%",
        after: "2.2%",
        who: "1월 1일부터 받는 돈. 100만원이면 세금 33,000원 → 22,000원. 보험모집·방문판매·음료품 배달·의료보건 용역은 3.3% 그대로",
        href: "/income-tax-2026#freelancer-withholding-2027",
        basis: "소득세법 제129조 제1항 제3호, 부칙 제16조(법률 제22151호, 2026-12-22 공포)",
        source: INCOME_TAX,
      },
      {
        id: "pension",
        change: "월급에서 국민연금이 더 빠집니다",
        before: R26.pension,
        after: R27.pension,
        who: `직장인. 지역가입자는 ${R26.pensionTotal}에서 ${R27.pensionTotal}로 오르고 모두 본인이 냅니다`,
        href: "/calc/pension-hike-2027",
        basis: "국민연금법 부칙 제4조(법률 제20903호, 2025-04-02 공포)",
        source: `${LAW}/국민연금법/(20903,20250402)`,
      },
      {
        id: "long-term-care",
        change: "장기요양보험료가 조금 오릅니다",
        before: `건강보험료의 ${care(INSURANCE_RATES_2026)}`,
        after: care(INSURANCE_RATES_2027),
        who: `건강보험료를 내는 사람. 건강보험료율 ${R27.healthTotal}는 그대로`,
        href: "/social-insurance-rates-2027",
        basis: "노인장기요양보험법 시행령 제4조(2026-10-30 장기요양위원회 의결, 2026-12-22 국무회의 의결)",
        source: `${MOHW_NEWS}1493144`,
      },
      ...(EMPLOYMENT_OPEN
        ? []
        : [
            {
              id: "employment-rate",
              change: "고용보험료도 오릅니다",
              before: R26.employment,
              after: R27.employment,
              who: "고용보험에 든 직장인. 회사도 같은 비율을 함께 냅니다",
              href: "/social-insurance-rates-2027",
              basis: "고용산재보험료징수법 시행령 제12조 제1항 제2호(2027년 1월 1일 시행)",
              source: `${LAW}/고용보험및산업재해보상보험의보험료징수등에관한법률시행령`,
            },
          ]),
      {
        id: "employment-monthly",
        change: "고용보험료를 그달 월급으로 계산합니다",
        before: "전년도 평균 월급",
        after: "그달 월급",
        who: "직장인. 회사가 매달 월급을 신고하지 않으면 2027년에는 종전처럼 평균으로 계산",
        href: "#insurance",
        basis: "고용산재보험료징수법 제13조 제2항·제16조의3·제16조의10, 부칙 제3조(법률 제21472호, 2026-03-17 공포)",
        source: `${LAW}/고용보험및산업재해보상보험의보험료징수등에관한법률/(21472,20260317)`,
      },
      {
        id: "unemployment-floor",
        change: "실업급여 하한이 오릅니다",
        before: `하루 ${won(FLOOR_2026)}`,
        after: won(FLOOR_2027),
        who: `1월 1일부터 그만둔 사람, 하루 8시간 근무 기준${CAP_2027 < FLOOR_2027 ? ". 상한 인상안은 아래 목록에 있습니다" : ""}`,
        href: "/unemployment-benefit",
        basis: "고용보험법 제45조 제4항·제46조, 시행령 제68조",
        source: `${LAW}/고용보험법`,
      },
      {
        id: "job-seeker",
        change: "구직촉진수당이 월 5만원 오릅니다",
        before: "월 60만원",
        after: "65만원",
        who: "국민취업지원제도에서 수당을 받는 구직자. 이미 받는 사람도 포함",
        href: "#family",
        basis: "고용정책심의회 의결(고용노동부, 2026-12-17)",
        source: `${MOEL_NEWS}20433`,
      },
      {
        id: "smb",
        change: "중소기업 소득세 감면이 이어집니다",
        before: "2026년 취업까지",
        after: "2029년 취업까지",
        who: "중소기업에 다니는 청년·60세 이상 등. 청년 90% 감면은 5년에서 지역별 5~10년으로",
        href: "/calc/smb-income-tax-break",
        basis: "조세특례제한법 제30조 제1항, 부칙 제12조(법률 제22152호, 2026-12-22 공포)",
        source: SPECIAL_TAX,
      },
      {
        id: "dependent",
        change: "소득이 조금 있는 가족도 공제받습니다",
        before: "소득 100만원까지",
        after: "300만원까지",
        who: "가족을 부양하는 직장인. 급여만 있는 가족은 총급여 500만원에서 750만원으로",
        href: "/calc/dependent-check",
        basis: "소득세법 제50조 제1항, 부칙 제20조(법률 제22151호, 2026-12-22 공포)",
        source: INCOME_TAX,
      },
      {
        id: "rent",
        change: "월세를 더 많이 공제받습니다",
        before: "연 1,000만원까지",
        after: "1,400만원까지",
        who: "총급여 8,000만원 이하 무주택 세입자. 2027년에 내는 월세부터",
        href: "/rent-tax-credit-2026",
        basis: "조세특례제한법 제95조의2, 부칙 제55조(법률 제22152호, 2026-12-22 공포)",
        source: SPECIAL_TAX,
      },
      {
        id: "transit",
        change: "교통비 카드공제가 줄어듭니다",
        before: "40%",
        after: "신용 15%, 체크 30%",
        who: "대중교통비를 카드로 내는 직장인. 2027년에 쓴 돈부터",
        href: "/credit-card-deduction-2026",
        basis: "조세특례제한법 제126조의2, 부칙 제68조(법률 제22152호, 2026-12-22 공포)",
        source: SPECIAL_TAX,
      },
      {
        id: "marriage",
        change: "혼인신고하면 부부가 100만원을 받습니다",
        before: "세액공제 1명 50만원",
        after: "지원금 1명 50만원",
        who: "2027년 1월 1일부터 혼인신고하는 부부. 신청과 지급은 하반기부터",
        href: "#family",
        basis: "인구전략위원회 발표(2026-12-22), 2027년 예산(2026-12-02 국회 의결), 조세특례제한법 제92조",
        source: POPULATION_22,
      },
      {
        id: "birth",
        change: "출산·입양 세액공제가 없어집니다",
        before: "30~70만원",
        after: "없음",
        who: "2027년에 출산·입양하는 사람",
        href: "#reform-phaseout-heading",
        basis: "소득세법 제59조의2, 부칙 제21조(법률 제22151호, 2026-12-22 공포)",
        source: INCOME_TAX,
      },
      {
        id: "pension-credit",
        change: "군 복무가 국민연금에 모두 더해집니다",
        before: "12개월까지",
        after: "복무한 기간 전부",
        who: "2027년 1월 1일부터 전역하는 사람. 둘째를 얻으면 12개월이 아니라 15개월을 더합니다",
        href: "#insurance",
        basis: "국민연금법 제18조 제1항·제19조 제1항(법률 제22096호, 2026-10-20 공포)",
        source: `${LAW}/국민연금법/(22096,20261020)`,
      },
      {
        id: "isa",
        change: "이자·배당에 세금이 없는 계좌가 생깁니다",
        before: "없음",
        after: "생산적금융 ISA",
        who: "국내 주식·펀드에 3년 이상 투자하는 사람. 연 2,000만원까지. 여는 날은 증권사 안내 확인",
        href: "/guides/isa-account-guide",
        basis: "조세특례제한법 제91조의29 신설(법률 제22152호, 2026-12-22 공포)",
        source: SPECIAL_TAX,
      },
      {
        id: "child-allowance",
        change: "아동수당을 한 해 더 받습니다",
        before: "9세 미만",
        after: "10세 미만",
        who: "초등학생 자녀가 있는 집. 2017년생은 나이가 지나도 이어서 받습니다",
        href: "/guides/child-support-100-2026",
        basis: "아동수당법 부칙 제2조(법률 제21489호, 2026-03-20 공포)",
        source: `${LAW}/아동수당법/(21489,20260320)`,
      },
      {
        id: "median-income",
        change: "복지급여 소득 기준이 올라갑니다",
        before: "1인 월 2,564,238원",
        after: "2,736,042원",
        who: "생계급여 등을 신청하는 사람. 기준 중위소득이 6.70% 오릅니다",
        href: "#family",
        basis: "2027년 기준 중위소득 결정(보건복지부, 2026-07-28)",
        source: `${MOHW_NEWS}1491453`,
      },
    ],
  },
  {
    from: "2027-01-02",
    label: "1분기 중",
    rows: [
      {
        id: "youth-savings",
        change: "청년미래적금에 소득 기준 없이 듭니다",
        before: "총급여 7,500만원까지",
        after: "소득 기준 없음",
        who: "3차 모집에 신청하는 청년. 우대형 기여금은 12%에서 15%로, 지방 중소기업은 25%",
        href: "/guides/youth-jump-account-2026",
        basis: "조세특례제한법 제91조의25(법률 제22152호, 2026-12-22 공포), 금융위원회 2026-12-03 발표",
        source: "https://www.fsc.go.kr/no010101/88309",
      },
    ],
  },
  {
    from: "2027-04-28",
    label: "4월 28일부터",
    rows: [
      {
        id: "stop-work",
        change: "위험이 우려될 때도 일을 멈출 수 있습니다",
        before: "급박한 위험이 있을 때",
        after: "우려될 때도",
        who: "일하는 사람. 이 일로 해고되거나 불이익을 받으면 노동위원회에 구제를 신청",
        href: "#leave",
        basis: "산업안전보건법 제52조(법률 제22122호, 2026-10-27 공포)",
        source: `${LAW}/산업안전보건법/(22122,20261027)`,
      },
    ],
  },
  {
    from: "2027-06-01",
    label: "6월 1일 기준",
    rows: [
      {
        id: "holding-tax",
        change: "1주택 종부세를 내는 기준이 올라갑니다",
        before: "12억원 초과",
        after: "14억원 초과",
        who: "1세대 1주택자, 공시가격 기준. 12월에 내는 세금부터",
        href: "/property-holding-tax-2026",
        basis: "종합부동산세법 제7조·제8조(법률 제22153호, 2026-12-22 공포)",
        source: HOLDING_TAX,
      },
    ],
  },
  {
    from: "2027-06-10",
    label: "6월 10일부터",
    rows: [
      {
        id: "leave-split",
        change: "연차를 나눠 쓸 권리가 생깁니다",
        before: "법에 없음",
        after: "청구하면 줘야 함",
        who: "5명 이상 회사의 근로자. 나누는 단위는 시행령에서 정합니다",
        href: "#leave",
        basis: "근로기준법 제60조 제5항·제9항(법률 제21784호, 2026-06-09 공포)",
        source: `${LAW}/근로기준법/(21784,20260609)`,
      },
    ],
  },
  {
    from: "2027-07-01",
    label: "7월부터",
    rows: [
      {
        id: "pension-cap",
        change: "국민연금 상한이 새로 정해집니다",
        before: `월 ${num(PENSION_BASE_2026.MAX_MONTHLY / 10_000)}만원`,
        after: "3월 31일까지 고시",
        who: `월급이 ${num(PENSION_BASE_2026.MAX_MONTHLY / 10_000)}만원보다 많은 사람. 6월까지는 그대로`,
        href: "/calc/pension-hike-2027",
        basis: "국민연금법 시행령 제5조 제3항·제4항",
        source: `${LAW}/국민연금법시행령`,
      },
    ],
  },
  {
    from: "2027-09-01",
    label: "9월 1~15일 신청부터",
    rows: [
      {
        id: "eitc",
        change: "근로장려금이 늘고 대상이 넓어집니다",
        before: "165·285·330만원",
        after: "180·310·360만원",
        who: "단독·홑벌이·맞벌이 가구 순서. 3월과 5월에 신청하는 몫은 종전 금액",
        href: "/earned-income-credit",
        basis: "조세특례제한법 제100조의3·제100조의5·제100조의6, 부칙 제61조(법률 제22152호, 2026-12-22 공포)",
        source: SPECIAL_TAX,
      },
    ],
  },
];

// ── 아직 정해지지 않은 것 ─────────────────────────────────────

export interface OpenItem {
  id: string;
  title: string;
  text: string;
  href?: string;
  linkLabel?: string;
  sourceLabel: string;
  source: string;
}

export const OPEN_ITEMS: OpenItem[] = [
  ...(EMPLOYMENT_OPEN
    ? [
        {
          id: "employment-rate",
          title: `고용보험료 본인 부담 ${R26.employment} → ${EMPLOYMENT_PLAN_LABEL}`,
          text: `2026년 9월 22일에 예고한 시행령 개정안입니다. 공포되면 월급 300만원에서 ${won(EMPLOYMENT_PLAN_MORE)}이 더 빠집니다.`,
          href: "/social-insurance-rates-2027",
          linkLabel: "4대보험 요율",
          sourceLabel: "입법예고",
          source: `${MOEL_DRAFT}20260900688`,
        },
      ]
    : []),
  {
    id: "employment-threshold",
    title: "고용보험에 드는 기준",
    text: "법은 1월 1일부터 근로시간 대신 월 보수로 가릅니다. 월 80만원이라는 금액은 시행령안입니다. 이미 든 사람은 그만둘 때까지 유지합니다.",
    sourceLabel: "입법예고",
    source: `${MOEL_DRAFT}20260700394`,
  },
  {
    id: "durunuri",
    title: "두루누리 보험료 지원 80% → 60%",
    text: `10명 미만 회사에 새로 가입한 월급 270만원 미만 직장인이 받는 지원을 1월부터 줄이는 고시안입니다. ${DURUNURI_EXAMPLE}.`,
    href: "#insurance",
    linkLabel: "더 보기",
    sourceLabel: "행정예고",
    source: `${MOEL_DRAFT}20261200412`,
  },
  {
    id: "unemployment-cap",
    title: "실업급여 상한",
    text: `지금 상한 ${won(CAP_2027)}은 2027년 하한보다 낮아, 하루 8시간 일했다면 모두 하한을 받습니다. 하한의 103% 수준으로 맞추는 시행령안은 공포되지 않았습니다.`,
    href: "/unemployment-benefit",
    linkLabel: "실업급여 계산기",
    sourceLabel: "입법예고",
    source: `${MOEL_DRAFT}20260900700`,
  },
  {
    id: "maternity-cap",
    title: "출산휴가 급여 상한 월 220만원 → 225만원",
    text: "배우자 출산휴가와 난임치료휴가 급여도 함께 올리는 고시안입니다. 의견은 2026년 12월 28일까지 받습니다.",
    href: "/parental-leave",
    linkLabel: "육아휴직 급여",
    sourceLabel: "행정예고",
    source: `${MOEL_DRAFT}20261200882`,
  },
  {
    id: "leave-unit",
    title: "연차를 나누는 단위",
    text: "시행령안은 반일 단위로 한 해 5일까지입니다.",
    sourceLabel: "입법예고",
    source: `${MOEL_DRAFT}20260700444`,
  },
  {
    id: "public-pay",
    title: "공무원과 군인 봉급표",
    text: "총보수를 3.9% 올리는 예산은 통과했습니다. 직급별 금액과 병사 월급은 보수규정이 공포돼야 확정됩니다.",
    href: "/civil-servant-pay-2027",
    linkLabel: "공무원 봉급표 예상",
    sourceLabel: "입법예고",
    source: "https://www.mpm.go.kr/mpm/lawStat/infoLaw/lawMaking/?boardId=bbs_0000000000000040&mode=view&cntId=1317",
  },
  {
    id: "child-basic",
    title: "아이맞이지원금 첫째 1,000만원, 아동기본수당 월 20만원",
    text: "2027년 7월에 시작하고 1월 1일 출생아부터 소급할 계획입니다. 예산은 통과했고 법은 공포되지 않았습니다.",
    href: "/guides/newlywed-child-birth-benefit-2026",
    linkLabel: "출산 지원금",
    sourceLabel: "인구전략위원회",
    source: POPULATION_22,
  },
  {
    id: "care-pay",
    title: "프리랜서 육아수당, 상병수당",
    text: "육아휴직 급여가 없는 프리랜서 등에게 주는 육아수당(모두 150만원)은 2027년 6월, 아플 때 받는 상병수당은 하반기에 시작할 계획입니다. 받는 조건은 나오지 않았습니다.",
    sourceLabel: "2027년 경제정책방향",
    source:
      "https://www.mofe.go.kr/nw/nes/detailNesDtaView.do?searchBbsId1=MOSFBBS_000000000028&searchNttId1=MOSF_000000000080312&menuNo=4010100",
  },
];

export const RATE_LABELS_2026 = R26;
export const RATE_LABELS_2027 = R27;
