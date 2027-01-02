// src/data/yearEndTaxHub.ts
//
// 연말정산 허브(/year-end-tax-2027)의 단일 소스 — bonusCalcHub.ts 패턴 복제.
// 단계(시기)별 도구·가이드 목록 + 시즌 캘린더 + 뉴스 타임라인.
// ★일정은 국세청 공식 발표만 (추정 금지).
// 2026-12-25: 간소화 개통 1월 15일(금)·지급명세서 제출 기한 3월 10일·환급금 지급 법정 기한 4월 9일 —
//   국세청 보도자료 2026-12-16(nts.go.kr nttSn=1356780) '연말정산 주요 일정' 확인 반영. 문구는 새해 앞뒤 모두 맞게
//   '올해·지금' 대신 연도와 날짜로 쓴다.

import { formatManwonKorean } from "@/lib/manwonFormat";
import { MARRIAGE_CREDIT_2026 } from "@/lib/taxConstants2026";
import { MARRIAGE_CREDIT_WINDOW } from "@/lib/yearEndLimits2026";

export interface YearEndStepEntry {
  href: string;
  title: string;
  desc: string;
  /** calculator | guide | checklist */
  kind: "calculator" | "guide" | "checklist";
}

export interface YearEndStep {
  id: string;
  period: string;
  title: string;
  desc: string;
  entries: YearEndStepEntry[];
}

/** 단계별 실행 로드맵 — 링크는 전부 실존 경로 (내부 404 금지) */
export const YEAR_END_STEPS: YearEndStep[] = [
  {
    id: "preview",
    period: "10~12월",
    title: "미리보기로 환급 전망 파악",
    desc: "홈택스 미리보기는 12월 18일에 끝났습니다. 아래 계산기로 예상 환급액을 확인하세요.",
    entries: [
      { href: "/year-end-tax", title: "연말정산 계산기", desc: "예상 환급·추가납부 즉시 계산 + 절세 시뮬레이터", kind: "calculator" },
      { href: "/year-end-tax-preview", title: "홈택스 미리보기 이용법", desc: "운영 기간·이용 절차·확인 포인트", kind: "guide" },
      { href: "/guides/hometax-year-end-preview-2026", title: "간소화 경우별 할 일", desc: "이직·퇴사·부모님 자료 동의", kind: "guide" },
    ],
  },
  {
    id: "december",
    period: "~ 12월 31일",
    title: "공제 지출 마감일 확인",
    desc: "연금저축·IRP 납입, 카드 사용액, 기부금 등 12월 31일까지 낸 돈만 2026년 귀속 공제에 들어갑니다.",
    entries: [
      { href: "/year-end-tax-checklist", title: "연말정산 체크리스트", desc: "제출 전 점검 40+ 항목", kind: "checklist" },
      { href: "/guides/tax-refund-mistakes-2026", title: "놓친 공제 점검", desc: "월세·안경·교복 — 점검 목록", kind: "guide" },
      { href: "/credit-card-deduction-2026", title: "신용카드 공제 계산기", desc: "자녀 수별 한도·공제액 계산", kind: "calculator" },
      { href: "/rent-tax-credit-2026", title: "월세 세액공제 계산기", desc: "요건 판정 + 환급액 계산", kind: "calculator" },
    ],
  },
  {
    id: "january",
    period: "1월",
    title: "간소화 자료 확인·회사 제출",
    desc: "간소화 서비스(1월 15일 개통)에서 자료를 확인하고, 누락분은 영수증을 직접 챙겨 회사에 제출합니다.",
    entries: [
      { href: "/medical-tax-credit-2026", title: "의료비 세액공제 계산기", desc: "3% 문턱 넘는지 먼저 확인", kind: "calculator" },
      // 2026-09-05 L14' — /year-end-tax 중복 등재(preview 단계와 중복)를 R2 판정기로 치환 (항목 수 불변)
      { href: "/calc/dependent-check", title: "부양가족 인적공제 판정기", desc: "회사 제출 전 부모님·자녀 기본공제 가능 여부 판정", kind: "calculator" },
      { href: "/calc/year-end-bonus-tax", title: "연말 상여금 세금 계산기", desc: "12~1월 상여금 세후 확인", kind: "calculator" },
    ],
  },
  {
    id: "refund",
    period: "2월 ~ 3월",
    title: "환급 확인",
    desc: "정산 결과는 보통 2월 급여에 반영됩니다(회사별 상이). 명세서의 연말정산 항목으로 환급·추가납부를 확인하세요.",
    entries: [
      { href: "/table/2027/monthly", title: "월급 실수령액표", desc: "환급 반영된 2월 월급 확인", kind: "calculator" },
      { href: "/guides/year-end-tax-refund-secrets-2026", title: "환급 더 받는 비법", desc: "놓치기 쉬운 공제 총정리", kind: "guide" },
      // 2026-12-27: 12월 단계에 있던 이 쪽이 결과 보는 법으로 바뀌어 '놓친 공제 점검'과 자리를 바꿨다 (단계마다 카드 수 불변)
      { href: "/year-end-tax-settlement-2026", title: "결과 보는 법", desc: "차감징수세액 읽기", kind: "guide" },
    ],
  },
  {
    id: "missed",
    period: "놓쳤다면",
    title: "중도퇴사·누락 공제 구제",
    desc: "퇴사·이직으로 정산을 못 했거나 공제를 빠뜨렸다면 5월 종합소득세 신고(또는 경정청구)로 돌려받을 수 있습니다.",
    entries: [
      { href: "/year-end-tax-mid-resign", title: "중도퇴사 연말정산", desc: "퇴사·이직자 환급 방법 총정리", kind: "guide" },
      { href: "/year-end-tax-2026", title: "5월 종합소득세 신고", desc: "프리랜서·N잡러·누락 공제 신고", kind: "guide" },
      { href: "/income-tax-2026", title: "종합소득세 계산기", desc: "누진세율 즉시 산출", kind: "calculator" },
    ],
  },
];

