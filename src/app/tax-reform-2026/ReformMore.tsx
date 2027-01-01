// src/app/tax-reform-2026/ReformMore.tsx
//
// '2027년 달라지는 제도'의 긴 글 — 마지막 광고(HomeTopAd) 아래에만 렌더한다 (2026-12-27).
// 세법 카드(종전에 광고 사이에 있던 것 그대로), 없어지는 공제, 보험·휴가·수당의 자세한 설명, 그대로인 것, 줄마다의 근거.
//
// 2027-01-02: 정부 책자 「2027년부터 이렇게 달라집니다」(econedu.go.kr, 350건)와 견주어 고쳤다. 쪽 번호는 그 책자의 쪽이다.
//   청년일자리도약장려금 123쪽, 청년 첫취업지원제도 136쪽, 점심밥 288쪽, 노동자 휴가지원 175쪽, 생계비계좌 45쪽, 청년월세 144쪽, 예비군 328쪽,
//   유아 무상교육 77쪽, 첫 연금보험료 109쪽, 생계급여 113쪽, 아동기본수당·아이맞이지원금의 우대지역(3·4권역) 114·115쪽, 연차 121쪽, 임금 구분지급 133쪽, 육아수당 122쪽, 감면 권역 17·18쪽, 생산적금융 ISA 21쪽
//   두루누리: 고용노동부고시 제2026-93호 제4~6조(60/100, 근로자 월 13,800원까지, 재산 6억원·종합소득 4,300만원 미만, 36개월),
//     보건복지부고시 제2026-314호(2026-12-31, 국민연금공단 안내 80% → 60%)
//   권역: 행정안전부고시 제2026-66호 「지방우대지수 운영 및 관리 규정」 별표(2026-11-03)
//   조기재취업수당: 공포된 고용보험법 시행령(대통령령 제37052호) 제86조에 신청기한을 줄이는 내용이 없다
//   아동기본수당·기초연금 법안: 2026-12-21 국회 법제사법위원회 통과, 12-31 까지 본회의 의결 없음(세계일보 2027-01-01, 베이비뉴스 2027-01-01)
//
// 출처 원문 (따로 적지 않은 것은 모두 2026-12-27 에 열어 봄)
//   소득세법 법률 제22151호·조세특례제한법 제22152호·종합부동산세법 제22153호 (2026-12-22 공포, 조문과 부칙. 세법 카드는 2026-12-25 확인)
//   국민연금법 [시행 2027. 1. 1.] §18①·§19①·§100의5, 법률 제22096호 부칙 §1~3, 제21689호 부칙 §1·2, 시행령 §5③④
//   보건복지부 list_no=1492125(크레딧: 18개월이 더해지면 월 38,620원, 2026년 A값 3,193,511원·소득대체율 43%), 1492919(2009년생 첫 보험료)
//   고용산재보험료징수법 [시행 2027. 1. 1.] §13②·§16의3·§16의10, 법률 제21472호 부칙 §2(보수총액 2027-03-15)·§3(신고하지 않은 사업장)
//   고용보험법 [시행 2027. 1. 1.] §10①2·②, 법률 제21473호 부칙 §2 · 시행령 §95(육아휴직 급여 상한 250/200/160만원)
//   근로기준법 [시행 2027. 6. 10.] §54①·§60⑤⑨ (법률 제21784호), §44의4 (법률 제21533호 부칙 §1·2 — 시행 뒤 맺는 도급계약부터)
//     시행령안: 연차 '반일·연 5일' bbs_seq=20260700444 · 임금비용 구분지급은 공포됨(시행령 제24조의2, 대통령령 제37054호, 2026-12-31)
//   산업안전보건법 [시행 2027. 4. 28.] §51·§52 (법률 제22122호, 2026-10-27 공포, 부칙 §1)
//   남녀고용평등법 §19⑥⑦(단기 육아휴직, 2026-08-20)·§18의2 등(2026-09-18)·§18의3(난임치료휴가, 2026-11-27)
//   근로자퇴직급여 보장법 법률 제21475호 부칙 §2, 고용노동부 news_seq=20457(푸른씨앗 50명 미만 → 100명 미만), §44(퇴직금 체불 처벌 3년·3천만원 → 5년·5천만원, 2026-09-18)
//   아동수당법 법률 제21489호 부칙 §2(2027년 10세, 2017년생 2029년까지)·제22101호 부칙 §1·2(2027-01-21 이후 출생아)
//   보건복지부 list_no=1491453(기준 중위소득), 고용노동부 news_seq=20433(구직촉진수당)·20378(4시간 근무 휴게)
//   금융위원회 no010101/88309(청년미래적금 3차 모집, 15·25%), 국제뉴스 2026-12-24(서민금융진흥원 소급 신청 1월 8일까지)
//   국세청 근로장려금 신청기간(cntntsId=238977): 2026년 하반기분 2027. 3. 1.~3. 15.
//   인구전략위원회 korea.kr newsId=156794927(2026-12-22): 혼인지원금 100만원(개인별 50만원, 하반기부터 신청·지급), 아이맞이지원금·아동기본수당 금액, 방과후 이용권 3·4학년
//   조세특례제한법 §19②(성과공유 중소기업 경영성과급, 총급여 7천만원 초과 제외 → 8천만원 이상 제외, 부칙 §6), §91의29③(ISA 청년 소득공제), §91의31(우리아이자립펀드), §104의27(고배당)
//   근로기준법 §107(임금 체불 5년·5천만원, 법률 제21533호, 2026-10-08), 장애인고용촉진법 시행령 §25(2027년 3.3%), 산업안전보건법 §175④2의2(위험성평가 과태료, 법률 제21374호 부칙 §1)
//   국민건강보험법 시행령 §41④(보수 외 소득 연 2천만원) — 1천만원으로 낮추는 안은 2026-07-23 건정심 소위 보고(세계일보 2026-07-27), 12-27 까지 입법예고 없음
//   국회예산정책처 releasesView idx=9605 — 화면의 날짜는 발표일 2026-12-18
import { Fragment } from "react";
import Link from "@/components/AppLink";
import {
  BOOKLET,
  CHECKED_ON,
  CHECKED_ON_KO,
  DATED_CHANGES,
  DURUNURI_EXAMPLE,
  LEAVE_PAY_CAPS,
  RATE_LABELS_2027 as R27,
  num,
} from "@/lib/changes2027";
import { YEAR_END_REFORM_2027 } from "@/data/yearEndTaxHub";
import { PENSION_BASE_2026 } from "@/lib/taxConstants2026";