export interface YearEndCalendarRow {
  period: string;
  event: string;
  note: string;
}

/** 시즌 캘린더 — 국세청 발표 일정만. 7행 고정(CalcResultAd 위라 행 수·문구 폭이 늘면 광고가 내려간다) */
export const YEAR_END_CALENDAR: YearEndCalendarRow[] = [
  // 2026-11-13: 국세청 2026-10-23 안내(정책브리핑 newsId=148974171) 이용 기간 10.28.~12.18. 확정 반영
  { period: "10월 28일~12월 18일", event: "홈택스 '연말정산 미리보기' 운영", note: "1~9월 카드 사용액 기반 예상 세액 확인 — 2026년 운영 종료" },
  { period: "12월 31일", event: "공제 대상 지출 마감", note: "연금저축·IRP·기부금·카드 사용액 등 2026년 귀속 기준일" },
  { period: "1월 15일(금)", event: "간소화 서비스 개통", note: "국세청이 수집한 공제 자료 일괄 확인" },
  { period: "1월 말~2월 초", event: "회사 서류 제출", note: "회사별 마감일 상이 — 누락 영수증(월세·안경 등)은 직접 제출" },
  { period: "2월 급여일", event: "환급·추가납부 반영", note: "환급일은 회사 공지, 추가납부는 분납 가능" },
  { period: "3월 10일", event: "회사 원천세 신고 마감", note: "지급명세서 제출 기한 — 직원 할 일 없음" },
  { period: "5월", event: "종합소득세 신고·경정청구", note: "누락 공제 구제, 중도퇴사자·프리랜서 신고 기간" },
];

export interface YearEndNewsRow {
  date: string;
  text: string;
}