const H2 = "text-xl sm:text-2xl font-black text-navy mb-2 scroll-mt-28";
const H3 = "text-base font-black text-navy mb-3 mt-8";
const P = "text-sm leading-7 text-muted-blue";
const LINK = "font-bold text-electric hover:underline";

/** 카드의 상태 표시 — 법에 숫자가 없는 항목만 '시행령 대기' */
const PASSED = "국회 통과 완료";
const DECREE_PENDING = "시행령 대기";

// 직장인·연말정산 관련 (조세특례제한법 제22152호·소득세법 제22151호)
const WORKER_ITEMS = [
  {
    title: "부양가족 인적공제 소득요건 100만 → 300만원 완화",
    detail:
      "배우자·부양가족 기본공제(1인당 150만원)의 소득금액 요건이 2027년 귀속부터 연 100만원 이하에서 300만원 이하로 오릅니다. 근로소득만 있는 가족은 총급여 500만원 이하 → 750만원 이하입니다. 파트타임으로 일하는 배우자·부모님이 공제 대상에 새로 들어올 수 있습니다.",
    tag: "연말정산",
  },
  {
    title: "월세 세액공제 한도 연 1,000만 → 1,400만원",
    detail:
      "2027년에 내는 월세부터 연 1,400만원까지 공제합니다. 총급여 8,000만원 이하 청년은 2029년 월세까지 17%입니다(나이는 시행령).",
    tag: "주거",
  },
  {
    title: "전세대출 원리금 소득공제 — 무주택 부부 각각 적용",
    detail:
      "주소가 다른 배우자도 요건을 갖추면 2027년 상환분부터 공제받습니다. 부부합산 한도는 연 400만원입니다.",
    tag: "주거",
  },
  {
    title: "출산·보육 비과세 확대",
    detail:
      "2027년 지급분부터 임신 기간에 받는 출산지원금과 위탁아동 보육수당(월 20만원까지)도 비과세가 적용됩니다.",
    tag: "가족",
  },
  {
    title: "근로장려금(EITC) 최대 360만원으로 확대",
    detail:
      "2027년 소득부터 최대지급액이 단독 165→180만원, 홑벌이 285→310만원, 맞벌이 330→360만원으로 오르고, 소득요건도 단독 2,200→2,600만원, 홑벌이 3,200→3,700만원, 맞벌이 4,400→5,200만원으로 완화됩니다. 첫 신청은 2027년 9월입니다.",
    tag: "근로소득",
  },
];

// 부동산 세제 (종합부동산세법 제22153호 §8·§9, 소득세법 제22151호 §95·부칙 §1)
const REALESTATE_ITEMS: { title: string; detail: string; tag: string; status?: string }[] = [
  {
    title: "종부세 1주택 기본공제 — 실거주 14억·비거주 12억",
    detail:
      "1세대 1주택 기본공제 12억원이 2027년분부터 실제 거주하면 14억원으로 오릅니다. 거주하지 않는 1주택은 12억원 그대로입니다(9억원으로 낮추는 안은 9월 1일 정부안 확정 때 철회돼 현행 12억원 유지로 정리됐습니다).",
    tag: "종부세",
  },
  {
    title: "종부세 공동명의·다주택 기본공제",
    detail:
      "부부 공동명의 1주택은 거주하면 각 9억원, 거주하지 않으면 각 6억원을 뺍니다. 그 밖의 경우 9억원이던 기본공제는 4억원에 거주주택 비중만큼(최대 5억원)을 더한 금액으로 바뀝니다.",
    tag: "종부세",
  },
  {
    title: "종부세 과세체계 — 주택 수 → 주택가액 기준 일원화",
    detail:
      "과세표준 6~12억원 세율이 2027년분부터 1.0%에서 1.3%로, 2주택 이하의 12억원 초과 구간은 1.3~2.7%에서 1.5~3.5%로 오릅니다. 주택 수에 따라 다른 세율표는 2028년분부터 하나로 합쳐집니다(12억원 초과 2.0~5.0%). 세부담상한은 현행 150%가 유지됩니다.",
    tag: "종부세",
  },
  {
    title: "공정시장가액비율 60% → 70% 이상",
    detail:
      "종부세 과세표준에 곱하는 비율의 범위를 법에서 70~100%로 정했습니다. 정부안은 1세대 1주택·지방 2주택 이하 70%, 3주택 이상 2027년 70%·2028년 80%였고, 확정 비율은 시행령에서 정합니다.",
    tag: "종부세",
    status: DECREE_PENDING,
  },
  {
    title: "양도세 장기보유특별공제 — 실거주 중심 재편",
    detail:
      "2028년 양도분부터 주택 공제를 거주 기간 중심의 장기거주 소득공제로 바꿉니다. 2027년까지 파는 집은 종전 기준입니다.",
    tag: "양도세",
  },
];

// 공포된 법에서 없어지거나 줄어드는 공제 (YE-06 섹션을 2026-12-25 공포본으로 갱신)
const PHASEOUT_ITEMS = [
  {
    title: "출산·입양, 혼인 세액공제 종료",
    detail:
      "출산·입양 세액공제(첫째 30만원, 둘째 50만원, 셋째 이상 70만원)는 2027년 출산·입양분부터 없어지고, 혼인세액공제(혼인신고한 해에 1명당 50만원, 생애 1회)는 2026년 12월 31일 혼인신고분까지로 끝납니다. 2026년에 출산·입양하거나 혼인신고했다면 2027년 1~2월 연말정산(2026년 귀속)에서 그대로 공제받습니다. 정부는 세액공제 대신 직접 재정지원으로 바꿉니다. 2027년 1월 1일부터 혼인신고하는 부부에게는 혼인지원금 100만원(1명 50만원)을 주고, 신청은 하반기부터 받을 예정입니다(인구전략위원회, 2026년 12월 22일). 출산 지원은 아래 '혼인·출산 지원과 수당'에 적었습니다.",
    tag: "가족",
  },
  {
    title: "신용카드 대중교통 추가공제(40%) 폐지",
    detail:
      "대중교통 사용분에 주던 40% 공제율이 2027년 사용분부터 없어지고 결제수단별 기본공제율(신용카드 15%, 체크카드·현금영수증 30%)로 공제합니다. 전통시장 40%는 그대로입니다. 추가공제 한도는 총급여 7천만원 이하 300만→200만원, 초과 200만→100만원으로 낮아지고, 도서·공연·체육시설 등 30% 공제의 총급여 7천만원 이하 요건은 없어집니다. 2026년 사용분에는 40%가 그대로 적용됩니다.",
    tag: "연말정산",
  },
];

/** 위 카드에 없는 개정 항목. 연말정산 네 줄은 허브(/year-end-tax-2027)와 같은 자료를 그대로 쓴다. */
const MORE_YEAR_END_ITEMS = [
  "취학 전 아동 학원비",
  "주택담보대출 이자 소득공제",
  "청년 퇴직연금(IRP) 세액공제율",
  "고향사랑기부금 10만원 초과 20만원 이하",
];
const MORE_REFORM_ROWS: { item: string; after: string }[] = [
  {
    item: "프리랜서(인적용역) 원천징수",
    after: "2027년 1월 1일 지급분부터 3.3%에서 2.2%로 낮아짐. 100만원에서 떼는 돈은 33,000원에서 22,000원으로. 의료보건 용역·보험모집·방문판매·음료품 배달은 3.3% 유지",
  },
  {
    item: "중소기업 취업자 소득세 감면",
    after:
      "취업 기한이 2026년 12월 31일에서 2029년 12월 31일로 늘어남. 청년은 회사가 있는 지역에 따라 5·6·7·10년 동안 90%, 60세 이상·장애인·경력단절 근로자는 3년 동안 70~90%. 지역은 행정안전부의 지방우대 권역으로 나눔(1권역 서울·인천·경기 등, 4권역 통영시·금산군·울릉군 등). 한 해 200만원까지. 2026년까지 취업한 사람도 2025년 12월 31일 전에 감면기간이 끝나지 않았다면 2027년 소득부터 새 기간을 적용",
  },
  {
    item: "중소기업 경영성과급의 소득세 감면",
    after:
      "성과공유 중소기업에서 받는 경영성과급의 소득세를 50% 줄여 주는 대상이 총급여 7,000만원 이하에서 8,000만원 미만으로 넓어짐. 2027년 12월 31일까지 받는 성과급(조세특례제한법 제19조 제2항)",
  },
  ...YEAR_END_REFORM_2027.rows.filter((row) => MORE_YEAR_END_ITEMS.includes(row.item)),
  {
    item: "생산적금융 ISA",
    after: "2027년 신설. 3년 이상, 연 2,000만원·총 2억원까지 국내 주식 등에 투자하며 이자·배당 비과세. 총급여 7,500만원 이하 청년은 넣은 돈의 10%(연 200만원까지)를 소득공제. 일반 ISA 한도는 그대로. 정부는 2027년 상반기에 상품이 나온다고 안내",
  },
  {
    item: "청년미래적금",
    after:
      "소득 기준이 없어짐(최근 3년 안에 금융소득종합과세 대상이었던 사람은 제외). 정부기여금은 우대형이 12%에서 15%로, 지방 중소기업 직원은 25%. 이미 우대형에 든 지방 중소기업 직원은 2027년 1월 8일까지 신청해야 25%를 받음",
  },
  {
    item: "농협·신협·새마을금고 예탁금의 이자 소득세",
    after:
      "총급여 7,000만원을 넘는 조합원은 2026년 가입분 5%, 2027년 가입분부터 9%. 농어민과 총급여 7,000만원 이하 조합원은 2028년까지 가입하면 비과세(1명당 3,000만원까지)",
  },
  {
    item: "외국인 근로자 단일세율",
    after: "2027년 소득부터 19%에서 21%로 오름. 2029년 12월 31일까지 한국에서 일을 시작한 사람이 고를 수 있음",
  },
  {
    item: "장병내일준비적금 이자 비과세",
    after: "2029년 12월 31일 가입분까지 이어짐. 월 55만원까지",
  },
  {
    item: "가상자산 과세",
    after: "2027년 1월 1일에서 2029년 1월 1일로 2년 미뤄짐",
  },
  {
    item: "조정대상지역 다주택 양도세 중과",
    after:
      "2주택 가산세율이 2027년 5%p·2028년 10%p, 3주택 이상은 10%p·15%p로 한시 완화(대상 주택은 시행령에서 정함). 2026년 5월 10일~12월 31일에 판 대상 주택도 2027년 이후 신고하면 5%p·10%p를 적용",
  },
  {
    item: "장기거주 1주택 양도소득 기본공제",
    after: "2027년 양도분부터 10년 이상 거주한 30억원 이하 1주택은 기본공제 250만원이 2,500만원으로 늘어남",
  },
];

/** 법에 범위·원칙만 있고 숫자나 대상은 시행령에서 정하는 것 */
const DECREE_ITEMS = [
  "종부세 공정시장가액비율(법은 70~100% 범위)",
  "양도세 중과가 완화되는 다주택자의 대상 주택",
  "월세·퇴직연금 우대를 받는 청년의 나이",
  "취학 전 학원비 공제 대상 학원·체육시설의 범위",
];