/**
 * 뉴스·변경사항 타임라인 — 확정 사실만 (갱신: 10월 말·12월·1월)
 * ★행 수 고정 — 새 소식은 가장 오래된 행과 폭 맞춰 교체(CalcResultAd 와 InArticleAd 사이 광고 위 목록,
 *   seasonAboveAdListGuard.test.ts 가 3행 고정). 행 수를 바꿔야 하면 실측 스윕으로 광고 위 높이 불변을 먼저 증명한다.
 * 2026-11-18 R5 CALC2 RL-27 (10월 176de7d0e0c6·7643fb4ed1d0 SEASON-05 재착지): 2026년 귀속에 적용되는 확정 개정만 남긴다.
 *   1행 = 조세특례제한법 §126의2⑩(법률 제21223호 2025-12-23 — 총급여 7천만원 이하 자녀 1명 350만·2명 이상 400만원, 초과 275만·300만원),
 *   3행 = 소득세법 §59의4③(대학생 교육비 소득요건 폐지·초등 1~2학년 예체능 학원비) + 조특법 §95의2②(주소를 달리하는 배우자 월세).
 *   2행(보육수당 자녀 1인당 월 20만원, 2026 개정)은 그대로 둔다 — 10월안의 2행(고향사랑 40%)은 11/2 에 2행이 '보육수당'으로 좁아진 뒤라
 *   413~440px 화면에서 한 줄 늘어 쓰지 않았다. 종전 3행(세제개편안 발표 — 국회 통과 시)은 투표 전 정부안이라 뺐다(2026-12-22 공포된 개정 내용은
 *   허브 마지막 광고 아래 YEAR_END_REFORM_2027 블록에 있다). 세 행 합계 줄 수는 120~1300px 글 폭에서 종전보다 늘지 않는다(서브셋 글꼴 모형).
 */
export const YEAR_END_NEWS: YearEndNewsRow[] = [
  { date: "2026-01", text: "카드 공제 한도 자녀 1명 +50만·2명 이상 +100만원(7천만원 초과 절반)" },
  { date: "2026-01", text: "보육수당 비과세 한도 자녀 1인당 월 20만원 적용" },
  { date: "2026-01", text: "대학생 교육비 소득요건 폐지·초1~2 예체능 학원비·별거 배우자 월세 공제" },
];

/**
 * 허브 맨 끝(마지막 광고 MultiplexAd·RelatedCalculators 아래) '연말정산 시즌 도구 더 보기' — TS-08 2026-09-29 작성,
 * 2026-11-01 B30 이식. RelatedCalculators(limit 4)가 yearEnd 앞 4개만 보여 빠져 있던 시즌 도구. 라벨은 각 페이지 실제 이름.
 */
export const YEAR_END_MORE_TOOLS: YearEndStepEntry[] = [
  { href: "/donation-tax-credit-2026", title: "기부금 세액공제 계산기", desc: "고향사랑·정치자금 구간별 공제", kind: "calculator" },
  { href: "/calc/dual-income-year-end", title: "맞벌이 연말정산 몰아주기 계산기", desc: "부부 중 누가 공제받을지 비교", kind: "calculator" },
  { href: "/calc/child-deduction", title: "자녀 인적공제·세액공제 계산기", desc: "자녀 수·나이별 공제 계산", kind: "calculator" },
  { href: "/calc/january-bonus", title: "13월의 월급 시뮬레이터", desc: "환급 예상액 미리 보기", kind: "calculator" },
  { href: "/tools/finance/irp", title: "IRP·연금저축 세액공제 계산기", desc: "12월 31일 납입분까지 공제", kind: "calculator" },
  { href: "/calc/smb-income-tax-break", title: "중소기업 취업자 소득세 감면 계산기", desc: "청년 90%·감면 한도 반영", kind: "calculator" },
  { href: "/tax-reform-2026", title: "2027년 달라지는 제도", desc: "2027년 귀속부터 달라지는 공제", kind: "guide" },
];