const INSURANCE_ROWS: [string, string][] = [
  [
    "군 복무 크레딧",
    "2027년 1월 1일부터 복무를 마치는 사람은 복무한 기간이 모두 국민연금 가입기간에 더해집니다. 종전에는 12개월까지였습니다. 보건복지부 계산으로는 18개월이 더해지면 연금이 월 38,620원 늘어납니다(2026년 기준).",
  ],
  ["둘째 출산 크레딧", "2027년부터 얻는 둘째 자녀는 12개월이 아니라 15개월을 더해 줍니다."],
  [
    "첫 보험료 지원",
    "2027년에 18세가 되는 2009년생부터, 신청하면 국민연금 보험료 1개월분을 나라가 냅니다. 6월까지는 약 4만 1천원, 7월부터는 약 4만 2천원입니다. 27세가 되기 전까지 한 번입니다.",
  ],
  [
    "두루누리 보험료 지원",
    `10명 미만 회사에서 월급 270만원 미만을 받고, 신청하기 전 1년 동안 직장 가입 이력이 없던 사람의 국민연금과 고용보험료를 나라가 나눠 내는 제도입니다. 2027년 1월 1일부터 지원율이 80%에서 60%로 낮아졌습니다. ${DURUNURI_EXAMPLE}. 재산 6억원 미만, 종합소득 연 4,300만원 미만이어야 하고 36개월까지 받는 것은 그대로입니다.`,
  ],
  [
    "국민연금 상한과 하한",
    `보험료를 매기는 월 소득은 ${num(PENSION_BASE_2026.MIN_MONTHLY / 10_000)}만원에서 ${num(PENSION_BASE_2026.MAX_MONTHLY / 10_000)}만원까지입니다. 7월부터 쓸 새 금액은 2027년 3월 31일까지 고시합니다.`,
  ],
  [
    "고용보험료 계산",
    "회사가 매달 월급을 신고하고 그 금액으로 보험료를 정합니다. 2026년에 준 급여는 2027년 3월 15일까지 마지막으로 한꺼번에 신고합니다. 매달 신고하지 않는 회사는 2027년 한 해 종전처럼 평균 월급으로 계산합니다.",
  ],
  [
    "고용보험 가입",
    "근로시간 대신 월 보수로 가입 대상을 가립니다. 일용근로자와 한 곳에서 3개월 이상 이어서 일하는 사람은 금액과 관계없이 듭니다. 여러 곳에서 일해 합친 보수가 80만원 이상이면 신청해서 들 수 있습니다(고용보험법 제10조). 실업급여를 받는 동안 취업으로 보는 기준도 월 60시간에서 월 보수 80만원으로 바뀌었습니다(같은 법 시행규칙 제92조).",
  ],
  [
    "조기재취업수당 신청기한",
    "실업급여를 다 받기 전에 다시 취업한 사람이 받는 돈으로, 3년 안에 신청하면 됩니다. 12개월로 줄이는 안이 2026년 9월에 나왔지만, 12월 31일 공포된 시행령에는 들어가지 않았습니다.",
  ],
  ["푸른씨앗", "근로복지공단이 운영하는 중소기업 퇴직연금입니다. 들 수 있는 회사가 50명 미만에서 100명 미만으로 넓어집니다."],
];

const LEAVE_ROWS: [string, string][] = [
  [
    "1월 1일 이후의 도급계약: 임금 따로 지급",
    "원청은 도급금액 가운데 하청 근로자의 임금에 해당하는 돈을 따로 떼어 매달 줘야 합니다(근로기준법 제44조의4). 3,000만원 이상 공공 공사, 50억원 이상 민간 공사(2027년에는 시공능력 순위가 높은 회사부터), 한 척에 500억원 이상인 선박 건조·수리가 대상입니다. 선박은 2028년 240억원, 2029년 120억원으로 낮아집니다(시행령 제24조의2).",
  ],
  [
    "1월 1일: 장애인 고용과 위험성평가",
    "민간기업(50명 이상)의 장애인 의무고용률이 3.1%에서 3.3%로 오릅니다. 위험성평가를 하지 않은 회사는 1,000만원까지 과태료를 냅니다. 50명 이상 사업장(건설업은 공사금액 50억원 이상)이 2027년부터이고, 그보다 작은 사업장은 2028년부터입니다.",
  ],
  [
    "4월 28일: 작업중지",
    "산업재해가 일어날 급박한 위험이 있을 때뿐 아니라 우려될 때도 일을 멈추고 대피할 수 있습니다. 회사에 필요한 조치를 요구할 수도 있습니다. 이 일로 해고되거나 불이익을 받으면 노동위원회에 구제를 신청합니다(산업안전보건법 제51조·제52조).",
  ],
  [
    "6월 10일: 연차 나눠 쓰기",
    "근로자가 나눠 쓰겠다고 청구하면 회사가 줘야 합니다(근로기준법 제60조 제5항). 시행령안은 반일 단위로 한 해 5일까지이고, 공포되면 확정됩니다.",
  ],
  ["6월 10일: 연차 사용 불이익 금지", "연차를 청구하거나 썼다는 이유로 해고하거나 불이익을 주지 못합니다(근로기준법 제60조 제9항). 어기면 500만원 이하의 벌금입니다."],
  [
    "법안 단계: 퇴직금을 회사 밖에 쌓기",
    "2026년 12월 16일 발의된 법안입니다. 통과하면 100명 이상 회사는 2028년, 10명 이상은 2029년, 10명 미만은 2030년부터 퇴직금을 회사 밖에 쌓아야 합니다.",
  ],
];

/** 2026년에 먼저 시작돼 2027년에도 이어지는 것 */
const LEAVE_2026 = [
  "8월 20일: 자녀가 아프거나 방학·휴원일 때 1주나 2주 단위로 쓰는 단기 육아휴직(한 해 한 번)",
  "9월 18일: 배우자 출산휴가를 예정일 50일 전부터 쓰기, 배우자가 유산·사산했을 때 휴가 5일(3일 유급)",
  "9월 18일: 퇴직금을 주지 않은 사업주의 처벌이 3년 이하 징역·3천만원 이하 벌금에서 5년 이하·5천만원 이하로",
  "10월 8일: 임금을 주지 않은 사업주의 처벌도 5년 이하 징역·5천만원 이하 벌금으로",
  "11월 27일: 난임치료휴가 6일 가운데 유급이 4일로",
  "12월 10일: 4시간 일하는 날은 근로자가 요청하면 휴게시간 없이 퇴근",
];

const FAMILY_ROWS: [string, string][] = [
  [
    "혼인지원금",
    "2027년 1월 1일부터 혼인신고하는 부부에게 100만원(1명 50만원)을 줍니다. 소득과 나이를 보지 않습니다. 하반기부터 정부24나 행정복지센터에서 신청하고 받습니다. 2026년 12월 31일까지 신고한 부부는 지원금이 아니라 혼인세액공제를 받습니다.",
  ],
  [
    "아이맞이지원금과 아동기본수당 (국회 의결 전)",
    "2027년 1월 1일부터 태어나는 아이가 대상입니다. 아이맞이지원금은 첫째 1,000만원, 둘째 1,200만원, 셋째부터 1,500만원을 1년 동안 네 번에 나눠 주고, 아동기본수당은 12세까지 월 20만원입니다. 0~1세를 집에서 돌보면 월 30만원을 더 줍니다. 우대지역(행정안전부 3·4권역)은 지원금이 500만원, 수당이 월 10만원 더 많습니다. 7월에 시작하며 1~6월에 태어난 아이도 소급해 받습니다. 2026년까지 태어난 아이는 아동수당을 계속 받습니다. 예산은 2026년 12월 2일 정해졌고, 근거가 되는 법안은 12월 31일까지 국회 본회의를 통과하지 못했습니다.",
  ],
  [
    "아동수당",
    "2027년에는 10세가 되기 전까지 받습니다. 2017년생은 2029년까지 나이와 관계없이 받습니다. 1월 21일부터 태어나는 아이는 신청하지 않아도 아동수당과 첫만남이용권을 줍니다. 1월 20일까지 태어난 아이는 60일 안에 신청해야 태어난 달부터 받습니다.",
  ],
  ["방과후 프로그램 이용권", "초등학교 3학년에게 주던 연 50만원 상당의 이용권을 2027년부터 3·4학년에게 줍니다."],
  [
    "우리아이자립펀드 (하반기 예정)",
    "부모와 정부가 함께 넣는 자녀 이름의 펀드입니다. 이자와 배당에 세금이 없다는 내용은 법에 들어갔고(조세특례제한법 제91조의31), 가입 방법은 나오지 않았습니다.",
  ],
  ["기준 중위소득", "6.70% 올라 1인 가구 월 2,736,042원, 4인 가구 6,929,885원입니다. 여러 복지급여가 이 금액의 비율로 정해집니다. 생계급여는 1인 가구 월 87만 6천원, 4인 가구 221만 7천원까지입니다."],
  ["3~5세 무상교육·보육 (3월)", "4~5세에게 주던 지원을 3세까지 넓힙니다. 사립유치원은 월 11만원, 어린이집은 월 7만원, 공립유치원은 방과후 과정비 월 7만원이 학부모 부담에서 빠집니다. 따로 신청하지 않습니다."],
];

/** 직장인·청년이 받는 지원금 — 모두 정부 책자에 시행일이 적힌 것(쪽 번호는 머리말) */
const SUPPORT_ROWS: [string, string][] = [
  [
    "청년일자리도약장려금",
    "정규직으로 취업한 청년이 2년 동안 나눠 받습니다. 비수도권 중소·중견기업은 1,440만~1,800만원으로 2026년(480만~720만원)보다 많습니다. 수도권은 2027년부터 480만원을 주는데, 취업이 어려운 청년이나 정부의 직무 교육을 마친 청년이 대상입니다. 조선업과 건설업에 취업하면 600만원을 더 받습니다. 청년을 뽑은 회사는 1년 동안 720만원까지 받습니다.",
  ],
  [
    "청년 첫취업지원제도와 구직촉진수당",
    "일한 적이 없는 15~34세도 국민취업지원제도의 취업 지원을 받습니다. 저소득 청년은 구직촉진수당을 월 65만원씩 6개월까지 받습니다. 2026년에는 월 60만원이었고, 그때 참여한 사람도 1월부터 남은 기간은 65만원입니다. 고용24나 고용센터에서 신청합니다.",
  ],
  [
    "직장인 든든한 점심밥",
    "중소기업 직장인이 평일 오전 11시~오후 3시에 밖에서 사 먹은 점심값의 20%를 월 4만원까지 지원합니다. 2027년에는 1월부터 12월까지 하고, 회사가 점심값을 주지 않아도 됩니다. 회사가 있는 시·군·구에 물어보고 신청합니다.",
  ],
  [
    "노동자 휴가지원 (1월 말 접수 예정)",
    "회사와 직원이 여행 자금을 모으면 정부가 10만원을 보탭니다. 중소·중견기업과 소상공인 직원에 더해 특수고용직과 예술인도 넣습니다.",
  ],
  [
    "월급을 지키는 생계비계좌",
    "압류되지 않는 통장입니다. 월 250만원까지만 들어가 월급이 더 많으면 입금이 되지 않았지만, 1월부터는 넘는 돈이 미리 정한 같은 은행의 다른 통장으로 들어갑니다. 그래서 월급 통장으로 쓸 수 있습니다.",
  ],
  [
    "청년월세 지원 (상반기)",
    "부모와 따로 사는 무주택 청년에게 월 20만원까지 24개월 동안 줍니다. 나이가 19~34세에서 18~34세로, 1인 가구 소득 기준이 월 154만원에서 274만원으로 넓어집니다. 소득에서 30%를 빼 주던 계산은 없어집니다.",
  ],
  [
    "예비군 훈련비",
    "1월 1일부터 동원훈련Ⅰ형(2박 3일)은 95,000원에서 129,770원, Ⅱ형(4일)은 50,000원에서 69,700원으로 오릅니다. 5~6년 차가 받는 기본훈련은 14,740원, 작계훈련은 16,310원입니다.",
  ],
];

const SAME_ITEMS = [
  "소득세 과세표준 구간과 세율(6~45%), 근로소득공제",
  "식대 비과세 월 20만원, 보육수당 비과세 자녀 1인당 월 20만원",
  `건강보험료율 ${R27.healthTotal}(본인 ${R27.health})`,
  `육아휴직 급여 상한: 처음 3개월 월 ${LEAVE_PAY_CAPS[0]}만원, 4~6개월 ${LEAVE_PAY_CAPS[1]}만원, 7개월부터 ${LEAVE_PAY_CAPS[2]}만원`,
  "직장인의 월급 외 소득에 건강보험료를 더 매기는 기준: 연 2,000만원 초과. 1,000만원으로 낮추는 안이 2026년 7월에 보고됐지만 시행령은 바뀌지 않았습니다",
  "증권거래세: 코스피(농어촌특별세 포함)와 코스닥 모두 0.20%",
];