/** 항목별 자세한 글 — 허브의 마지막 광고 아래 목록 전용(2026-12-25). 다른 쪽에서 거의 잇지 않던 시즌 글만 모았다. */
export const YEAR_END_MORE_GUIDES: { href: string; title: string }[] = [
  { href: "/guides/child-education-deduction-limit-2026", title: "자녀 교육비 — 300만·900만원 한도와 예체능 학원비" },
  { href: "/guides/donation-tax-credit", title: "기부금 — 공제율과 한도, 못 받은 금액 이월" },
  { href: "/guides/insurance-100man-limit-2026", title: "보장성 보험료 — 100만원 한도 12%" },
  { href: "/guides/couple-split-bonus-year-2026", title: "맞벌이 — 성과급 받은 해 몰아주기" },
  { href: "/guides/dependent-check-before-bonus-2026", title: "부모님 피부양자 — 소득 2,000만원 점검" },
  { href: "/guides/newlywed-tax-benefits-2026", title: "신혼부부 — 결혼 첫해 세금 혜택" },
  { href: "/guides/moving-company-bonus-2026", title: "이직한 해 — 전 직장 성과급 합산" },
  { href: "/guides/isa-maturity-tax-saving-2026", title: "ISA 만기 — 비과세와 연금계좌 이전" },
];

export interface YearEndReformRow {
  item: string;
  /** 종전(2026년 귀속까지) */
  now: string;
  /** 공포된 개정법(2027년 귀속부터) */
  after: string;
}

/**
 * 2026년 세법개정(공포본) — 허브(/year-end-tax-2027) 마지막 광고(MultiplexAd) 아래 날짜 박힌 블록
 * (2026-12-25: 정부안 표를 국회 통과·공포 내용으로 다시 씀).
 * 출처(2026-12-25 국가법령정보센터 공포본 조문·부칙 직접 확인) — 국회 본회의 2026-12-02 의결, 2026-12-22 공포, 2027-01-01 시행:
 *   조세특례제한법 법률 제22152호 — §126의2(대중교통 별도 공제율 삭제·전통시장 40% 유지·문화체육 총급여 요건 삭제·추가한도
 *     200/100만원, 부칙 §68 시행 전 사용분은 종전), §95의2(월세 1,400만원·대통령령으로 정하는 청년 17% 2027-01-01~2029-12-31
 *     지급분, 부칙 §55 시행 전 지급분은 종전), §92(2026-12-31 이전 혼인신고, 연장 없음), §58(고향사랑 10만원 초과 20만원 이하
 *     구간 지역별 40%·50%, 부칙 §51 시행 전 기부분은 종전)
 *   소득세법 법률 제22151호 — §50(소득금액 300만원·총급여 750만원, 부칙 §20), §59의2③ 삭제(출산·입양, 부칙 §21 시행 전 출산·입양은
 *     종전), §59의3(청년 퇴직연금계좌 15%, 부칙 §10 시행 이후 납입분), §59의4③1라(취학 전 학원비 = 예능 학원·체육시설, 부칙 §22),
 *     §52⑤3(장기주택저당차입금 실제 거주, 부칙 §8② 시행 전 차입분은 2029년까지 종전)
 * ★청년 나이·학원과 체육시설 범위는 시행령 몫이라 숫자로 적지 않는다. 출산·혼인 재정지원(대체 제도)은 확정으로 쓰지 않는다.
 *   고향사랑 지역 구분: 재정경제부 「2027년부터 이렇게 달라집니다」(2026-12-31) 18쪽 — 행정안전부고시 제2026-66호의 3·4권역 50%, 4권역 20만원 초과 25%(2027-01-02 확인).
 */
export const YEAR_END_REFORM_2027: {
  label: string;
  /** 국회 본회의 의결일 */
  passed: string;
  /** 공포일 */
  promulgated: string;
  /** 공포본 조문을 확인한 날 (YYYY-MM-DD, 화면에 날짜로 표기) */
  checkedOn: string;
  sources: { label: string; href: string }[];
  rows: YearEndReformRow[];
} = {
  label: "국회 통과 완료 — 2027년 귀속부터",
  passed: "2026-12-02",
  promulgated: "2026-12-22",
  checkedOn: "2027-01-02",
  sources: [
    { label: "조세특례제한법(법률 제22152호)", href: "https://www.law.go.kr/법령/조세특례제한법/(22152,20261222)" },
    { label: "소득세법(법률 제22151호)", href: "https://www.law.go.kr/법령/소득세법/(22151,20261222)" },
    { label: "행정안전부고시 제2026-66호(권역)", href: "https://www.law.go.kr/행정규칙/지방우대지수운영및관리규정" },
  ],
  rows: [
    {
      item: "월세 세액공제",
      now: "월세 연 1,000만원 한도, 15%(총급여 5,500만원 이하 17%)",
      after: "2027년 지급분부터 연 1,400만원 한도. 총급여 8,000만원 이하 청년은 2029년 지급분까지 17%(청년 나이는 시행령에서 정함)",
    },
    {
      item: "부양가족 기본공제 소득요건",
      now: "연 소득금액 100만원(근로소득만 있으면 총급여 500만원) 이하",
      after: "300만원(근로소득만 있으면 총급여 750만원) 이하",
    },
    {
      item: "신용카드 대중교통 사용분",
      now: "40% 공제",
      after: "별도 공제율이 없어지고 결제수단별(신용 15%·체크 30%)로 공제. 전통시장 40%는 그대로",
    },
    {
      item: "신용카드 추가공제 한도",
      now: "총급여 7천만원 이하 300만원·초과 200만원",
      after: "200만원·100만원. 도서·공연·체육시설 등 30% 공제는 총급여 요건이 없어짐",
    },
    {
      item: "출산·입양 세액공제",
      now: "첫째 30만원·둘째 50만원·셋째 이상 70만원",
      after: "2027년 출산·입양분부터 없어짐. 2026년 출산·입양은 2026년 귀속 정산에서 그대로 공제",
    },
    {
      item: "혼인세액공제",
      // 기간·금액은 정본 상수에서 — 조특법 §92①·부칙(법률 제20617호) 제14조: 2024-01-01~2026-12-31 혼인신고분
      now: `${MARRIAGE_CREDIT_WINDOW} 혼인신고한 해에 1명당 ${formatManwonKorean(MARRIAGE_CREDIT_2026.AMOUNT / 10_000)}(생애 1회)`,
      after: "연장되지 않아 2027년 혼인신고부터는 공제 없음",
    },
    {
      item: "취학 전 아동 학원비",
      now: "주 1회 이상 다니는 학원·체육시설 교육비 15%",
      after: "2027년 지급분부터 예능 학원과 체육시설만 대상(범위는 시행령에서 정함)",
    },
    {
      item: "주택담보대출 이자 소득공제",
      now: "세대주는 실제 거주하지 않아도 다른 요건을 갖추면 공제",
      after: "2027년에 새로 받는 대출부터 그 집에 실제 거주해야 공제(취학·질병 요양·근무 사정은 예외 있음). 2026년까지 받은 대출은 2029년 이자까지 종전 기준",
    },
    {
      item: "청년 퇴직연금(IRP) 세액공제율",
      now: "총급여 5,500만원 이하 15%·초과 12%",
      after: "2027년 납입분부터 청년은 총급여와 관계없이 15%(청년 나이는 시행령에서 정함)",
    },
    {
      item: "고향사랑기부금 10만원 초과 20만원 이하",
      now: "40%",
      after: "2027년 기부분부터 행정안전부가 나눈 3·4권역(제주도, 제천시, 금산군, 울릉군 등)은 50%, 나머지는 40%. 4권역은 20만원을 넘는 돈도 15%가 아니라 25%",
    },
  ],
};