/** 2025년 개정으로 2026년부터 시행된 세금 — 2027년부터 바뀌는 것과 헷갈리기 쉽다 */
const ALREADY_2026 = [
  {
    title: "신용카드 소득공제 자녀 추가 한도",
    detail:
      "자녀 1명이면 +50만원, 2명 이상이면 +100만원의 공제 한도가 추가됩니다 (총급여 7천만원 초과자는 절반).",
  },
  {
    title: "보육수당 비과세",
    detail: "자녀 1인당 월 20만원까지 비과세 적용됩니다.",
  },
  {
    title: "교육비 세액공제 확대",
    detail:
      "자녀의 소득요건이 폐지됐고, 9세 미만 자녀의 예체능 학원비도 공제 대상에 포함됩니다.",
  },
  {
    title: "월세 세액공제 — 주말부부 각자 신청",
    detail:
      "주말부부는 각자 월세 세액공제를 신청할 수 있습니다 (부부합산 한도 연 1,000만원).",
  },
  {
    title: "배당소득 분리과세 신설 (2026~2028 한시)",
    detail:
      "배당성향이 40% 이상이거나, 25% 이상이면서 배당을 10% 이상 늘린 상장사의 현금배당 직접투자분이 대상입니다 (ETF·펀드 제외). 세율은 2천만원 이하 14%, 2천만~3억원 20%, 3억~50억원 25%, 50억원 초과 30%.",
  },
  {
    title: "증권거래세 인상",
    detail:
      "코스피 0% → 0.05%(농어촌특별세 포함 실질 0.20%), 코스닥 0.15% → 0.20%로 인상됐습니다.",
  },
  {
    title: "상장주식 대주주 기준 — 종목당 50억원 유지",
    detail:
      "종목당 50억원 기준이 유지됩니다. 10억원으로 강화하는 안은 2025년 9월 철회됐습니다.",
  },
  {
    title: "상속·증여세 — 현행 유지",
    detail:
      "일괄공제 5억원·최고세율 50%의 현행 체계가 유지됩니다. 유산취득세는 정부가 2028년 시행을 목표로 추진했으나 국회 계류 중으로, 아직 시행되지 않았습니다.",
  },
];

const TOC = [
  ["tax", "직장인 세금"],
  ["realestate", "부동산 세금"],
  ["reform-phaseout-heading", "없어지는 공제"],
  ["more-reform", "그 밖의 세금"],
  ["insurance", "국민연금·고용보험"],
  ["leave", "휴가·노동법"],
  ["family", "혼인·출산·수당"],
  ["support", "직장인·청년 지원금"],
  ["same", "그대로인 것"],
  ["already-2026", "2026년에 시행된 것"],
  ["tax-passed", "세법 통과 과정"],
  ["source", "근거"],
] as const;

const LAW_LINKS = [
  ...YEAR_END_REFORM_2027.sources,
  { label: "종합부동산세법(법률 제22153호)", href: "https://www.law.go.kr/법령/종합부동산세법/(22153,20261222)" },
  { label: "국회예산정책처 개정세법 심의 결과(2026.12.18)", href: "https://nabo.go.kr/ko/notice/releasesView.do?idx=9605" },
  {
    label: "재정경제부 2026년 세제개편안(2026.8.3)",
    href: "https://mofe.go.kr/nw/nes/detailNesDtaView.do?searchBbsId1=MOSFBBS_000000000028&searchNttId1=MOSF_000000000078809&menuNo=4010100",
  },
  { label: "대한민국 정책브리핑(2026.8.13, 재정지원 전환 설명)", href: "https://www.korea.kr/news/policyNewsView.do?newsId=148969870" },
  { label: "보건복지부 국민연금 크레딧(2026.10.1)", href: "https://www.mohw.go.kr/board.es?act=view&bid=0027&mid=a10503010100&list_no=1492125" },
  { label: "보건복지부 생애 첫 보험료", href: "https://www.mohw.go.kr/board.es?act=view&bid=0027&mid=a10503010100&list_no=1492919" },
  { label: "인구전략위원회 2027년 인구정책 22선(2026.12.22)", href: "https://www.korea.kr/briefing/pressReleaseView.do?newsId=156794927" },
  { label: "보건복지부 2027년 예산(2026.12.3, 1월 출생아 소급)", href: "https://www.mohw.go.kr/board.es?act=view&bid=0027&mid=a10503010100&list_no=1492776" },
  { label: "정책브리핑 2027년 경제정책(2026.12.22, 우리아이자립펀드)", href: "https://www.korea.kr/news/policyNewsView.do?newsId=148978499" },
  { label: "재정경제부 「2027년부터 이렇게 달라집니다」(2026.12.31, 350건)", href: BOOKLET },
  { label: "보건복지부고시 제2026-314호(두루누리 국민연금)", href: "https://www.mohw.go.kr/board.es?mid=a10409020000&bid=0026&act=view&list_no=1493454" },
  { label: "국민연금공단 두루누리(2026.12.21)", href: "https://www.npsonair.kr/advantages/4056" },
  { label: "행정안전부고시 제2026-66호(지방우대 권역)", href: "https://www.law.go.kr/행정규칙/지방우대지수운영및관리규정" },
  { label: "세계일보 복지제도와 법안(2027.1.1)", href: "https://www.segye.com/newsView/20270101507396" },
  { label: "세계일보 건강보험료 개편안(2026.7.27)", href: "https://www.segye.com/newsView/20260727501729" },
  { label: "장애인고용촉진법 시행령 제25조", href: "https://www.law.go.kr/법령/장애인고용촉진및직업재활법시행령/(36118,20260219)" },
  { label: "근로기준법 제44조의4·제107조(법률 제21533호)", href: "https://www.law.go.kr/법령/근로기준법/(21533,20260407)" },
  { label: "산업안전보건법 제36조·제175조(법률 제21374호)", href: "https://www.law.go.kr/법령/산업안전보건법/(21374,20260219)" },
  { label: "고용보험법 시행규칙 제92조(취업의 인정기준)", href: "https://www.law.go.kr/법령/고용보험법시행규칙/제92조" },
  { label: "고용노동부 고용보험법 시행령안(2026.9.22, 조기재취업수당)", href: "https://www.moel.go.kr/info/lawinfo/lawmaking/view.do?bbs_seq=20260900700" },
  { label: "고용노동부 퇴직급여법 개정안(2026.12.23)", href: "https://www.moel.go.kr/news/enews/report/enewsView.do?news_seq=20462" },
  { label: "고용노동부 4시간 근무 휴게(2026.12.9)", href: "https://www.moel.go.kr/news/enews/report/enewsView.do?news_seq=20378" },
  { label: "근로기준법 시행령 제24조의2(대통령령 제37054호)", href: "https://www.law.go.kr/법령/근로기준법시행령/(37054,20261231)" },
  { label: "고용노동부 푸른씨앗(2026.12.22)", href: "https://www.moel.go.kr/news/enews/report/enewsView.do?news_seq=20457" },
  { label: "국세청 근로장려금 신청기간", href: "https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?mi=40397&cntntsId=238977" },
  { label: "국제뉴스(2026.12.24, 청년미래적금 소급 신청)", href: "https://www.gukjenews.com/news/articleView.html?idxno=3791699" },
];

function Cards({ items }: { items: { title: string; detail: string; tag: string; status?: string }[] }) {
  return (
    <div className="space-y-3">
      {items.map((item) => (
        <div key={item.title} className="p-5 bg-white rounded-2xl border border-canvas-200">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-navy text-base mb-2">{item.title}</h3>
              <p className="text-sm text-muted-blue leading-relaxed">{item.detail}</p>
            </div>
            <div className="flex-shrink-0 px-3 py-1.5 rounded-full bg-canvas text-faint-blue text-xs font-bold">
              {item.tag} · {item.status ?? PASSED}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function Rows({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="mt-4 rounded-2xl border border-canvas-200 bg-white divide-y divide-canvas-200">
      {rows.map(([title, text]) => (
        <div key={title} className="px-5 py-4">
          <dt className="text-sm font-bold text-navy">{title}</dt>
          <dd className="mt-1 break-keep text-sm text-muted-blue leading-relaxed">{text}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function ReformMore() {
  return (
    <div className="mt-12 max-w-3xl mx-auto">
      <nav aria-label="바로 찾기" className="text-sm leading-7 text-muted-blue">
        <span className="font-bold text-navy">바로 찾기</span>{" "}
        {TOC.map(([id, label], i) => (
          <span key={id}>
            {i > 0 ? " · " : ""}
            <a href={`#${id}`} className={`whitespace-nowrap ${LINK}`}>
              {label}
            </a>
          </span>
        ))}
      </nav>

      <section className="mt-10" aria-labelledby="tax">
        <h2 id="tax" className={H2}>직장인과 연말정산 세금</h2>
        <p className={`mb-4 ${P}`}>
          <strong>2026년 12월 22일 공포된 법</strong> 기준입니다. 2027년 1~2월에 하는 2026년 귀속 연말정산은 종전 기준이고, 시행령에서 정할
          항목은 따로 표시했습니다.
        </p>
        <Cards items={WORKER_ITEMS} />
        <div className="mt-6 p-6 bg-electric-5 rounded-3xl border-2 border-electric">
          <h3 className="text-lg sm:text-xl font-black text-navy mb-3">직장인 월급 세금은? — 과표·세율 조정 없음</h3>
          <p className={P}>
            이번 세법 개정에는 <strong>소득세 과세표준 구간·세율 조정이 담기지 않았습니다.</strong> 월급에 붙는 소득세율은 그대로입니다. 대신
            부양가족 인적공제 소득요건 완화, 월세 세액공제 확대처럼 <strong>연말정산 공제를 넓히는 항목</strong>이 2027년 귀속부터 적용됩니다.
          </p>
        </div>
      </section>

      <section className="mt-12" aria-labelledby="realestate">
        <h2 id="realestate" className={`${H2} mb-4`}>부동산 세제 — 실거주 중심 개편</h2>
        <Cards items={REALESTATE_ITEMS} />
        <p className={`mt-3 ${P}`}>
          2026년분은 기본공제 9억원(1세대 1주택 12억원)과 공정시장가액비율 60%로 이미 고지됐습니다. 내 집의 세금은{" "}
          <Link href="/property-holding-tax-2026" className={LINK}>부동산 보유세 계산기</Link>에서 계산합니다.
        </p>
      </section>

      {/* 없어지는 공제·그 밖의 개정 항목 (YE-06, 2026-12-25 공포본으로 갱신) */}
      <section className="mt-12" aria-labelledby="reform-phaseout-heading">
        <h2 id="reform-phaseout-heading" className={H2}>2027년부터 없어지거나 줄어드는 공제</h2>
        <p className={`mb-4 ${P}`}>
          2026년 12월 22일 공포된 법으로 2027년부터 적용됩니다. 2027년 1~2월에 하는 2026년 귀속 연말정산은 종전 기준이고, 바뀐 공제는 2028년
          초 연말정산에 처음 반영됩니다.
        </p>
        <Cards items={PHASEOUT_ITEMS} />

        <h3 id="more-reform" className={`${H3} scroll-mt-28`}>그 밖에 바뀌는 항목</h3>
        <Rows rows={MORE_REFORM_ROWS.map((row) => [row.item, row.after])} />

        <h3 className={H3}>시행령에서 정하는 것</h3>
        <ul className="list-disc break-keep pl-5 space-y-1 text-sm text-muted-blue leading-relaxed">
          {DECREE_ITEMS.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <p className="mt-6 text-sm text-muted-blue leading-relaxed">
          종전 기준과 나란히 비교한 표는{" "}
          <Link href="/year-end-tax-2027" className={LINK}>연말정산 2027 페이지</Link>에, 외국인 단일세율이 유리한 연봉은{" "}
          <Link href="/guides/foreign-flat-tax-19-2026" className={LINK}>외국인 단일세율 글</Link>에 있습니다.
        </p>
      </section>

      <section className="mt-12" aria-labelledby="insurance">
        <h2 id="insurance" className={H2}>국민연금과 고용보험에서 더 알아둘 것</h2>
        <p className={P}>
          요율과 회사 몫은 <Link href="/social-insurance-rates-2027" className={LINK}>2027 4대보험 요율</Link>에 있습니다.
        </p>
        <Rows rows={INSURANCE_ROWS} />
      </section>

      <section className="mt-12" aria-labelledby="leave">
        <h2 id="leave" className={H2}>2027년 노동법 개정: 휴가·안전·임금</h2>
        <p className={P}>날짜순입니다. 연차 규정은 5명 이상 회사에 적용됩니다.</p>
        <Rows rows={LEAVE_ROWS} />
        <h3 className={H3}>2026년에 먼저 시작된 것</h3>
        <ul className="list-disc break-keep pl-5 space-y-1 text-sm text-muted-blue leading-relaxed">
          {LEAVE_2026.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-muted-blue leading-relaxed">
          <Link href="/calc/annual-leave-days" className={LINK}>연차 개수 계산기</Link> ·{" "}
          <Link href="/guides/annual-leave-refund-2026" className={LINK}>연차수당 세금</Link> ·{" "}
          <Link href="/parental-leave" className={LINK}>육아휴직 급여 계산기</Link> ·{" "}
          <Link href="/retirement-pension-2026" className={LINK}>퇴직연금 안내</Link>
        </p>
      </section>

      <section className="mt-12" aria-labelledby="family">
        <h2 id="family" className={H2}>혼인·출산 지원과 수당</h2>
        <Rows rows={FAMILY_ROWS} />
        <p className="mt-4 text-sm text-muted-blue leading-relaxed">
          <Link href="/guides/newlywed-asset-tax-saving-2026" className={LINK}>신혼부부 자산·공제 확인표</Link> ·{" "}
          <Link href="/guides/newlywed-child-birth-benefit-2026" className={LINK}>출산 시 정부 지원 총정리</Link>
        </p>
      </section>

      <section className="mt-12" aria-labelledby="support">
        <h2 id="support" className={H2}>직장인과 청년이 받는 지원금</h2>
        <p className={P}>정부가 2027년에 시작하거나 넓히는 것 가운데 일하는 사람이 바로 받을 수 있는 돈입니다.</p>
        <Rows rows={SUPPORT_ROWS} />
        <p className="mt-4 text-sm text-muted-blue leading-relaxed">
          <Link href="/calc/smb-income-tax-break" className={LINK}>중소기업 취업자 소득세 감면</Link> ·{" "}
          <Link href="/guides/youth-monthly-rent-support-2026" className={LINK}>청년 월세 지원</Link>
        </p>
      </section>

      <section className="mt-12" aria-labelledby="same">
        <h2 id="same" className={H2}>2027년에도 그대로인 것</h2>
        <ul className="list-disc break-keep pl-5 space-y-1 text-sm text-muted-blue leading-relaxed">
          {SAME_ITEMS.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section className="mt-12" aria-labelledby="already-2026">
        <h2 id="already-2026" className={H2}>혼동 주의 — 2026년에 이미 시행된 것들</h2>
        <p className={P}>
          아래는 <strong>2025년 개정으로 2026년부터 시행된</strong> 세금 내용입니다. 2027년부터 바뀌는 항목과 헷갈리기 쉬우니 구분해서 보세요.
          2026년 귀속 연말정산에는 아래 항목이 적용됩니다.
        </p>
        <Rows rows={ALREADY_2026.map((item) => [item.title, item.detail])} />
        <p className="text-xs text-faint-blue mt-4">
          ※ 2026년 시행분 목록과 결혼·출산 공제 상세는{" "}
          <Link href="/tax-changes-2026" className={LINK}>2026 세법 변경사항</Link>에서 확인하세요.
        </p>
      </section>

      <section className="mt-12" aria-labelledby="tax-passed">
        <h2 id="tax-passed" className={H2}>세법은 언제 통과됐나 — 12월 2일 본회의</h2>
        <p className={P}>
          재정경제부(옛 기획재정부)는 <strong>2026년 8월 3일</strong> 「2026년 세제개편안」을 발표했습니다. 9월 1일 국무회의를 거쳐 11개 세법
          개정안이 9월 3일 정기국회에 제출됐으며, 국회는 심사 과정에서 고친 내용을 담아 <strong>12월 2일 본회의</strong>에서 의결했습니다.
        </p>
        <p className={`mt-4 ${P}`}>
          소득세법·조세특례제한법·종합부동산세법은 <strong>12월 22일 공포</strong>됐습니다. 대부분 2027년 1월 1일부터 적용되며, 일부 세부
          기준은 시행령에서 정합니다.
        </p>
      </section>

      <section className="mt-12" aria-labelledby="source">
        <h2 id="source" className={H2}>근거와 출처</h2>
        <p className={P}>날짜순 표의 줄마다 확인한 조문과 발표입니다. 누르면 원문이 열립니다.</p>
        <dl className="mt-4 rounded-2xl border border-canvas-200 bg-white divide-y divide-canvas-200">
          {DATED_CHANGES.flatMap((group) => group.rows).map((row) => (
            <div key={row.id} className="px-5 py-3 sm:grid sm:grid-cols-[15rem_1fr] sm:gap-4">
              <dt className="break-keep text-sm font-bold text-navy">{row.change}</dt>
              <dd className="mt-0.5 text-xs leading-5 text-muted-blue sm:mt-0">
                <a href={row.source} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                  {row.basis}
                </a>
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-xs text-faint-blue leading-relaxed">
          <time dateTime={CHECKED_ON}>{CHECKED_ON_KO}</time> 법령 조문 확인. 그 밖의 출처:{" "}
          {LAW_LINKS.map((law, i) => (
            <Fragment key={law.href}>
              {i > 0 ? " · " : ""}
              <a href={law.href} target="_blank" rel="noopener noreferrer" className={LINK}>
                {law.label}
              </a>
            </Fragment>
          ))}
        </p>
      </section>
    </div>
  );
}
