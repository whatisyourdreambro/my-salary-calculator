// src/lib/searchIndex.ts
//
// 헤더 통합 검색의 목록을 만드는 곳 — 계산기·가이드·글로서리·Q&A·회사·시즌페이지 자료를 한 줄씩으로 합친다.
// ★ 화면 코드에서 불러오지 않는다(2026-12-27): 여기서 읽는 자료가 약 2MB 라 첫 글자를 친 휴대폰이 몇 초를 기다렸다.
//   방문자는 이 목록만 담은 searchIndex.generated.json 을 받는다(searchLight.ts). 자료를 고치면 tsx scripts/gen-search-index.ts
//   (prebuild 가 항상 다시 만들고, searchLight.test.ts 가 어긋나면 알린다).

import { COMPANY_NICKNAMES } from "@/lib/companyNicknames";
import { allCalculators } from "@/lib/simpleCalculators";
// 카드 메타만 사용 — 본문 포함 guidesContent 를 import 하면 헤더 검색 청크에
// 가이드 본문 전체가 실린다 (2026-08-26 Phase 4 물리 분리)
import { koGuideCards } from "@/lib/guidesData";
import { glossaryData, toGlossarySlug } from "@/data/glossaryData";
import { qnaData, toQnaSlug } from "@/data/qnaData";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { listedCohort, type DartLiteCompany } from "@/lib/salary-data/dartLite";
import { companySalaryTableRow } from "@/data/publicEntryPay";
import { getPublicPay } from "@/data/publicPay";
import { PUBLIC_INSTITUTIONS } from "@/data/publicInstitutions";
import { PUBLIC_PAY_ALL } from "@/data/publicPayAll";
import { occupationPages } from "@/data/occupations";
import { middleWord } from "@/lib/occupationText";
import { plainName, publicInstitutionPath } from "@/lib/publicInstitutionPages";
import { jobsData } from "@/data/jobsData";
import { formatManwonKorean } from "@/lib/manwonFormat";
import { industryLabelKo } from "@/lib/salary-data/industryTaxonomy";
import { bonusCalcCountKo, companyCountKo } from "@/config/site";
// 회사별 성과급 계산기 레지스트리(순수 데이터 10KB, import 0) — 허브 카드와 동일 소스로 검색 등재 (전면 최적화, 운영자 지시 2026-09-02)
import { BONUS_CALCS } from "@/data/bonusCalcHub";
import { createSearch, type SearchEntry } from "@/lib/searchEngine";
import { SEARCH_INDUSTRIES, SEARCH_JOBS, SEARCH_OCCUPATIONS, SEARCH_REGIONS, type SearchTopic } from "@/lib/searchTopics";
// 계급·급수별 월급 29쪽의 이름표(순수 데이터, 봉급표와 계산 엔진은 싣지 않는다)
import { RANK_NAV, rankPath } from "@/data/rankPay/nav";
import { popularCompanies } from "@/config/popularCompanies";

export type { SearchCategory, SearchEntry } from "@/lib/searchEngine";

const seasonPages: SearchEntry[] = [
 // 2026-07-16 — 7월 시즌: 2027 최저임금 의결·세법개정안 선점 + 기존 미등록 갭(최저임금 2026) 해소
 { title: "2027 최저임금 10,700원 확정", href: "/minimum-wage-2027", category: "시즌", description: "+3.7% 인상, 월 2,236,300원 환산", priority: 1 },
 { title: "2026 최저임금", href: "/minimum-wage-2026", category: "시즌", description: "시급 10,320원·월 2,156,880원", priority: 2 },
 // 2026-12-27 — 세법개정안 총정리에서 2027년에 바뀌는 제도 전체로 넓힘
 { title: "2027년 달라지는 제도", href: "/tax-reform-2026", category: "시즌", description: "월급·세금·보험·휴가, 날짜순", priority: 1, keywords: "2027년 달라지는 것|2027년 바뀌는 것|2027년 바뀌는 제도|새해 달라지는 것|2027 세법개정|2026 세법개정안|세법개정|세제개편안|2027 노동법 개정|노동법 개정|프리랜서 2.2%|고용보험 80만원|혼인지원금|두루누리" },
 { title: "2026 종합소득세 신고 가이드", href: "/year-end-tax-2026", category: "시즌", description: "5월 프리랜서·N잡러" },
 { title: "2026 건강보험료 정산", href: "/health-insurance-2026", category: "시즌", description: "4월 정산·분납·환급" },
 // 2026-12-27 — 12월 성과급 절세에서 결과 보는 법으로 바뀜
 { title: "연말정산 결과 보는 법", href: "/year-end-tax-settlement-2026", category: "시즌", description: "차감징수세액·결정세액·추가 납부", keywords: "차감징수세액|결정세액|결정세액 0원|기납부세액|원천징수영수증 보는 법|연말정산 추가납부|연말정산 추가 납부 이유|연말정산 토해내는 이유|연말정산 분납|연말정산 안하면|연말정산 신입사원|연말정산 알바|연말정산 경정청구" },
 // 2026-12-26 — 협상 안내에서 초봉 통계 쪽으로 바뀜
 { title: "신입 초봉 평균 — 대졸·초대졸·고졸", href: "/new-employee-2026", category: "연봉", description: "중소·중견·대기업 초봉과 세후 월급", keywords: "중소기업 초봉|중견기업 초봉|대기업 초봉|대졸 초봉|대졸 신입 초봉|초대졸 초봉|전문대졸 초봉|고졸 초봉|중소기업 신입 연봉|중견기업 신입 연봉|대기업 신입 연봉" },
 { title: "연말정산 체크리스트", href: "/year-end-tax-checklist", category: "시즌", description: "회사 제출 전 40+ 항목" },
 { title: "2026 세율표", href: "/tax-rates-2026", category: "시즌", description: "소득세 구간" },
 { title: "2026 4대보험 요율", href: "/social-insurance-rates-2026", category: "시즌" },
 { title: "2026 세법 변경사항", href: "/tax-changes-2026", category: "시즌" },
 { title: "퇴직연금 DB·DC·IRP", href: "/retirement-pension-2026", category: "시즌" },
 { title: "삼성 신입 연봉 협상", href: "/samsung-negotiation-2026", category: "시즌" },
 { title: "삼성전자 성과급 계산기", href: "/calc/samsung-bonus", category: "계산기", description: "OPI·TAI 세후 실수령", priority: 1 },
 // 2026-08-07 — 기업 성과급 계산기 검색 인덱스 갭 해소 (기존 10종 미등록) + 신규 2종
 { title: "SK하이닉스 성과급 계산기", href: "/calc/sk-hynix-bonus", category: "계산기", description: "PS·PI 세전·세후 즉시 계산", priority: 1 },
 { title: "현대차 성과급 계산기", href: "/calc/hyundai-bonus", category: "계산기", description: "월 기준금액·정액 지급분·주식 평가액을 나눠 성과급 비교", priority: 1 },
 { title: "기아 성과급 계산기", href: "/calc/kia-bonus", category: "계산기", description: "2026 타결 400% + 1,270만 + 자사주 47주 세후", priority: 2 },
 { title: "LG에너지솔루션 성과급 계산기", href: "/calc/lg-energy-bonus", category: "계산기", description: "배터리 사이클 50~900% 시나리오", priority: 2 },
 { title: "HD현대중공업 성과급 계산기", href: "/calc/hd-hyundai-bonus", category: "계산기", description: "조선 슈퍼사이클 600%+", priority: 2 },
 { title: "네이버 성과급·RSU 계산기", href: "/calc/naver-bonus", category: "계산기", description: "PI 10~40% + 자사주 RSU", priority: 2 },
 { title: "카카오 성과급·RSU 계산기", href: "/calc/kakao-bonus", category: "계산기", description: "PI + RSU + 격려금", priority: 2 },
 { title: "포스코 성과급 계산기", href: "/calc/posco-bonus", category: "계산기", description: "철강 사이클 PI + PS 시나리오", priority: 2 },
 { title: "삼성SDI 성과급 계산기", href: "/calc/samsung-sdi-bonus", category: "계산기", description: "OPI 0~48% + TAI", priority: 2 },
 { title: "LG화학 성과급 계산기", href: "/calc/lg-chem-bonus", category: "계산기", description: "PS(0~850%) + PI(가정 200%)", priority: 2 },
 { title: "셀트리온 성과급 계산기", href: "/calc/celltrion-bonus", category: "계산기", description: "연봉의 최대 50~53% 등급별 — 1월 선지급+3월 잔여 반영", priority: 1 },
 { title: "현대로템 성과급 계산기", href: "/calc/hyundai-rotem-bonus", category: "계산기", description: "2025 타결안 450%+1,620만·2024년 500%+1,800만 시나리오", priority: 1 },
 { title: "연령별 평균 연봉", href: "/career-stages-2026", category: "연봉", description: "20대~60대 평균·중위·세후 월급", priority: 1, keywords: "나이별 평균 연봉|직장인 평균 연봉|대한민국 평균 연봉|20대 평균 연봉|30대 평균 연봉|40대 평균 연봉|50대 평균 연봉|60대 평균 연봉" },
 { title: "연봉 상위 퍼센트 계산기", href: "/fun/salary-rank", category: "연봉", description: "내 연봉 순위, 상위 몇 %인지", priority: 1, keywords: "연봉 순위 계산기|연봉 상위 몇 프로|연봉 등수" },
 { title: "연봉 백분위표", href: "/fun/rank", category: "연봉", description: "상위 1%~100% 연봉은 얼마", priority: 2 },
 { title: "연봉 인상률 2027", href: "/salary-raise-2026", category: "계산기", description: "임금 인상률, 세후 월급", priority: 1 },
 // 7차 신설 7개 정적 계산기 (8차 점검에서 추가) — 사이트 내부 검색 노출
 { title: "2027 자동차세 계산기", href: "/auto-tax-2026", category: "계산기", description: "배기량·차령·연납 5% 공제", priority: 2 },
 { title: "2027 주휴수당 계산기", href: "/weekly-holiday-allowance-2026", category: "계산기", description: "최저시급 10,700원 주 40h 85,600원", priority: 2 },
 { title: "2026 종합소득세 계산기", href: "/income-tax-2026", category: "계산기", description: "8단계 누진세율 + 지방소득세 10%", priority: 1 },
 { title: "2026 부동산 보유세 계산기", href: "/property-holding-tax-2026", category: "계산기", description: "재산세 7·9월 + 종부세 12월", priority: 2 },
 { title: "2026 건강보험료 계산기", href: "/health-insurance-fee-2026", category: "계산기", description: "본인부담 3.595% + 장기요양 합산 약 4.07%", priority: 1 },
 { title: "2027 국민연금 예상수령액", href: "/national-pension-estimate-2026", category: "계산기", description: "가입기간 비례 소득대체율 43%", priority: 2 },
 { title: "2026 적금·예금 이자 계산기", href: "/savings-interest-2026", category: "계산기", description: "정기적금/예금, 단리/복리, 세후 이자", priority: 2 },
 // 2026-08-08 — 연말정산 롱테일 계산기 3종 (12~2월 시즌 선점)
 { title: "신용카드 소득공제 계산기", href: "/credit-card-deduction-2026", category: "계산기", description: "총급여 25% 문턱·결제수단별 공제율·한도 자동 계산", priority: 1 },
 { title: "월세 세액공제 계산기", href: "/rent-tax-credit-2026", category: "계산기", description: "총급여별 15~17%·연 1,000만 한도 — 최대 170만원 환급", priority: 1 },
 { title: "의료비 세액공제 계산기", href: "/medical-tax-credit-2026", category: "계산기", description: "총급여 3% 문턱·난임 30%·실손 차감 반영", priority: 1 },
 // 2026-08-31 — 8/30 성장 배포 6건 검색 인덱스 등재 (배포 점검 후속: 헤더 검색 0건 결함 수리)
 { title: "통상임금 계산기", href: "/calc/ordinary-wage", category: "계산기", description: "2024 전합 판결 반영 — 시간급·수당 파급액", priority: 1 },
 { title: "연차 개수 계산기", href: "/calc/annual-leave-days", category: "계산기", description: "입사일 기준 연도별 연차 발생 — 회계연도 비교", priority: 1 },
 { title: "국민연금 인상 계산기 (2027)", href: "/calc/pension-hike-2027", category: "계산기", description: "요율 9.5→10% — 매달 더 내는 보험료 즉시 계산", priority: 1 },
 { title: "2026 군인 월급 (병사·간부 봉급표)", href: "/military-pay-2026", category: "시즌", description: "병장 150만원·장병내일준비적금 매칭 55만", priority: 1 },
 { title: "2026 교사 호봉표", href: "/teacher-pay-2026", category: "시즌", description: "9호봉 249만원~40호봉 620만원·담임수당", priority: 1 },
 { title: "2026 경찰 봉급표", href: "/police-pay-2026", category: "시즌", description: "순경 1호봉 213만원부터 계급별 호봉표", priority: 2 },
 { title: "2026 소방관 봉급표", href: "/firefighter-pay-2026", category: "시즌", description: "소방사 1호봉 213만원부터 계급별 호봉표", priority: 2 },
 { title: "2026 공무원 봉급표", href: "/civil-servant-pay-2026", category: "시즌", description: "9급 1호봉 213만원·직급별 봉급표", priority: 1 },
 { title: "2027 공무원 봉급표 — 인상률과 호봉별 월급", href: "/civil-servant-pay-2027", category: "시즌", description: "총보수 3.9% 인상·9급~5급 호봉별 월급·확정 일정", priority: 1 },
 // 2027 직렬별 봉급표 3종 (2026-12-26 공개) — 설명은 봉급표 공포 전후 모두 맞는 말만 쓴다
 { title: "2027 교사 봉급표", href: "/teacher-pay-2027", category: "시즌", description: "9호봉~40호봉 2027년 월급·2026년 대비 차이·교원 수당", priority: 1 },
 { title: "2027 경찰 봉급표", href: "/police-pay-2027", category: "시즌", description: "순경~경정 2027년 월급·위험근무수당 개정", priority: 2 },
 { title: "2027 소방공무원 봉급표", href: "/firefighter-pay-2027", category: "시즌", description: "소방사~소방령 2027년 월급·화재진화수당 개정", priority: 2 },
 // 2026-08-31 — R2 신규 8건 (연말정산 시즌 패키지·뉴스 트리거·이직)
 { title: "맞벌이 연말정산 몰아주기 계산기", href: "/calc/dual-income-year-end", category: "계산기", description: "자녀공제·의료비 귀속 시나리오별 부부 합산 세액 비교", priority: 1 },
 { title: "기부금 세액공제 계산기", href: "/donation-tax-credit-2026", category: "계산기", description: "정치자금·고향사랑 전액공제·종교 10% 한도·10년 이월", priority: 1 },
 { title: "부양가족 인적공제 판정기", href: "/calc/dependent-check", category: "계산기", description: "부모님·형제 기본공제 150만원 가능 여부 즉시 판정", priority: 1 },
 { title: "건강보험 피부양자 자격 판정기", href: "/health-insurance-dependent", category: "계산기", description: "소득 2,000만·재산 5.4억 기준 유지/탈락 판정", priority: 1 },
 { title: "희망퇴직 위로금 실수령 계산기", href: "/calc/voluntary-retirement", category: "계산기", description: "위로금+퇴직금 합산 퇴직소득세·실수령 즉시 계산", priority: 1, keywords: "명예퇴직|명퇴|명예퇴직금|희망퇴직금|퇴직 위로금" },
 { title: "중소기업 취업자 소득세 감면 계산기", href: "/calc/smb-income-tax-break", category: "계산기", description: "청년 90%·5년 절감액 — 경정청구 소급까지", priority: 2 },
 { title: "이직 오퍼 실수령 비교", href: "/calc/offer-compare", category: "계산기", description: "오퍼 최대 10개 세후 월 실수령 순위 비교", priority: 2, keywords: "연봉 두 개 비교|이직 연봉 비교|오퍼 두 개|처우 비교" },
 { title: "2027 4대보험 요율표", href: "/social-insurance-rates-2027", category: "시즌", description: "국민연금 10% 확정 — 내 월급 공제 변화", priority: 2 },
 // 2026-09-02 전면 최적화 (운영자 지시) — 헤더 검색 미등재 갭: 9월 시즌·연말정산 허브·전용 계산기 페이지 (제목·설명은 각 페이지 메타 기준)
 { title: "추석 상여금 2026 — 평균 지급액·세금 총정리", href: "/chuseok-bonus-2026", category: "시즌", description: "기업 규모별 평균·지급 의무·떡값 과세·연휴 근무수당", priority: 2 },
 { title: "명절 상여금 세금 계산기", href: "/calc/holiday-bonus", category: "계산기", description: "설 상여금·추석 세후 실수령 즉시 계산", priority: 1 },
 { title: "연말정산 2027 총정리 허브", href: "/year-end-tax-2027", category: "시즌", description: "2026년 귀속 — 일정·계산기·단계별 로드맵", priority: 1 },
 { title: "홈택스 연말정산 미리보기 이용법", href: "/year-end-tax-preview", category: "시즌", description: "오픈 시점·절차·확인 포인트", priority: 2 },
 { title: "중도퇴사자 연말정산", href: "/year-end-tax-mid-resign", category: "시즌", description: "퇴사 후 환급 방법·이직 합산·경정청구", priority: 2 },
 { title: "대기업 신입 초봉 순위", href: "/new-employee-salary-2026", category: "시즌", description: "회사가 직접 밝힌 금액과 출처", priority: 2 },
 { title: "2027 국민건강검진 안내", href: "/health-checkup-2026", category: "시즌", description: "직장인 무료 검진 + 6대 암검진 본인부담 0~10%", priority: 2 },
 { title: "기초연금 계산기 2026", href: "/basic-pension-2026", category: "계산기", description: "월 349,700원 기준·감액 3종 간이 계산", priority: 2 },
 { title: "실업급여 계산기 2027", href: "/unemployment-benefit", category: "계산기", description: "수령액·기간·신청 조건 즉시 계산", priority: 1 },
 { title: "근로장려금 계산기 2027", href: "/earned-income-credit", category: "계산기", description: "산정표, 단독·홑벌이·맞벌이 수령액", priority: 1, keywords: "근로장려금 산정표 2027|근로장려금 계산식|근로장려금 금액|근로장려금 맞벌이 기준|근로장려금 홑벌이 기준|근로장려금 단독가구|근로장려금 부모님|근로장려금 알바|반기 계산기|EITC" },
 { title: "육아휴직 급여 계산기 2026", href: "/parental-leave", category: "계산기", description: "6+6 부모 육아휴직 수령액 즉시 계산", priority: 2 },
 { title: "2027 연봉 계산기 PRO", href: "/calc/2026-year", category: "계산기", description: "최신 세법·티어 카드·자산 시뮬", priority: 2 },
 { title: "성과급 세금 계산기", href: "/calc/year-end-bonus", category: "계산기", description: "연말 성과급 세후 실수령", priority: 2 },
 { title: "연말 보너스 세금 계산기", href: "/calc/year-end-bonus-tax", category: "계산기" },
 { title: "13월의 월급 시뮬레이터", href: "/calc/january-bonus", category: "계산기", priority: 2 },
 { title: "인센티브 분리과세 계산기", href: "/calc/incentive-tax", category: "계산기" },
 { title: "자녀공제 계산기", href: "/calc/child-deduction", category: "계산기" },
 { title: "청약저축 소득공제 계산기", href: "/calc/housing-subscription", category: "계산기" },
 { title: "전세대출 계산기", href: "/calc/jeonse-loan", category: "계산기" },
 { title: "퇴직금 vs 퇴직연금 비교", href: "/calc/severance-vs-pension", category: "계산기" },
 { title: "연차수당 계산기", href: "/calc/vacation-pay", category: "계산기" },
];

const toolPages: SearchEntry[] = [
 // 2026-12-28 — "회사 비교"·"연봉 비교"로 찾으면 대출·휴가 계산기만 나왔다. 회사 이름 둘을 나란히 치면 searchEngine.ts 가 이 쪽으로 잇는다
 { title: "회사 연봉 비교", href: "/company/compare", category: "도구", description: "430곳 가운데 두 곳의 직급별 연봉과 세후 월급", priority: 1, keywords: "회사 비교|기업 비교|연봉 비교|두 회사 비교|회사별 연봉 비교|기업 연봉 비교|회사 고르기|어느 회사" },
 { title: "내 돈 체크 · 직장인 금융 체크리스트", href: "/money-check", category: "도구", description: "월급·절세·이직·주거·저축·가족 상황별 계산기와 가이드, 확인한 항목 저장", priority: 1 },
 { title: "실시간 월급 시계 · 오늘 번 돈", href: "/work-clock", category: "도구", description: "연봉·시급 실시간 수입, 출퇴근·휴게·화장실 기록, 세후 추정·주휴수당·월별 근무 기록", priority: 1 },
 { title: "주택담보대출 계산", href: "/home-loan", category: "도구", description: "대출금·금리·기간별 월 상환액과 총 이자" },
 { title: "자동차 구매·할부", href: "/car-loan", category: "도구" },
 { title: "FIRE 은퇴 계산기", href: "/fire-calculator", category: "도구" },
 { title: "연말정산 환급금 계산", href: "/year-end-tax", category: "도구", priority: 1 },
 { title: "MBTI 연봉 분석", href: "/mbti-salary", category: "도구" },
 // 2026-12-25 — 메뉴 Fun 묶음은 검색에 하나도 없어 "로또"·"운세"가 0건이었다. 제목은 각 쪽 제목과 같은 말만 쓴다.
 { title: "로또 번호 생성기", href: "/lotto", category: "도구", description: "조건별 무작위 번호" },
 { title: "2027년 신년운세", href: "/fun/fortune", category: "도구", description: "재미로 보는 운세" },
 { title: "2027 재물운 사주", href: "/fortune-2026", category: "도구", description: "재물운 풀이" },
 { title: "직장인 테스트·게임 모음", href: "/fun", category: "도구", description: "심심풀이 테스트와 게임 20여 종" },
 { title: "금융 MBTI 테스트", href: "/fun/financial-mbti", category: "도구", description: "돈을 대하는 성향 돌아보기" },
 { title: "직장인 IQ 테스트", href: "/fun/iq-test", category: "도구", description: "재미로 푸는 문제" },
 { title: "점심 메뉴 룰렛", href: "/fun/lunch-roulette", category: "도구", description: "점심 후보 뽑기" },
 // 2026-12-26 나라별 평균 연봉 순위 쪽으로 바뀜. 설명은 /calc 목록 카드에도 나온다 — 그 아래에 광고가 있어, 종전에 나오던 기본 문장보다 짧게 둔다
 { title: "나라별 평균 연봉", href: "/global", category: "도구", description: "33개국 순위와 미국·일본 연봉 실수령액", keywords: "국가별 평균 연봉|OECD 평균 임금|해외 연봉 비교|미국 평균 연봉|일본 평균 연봉|중국 평균 월급|베트남 평균 월급|대만 평균 연봉|태국 평균 월급|필리핀 평균 월급|나라별 최저임금|국가별 최저임금|세계 평균 연봉" },
 { title: "커리어 플래너", href: "/pro/career-planner", category: "도구" },
 { title: "기업별 연봉 DB", href: "/salary-db", category: "도구", description: `${companyCountKo} 기업`, priority: 1 },
 { title: "금융·생활 계산기 모음", href: "/calc", category: "도구", priority: 1 },
 { title: "전체 가이드", href: "/guides", category: "도구" },
 { title: "용어 사전", href: "/glossary", category: "도구" },
 { title: "Q&A 인덱스", href: "/qna", category: "도구" },
 { title: "Fun 콘텐츠", href: "/fun", category: "도구", description: "게임·테스트" },
 { title: "2026 연봉 실수령액 표", href: "/table/2026/annual", category: "도구" },
 { title: "2026 월급 실수령액 표", href: "/table/2026/monthly", category: "도구" },
 // 2026-08-31 — 8/30 신설 2027 표·상장사 랭킹 등재
 { title: "2027 연봉 실수령액 표", href: "/table/2027/annual", category: "도구", description: "최저임금 223.6만·연금 5% 반영", priority: 1 },
 { title: "2027 월급 실수령액 표", href: "/table/2027/monthly", category: "도구" },
 { title: "공시기업 공시 연봉 DB", href: "/salary-db/listed", category: "도구", description: "DART 사업보고서 기준 — 추정 0" },
 { title: "공기업·공공기관 연봉 순위", href: "/public-institutions", category: "계산기", description: "공공기관·지방공기업 521곳의 신입 초봉·평균연봉과 실수령액 계산", priority: 1 },
 { title: "연봉 인상률 TOP 100 (공시기업)", href: "/salary-db/listed/top-raise", category: "도구", description: "공시 기준 전년비 인상률 순위" },
 // 2026-09-02 전면 최적화 (운영자 지시) — /tools 트리(리프 29종)·허브·전역 진입로가 헤더 검색 0건이던 갭 해소 (제목은 각 페이지 메타 기준)
 { title: `성과급 계산기 ${bonusCalcCountKo} 허브`, href: "/calc/bonus-calculators", category: "도구", description: "회사별 지급률·시즌 캘린더", priority: 1 },
 { title: "금융 계산기 모음", href: "/tools/finance", category: "도구", description: "세금·투자·대출 계산기 허브", priority: 2 },
 { title: "부동산 계산기 모음", href: "/tools/real-estate", category: "도구", description: "취득세·증여세·DSR·LTV·전세", priority: 2 },
 { title: "생활 계산기 모음", href: "/tools/life", category: "도구", description: "N빵·유류비·구독료·나이·D-Day", priority: 2 },
 { title: "전체 도구 인덱스", href: "/tools", category: "도구", description: "세금·재테크 계산기 모음" },
 { title: "배당소득세 계산기 2026", href: "/tools/finance/dividend-tax", category: "계산기", description: "금융소득종합과세 2천만원 기준 비교과세", priority: 1 },
 { title: "성과급·인센티브 세금 계산기", href: "/tools/finance/bonus", category: "계산기", description: "연봉합산 세율 — 보너스 세후 실수령", priority: 1 },
 { title: "IRP·연금저축 계산기", href: "/tools/finance/irp", category: "계산기", description: "세액공제 예상액", priority: 1 },
 { title: "DSR 계산기", href: "/tools/real-estate/dsr", category: "계산기", description: "연소득 대비 원리금 비율", priority: 1 },
 { title: "LTV 계산기", href: "/tools/real-estate/ltv", category: "계산기", description: "주택 가격 대비 대출 비율" },
 { title: "취득세 계산기 2026", href: "/tools/real-estate/acquisition-tax", category: "계산기", description: "주택·토지·교육세·농특세", priority: 2 },
 { title: "증여세 계산기 2026", href: "/tools/real-estate/gift-tax", category: "계산기", description: "가족 간 공제한도·세율", priority: 2 },
 { title: "대출 이자 계산기 2027", href: "/tools/loan", category: "계산기", description: "원리금균등·원금균등·만기일시 월 상환액", priority: 2 },
 { title: "예적금 계산기 (이자·세금)", href: "/tools/deposit", category: "계산기", description: "만기 세후 수령액" },
 { title: "복리 계산기", href: "/tools/finance/compound", category: "계산기", description: "적립식 투자 자산 시뮬레이션" },
 { title: "주식 양도소득세 계산기", href: "/tools/finance/stock-tax", category: "계산기", description: "해외주식·대주주 (2026)" },
 { title: "프리랜서 종합소득세 계산기", href: "/tools/finance/freelance-tax", category: "계산기", description: "사업소득·필요경비 (2026)", keywords: "프리랜서 세금" },
 { title: "퇴직금 세금 계산기", href: "/tools/finance/severance", category: "계산기", description: "환산급여 방식 퇴직소득세" },
 { title: "할부 이자 계산기", href: "/tools/finance/installment", category: "계산기", description: "신용카드·캐피탈·카드론" },
 { title: "부가세(VAT) 계산기", href: "/tools/finance/vat", category: "계산기" },
 { title: "CAGR(연평균 성장률) 계산기", href: "/tools/finance/cagr", category: "계산기" },
 { title: "퍼센트 계산기 & 단위 변환기", href: "/tools/math", category: "도구", description: "할인율·증감률·기본 환산" },
 { title: "N빵 계산기 (Dutch Pay)", href: "/tools/life/dutch-pay", category: "도구" },
 { title: "유류비 계산기", href: "/tools/life/fuel-cost", category: "도구" },
 { title: "구독 서비스 비용 계산기", href: "/tools/life/subscription", category: "도구", description: "월 구독료 총합 분석" },
 { title: "단위 변환기", href: "/tools/life/unit-converter", category: "도구" },
 { title: "BMI 상세 계산기", href: "/tools/health/bmi", category: "계산기", description: "키·체중 입력과 성인 BMI 참고 범위" },
 { title: "퍼센트 상세 계산기", href: "/tools/math/percent", category: "계산기", description: "전체의 비율·일부의 비중 계산" },
 { title: "랜덤 숫자 추첨기", href: "/tools/math/number-gen", category: "계산기", description: "범위와 개수를 지정하는 숫자 추첨" },
 { title: "만 나이 계산기", href: "/tools/date/age", category: "계산기", description: "생년월일로 오늘 기준 만 나이 확인" },
 { title: "D-Day 계산기", href: "/tools/date/d-day", category: "계산기", description: "기준 날짜까지 남은 날과 지난 날" },
 { title: "근무일수 계산기", href: "/tools/date/work-days", category: "계산기", description: "시작일·종료일 사이의 근무일 수" },
 { title: "대기업 연봉 순위 TOP 100", href: "/salary-db/ranking", category: "도구", description: "공시 평균연봉과 신입 초봉", priority: 2 },
 { title: "머니샐러리 데이터 리포트", href: "/insights", category: "도구", description: "연봉·성과급 데이터 분석" },
 { title: "내 블로그에 계산기 위젯 달기", href: "/embed", category: "도구", description: "무료 임베드 위젯" },
 { title: "주제별 종합 가이드", href: "/hub", category: "도구", description: "FIRE·투자·부동산·절세·커리어" },
 { title: "2026 직장인 꿀팁 15선", href: "/tips", category: "도구", description: "연봉 협상·절세·재테크·내집마련" },
];

// 회사별 성과급 계산기 — 위 seasonPages 에 수기 등재된 slug 는 제외하고 나머지를 허브 레지스트리(BONUS_CALCS)에서 파생.
// 두산에너빌리티·한화에어로·삼성바이오·한전 등 10종이 검색 0건이던 갭 해소 (전면 최적화, 운영자 지시 2026-09-02)
const explicitBonusHrefs = new Set(seasonPages.map((e) => e.href));
const bonusCalcEntries: SearchEntry[] = BONUS_CALCS.filter((c) => !explicitBonusHrefs.has(`/calc/${c.slug}`)).map((c) => ({
 title: `${c.company} 성과급 계산기`,
 href: `/calc/${c.slug}`,
 category: "계산기" as const,
 description: c.hook,
 priority: 2,
}));

// 헤더 검색에만 싣는 전용 계산기 — getDedicatedCalculatorEntries(/calc 디렉터리 카드)에는 넣지 않는다.
// /calc 디렉터리에 카드를 더하면 MultiplexAd·레이아웃 쿠팡 위 높이가 늘어난다(광고 위 UI 규칙) — 등재는 운영자 결정.
// 2026-09-27 공무원 월급 실수령액 계산기 (운영자 승인 동결 예외) · 성과급 내 집 마련 계산기 (2026-09-27 신설)
// 2026-12-26 성과급 퇴직연금(DC) 계산기
const searchOnlyCalcPages: SearchEntry[] = [
 { title: "연봉 실수령액 계산기", href: "/", category: "계산기", description: "연봉·월급을 넣으면 4대보험과 세금을 뺀 세후 월급", priority: 1, keywords: "연봉 계산기|월급 계산기|급여 계산기|실수령액 계산기|세후 계산기|4대보험 계산기|월급 실수령액" },
 { title: "공무원 월급 실수령액 계산기", href: "/calc/civil-servant-net-pay", category: "계산기", description: "공무원 실수령액 — 9급·교사·경찰·소방 호봉별 세후 월급, 기여금 9% 반영", priority: 1 },
 { title: "성과급 내 집 마련 계산기", href: "/calc/bonus-home-plan", category: "계산기", description: "삼성·SK 성과급 5년 누적 + 동탄·평택·이천 집값·DSR", priority: 1 },
 { title: "성과급 퇴직연금(DC) 계산기", href: "/calc/bonus-dc-pension", category: "계산기", description: "경영성과급 DC형 적립과 현금 수령, 남는 돈과 세금 비교", priority: 1 },
];

/** Dedicated calculator discovery reuses the same labels as header search. */
export function getDedicatedCalculatorEntries(): SearchEntry[] {
 const toolsHubs = new Set(["/tools", "/tools/finance", "/tools/life", "/tools/real-estate"]);
 const core = new Set(["/home-loan", "/car-loan", "/fire-calculator", "/year-end-tax", "/global", "/pro/career-planner"]);
 const entries = [
   { title: "연봉 실수령액 계산기", href: "/", category: "계산기" as const, description: "연봉·월급·비과세 조건에 따른 세후 월급" },
   ...seasonPages.filter(entry => entry.category === "계산기"),
   ...bonusCalcEntries,
   ...toolPages.filter(entry => entry.category === "계산기" || core.has(entry.href) || (entry.href.startsWith("/tools/") && !toolsHubs.has(entry.href))),
 ];
 return entries.filter((entry, index) => entries.findIndex(other => other.href === entry.href) === index);
}

const calculatorEntries: SearchEntry[] = allCalculators.map((c) => ({
 title: c.title,
 href: `/calc/${c.slug}`,
 category: "계산기" as const,
 description: c.description,
 // 이름을 새로 지은 계산기(seo)는 옛 이름과 다른 이름으로 찾아도 나와야 한다 — "시간외수당"·"일급"·"휴일근로수당"·"원천징수" (2026-12-28)
 ...(c.seo ? { keywords: [...new Set(c.keywords.flatMap((k) => [k, k.replace(/ 계산기?$/, "")]))].join("|") } : {}),
}));

/** 제목에 다 담지 못한 검색어 — 회사 크기별·직급별 연봉 글(2026-12-26), 메일 예시·연차수당 세금 글(2026-12-27), 청년미래적금·청년도약계좌 글, 근로장려금 신청 글(2026-12-27) */
const GUIDE_KEYWORDS: Readonly<Record<string, string>> = {
 "big-corp-vs-mid-2026": "중소기업 연봉|중견기업 연봉|중소기업 평균 연봉|중견기업 평균 연봉|대기업 평균 연봉|연차별 연봉|중소기업 3년차 연봉|중소기업 5년차 연봉|중소기업 10년차 연봉",
 "career-change-mid-level": ["중소기업", "중견기업", "대기업"].flatMap((size) => ["대리", "과장", "차장", "부장", "임원"].map((grade) => `${size} ${grade} 연봉`)).join("|") + "|사원 연봉|사원급 연봉",
 "salary-negotiation-script-2026": "처우협의 메일 답장|희망연봉 답장|오퍼레터 답장|오퍼레터 수락 메일|오퍼레터 거절 메일|입사 포기 메일|입사 포기 문자|연봉 인상 요청 메일|연봉협상 거절 멘트|연봉 재협상",
 "annual-leave-refund-2026": "퇴사 연차수당|미사용 연차수당|연차수당 실수령액|연차수당 지급 시기|연차수당 미지급|연차촉진제도",
 "youth-jump-account-2026": "청년미래적금 2027|청년미래적금 우대형|청년미래적금 갈아타기|청년미래적금 대학생|청년미래적금 중도해지|청년미래적금 금리|청년 적금|중소기업 청년 적금|청년도약계좌 갈아타기",
 // 도약계좌를 가진 사람의 해지·만기는 이 글이 답한다 — 새 청년미래적금 글이 '해지'로 앞서지 않게
 "youth-leap-account-2026": "청년도약계좌 해지|청년도약계좌 중도해지|청년도약계좌 부분 인출",
 "earned-income-credit-2026": "근로장려금 신청방법|근로장려금 반기 신청|근로장려금 정기신청|근로장려금 기한 후 신청|근로장려금 놓치면|근로장려금 서류|근로장려금 재산 기준|근로장려금 전세금|근로장려금 적게|근로장려금 탈락|근로장려금 환수|근로장려금 자동신청|근로장려금 전화번호|근로장려금 3월 5월 차이|근로장려금 자격|근로장려금 나이|근로장려금 대학생|자녀장려금 신청|자녀장려금 조건",
  "industry-best-jobs-2026": "생산직 연봉|사무직 연봉|고졸 생산직 연봉|생산직 평균 연봉", // 자동차 조립원 같은 직업 쪽보다 먼저
};
const guideEntries: SearchEntry[] = koGuideCards.map((g) => ({
 // 제목 끝의 그림 글자(💼·📊)는 떼고 보여 준다 — 글 제목 자체는 그대로다
 title: g.title.replace(/[\s\p{Extended_Pictographic}\uFE0F]+$/u, ""),
 href: `/guides/${g.slug}`,
 category: "가이드" as const,
 description: g.description,
 ...(GUIDE_KEYWORDS[g.slug] ? { keywords: GUIDE_KEYWORDS[g.slug] } : {}),
}));

const glossaryEntries: SearchEntry[] = glossaryData.map((g) => ({
 title: g.title,
 href: `/glossary/${toGlossarySlug(g.title)}`,
 category: "용어" as const,
 description: g.summary,
}));

const qnaEntries: SearchEntry[] = qnaData.map((q) => ({
 title: q.question,
 href: `/qna/${toQnaSlug(q.question)}`,
 category: "Q&A" as const,
 description: q.answer.conclusion.slice(0, 60),
}));

// 회사 별칭(aliases)·검색 전용 별칭(searchAliases)을 숨은 검색어로 싣는다 (2026-11-15 SEASONA, 감사 lib ideas[6]) —
// '삼전'·'하닉'·'현차'처럼 이름에 없는 통칭으로 찾으면 종전엔 0건이었다. 두 목록은 CompanyRepository 가 이미 회사 객체에
// 주입해 이 청크에 실려 있던 데이터라 새 import 는 없다. 드롭다운에는 제목·설명만 그린다(HeaderSearch.tsx).
// 2026-12-27: 검색에서만 쓰는 통칭("카뱅"·"코레일"·"LGD")은 companyNicknames.ts 에서 더한다 — 회사 쪽 메타에는 나가지 않는다.
const companyKeywords = (c: { id: string; name: { en: string }; aliases?: string[]; searchAliases?: string[] }): string =>
 [...new Set([...(c.aliases ?? []), ...(c.searchAliases ?? []), ...(COMPANY_NICKNAMES[c.id]?.split("|") ?? []), c.name.en])].filter(Boolean).join("|");
/** 회사 목록의 카드·찾기 칸과 같은 금액 — 공시 초임이 있는 공공기관은 초임, 나머지는 신입 총액 */
const companyPay = (c: ReturnType<typeof companyRepository.getAll>[number]): string => {
 const official = getPublicPay(c.id);
 return official ? `초임 ${formatManwonKorean(Math.round(official.years[0][1] / 10))}` : `신입 ${formatManwonKorean(Math.round(companySalaryTableRow(c, "entry").total / 10_000))}`;
};
const companyEntries: SearchEntry[] = companyRepository.getAll().map((c) => ({
 title: c.name.ko,
 href: `/salary-db/${c.id}`,
 category: "회사" as const,
 description: industryLabelKo(c.industry),
 keywords: companyKeywords(c),
 name: c.name.ko,
 pay: companyPay(c),
}));
// 상세 쪽이 없는 상장사 200여 곳 — 공시 평균연봉 쪽으로 잇는다. 종전에는 이름을 쳐도 0건이었다(회사 목록의 찾기 칸과 같은 곳, 2026-12-27)
const companyNames = new Set(companyRepository.getAll().map((c) => c.name.ko));
export const listedSearchEntry = (c: DartLiteCompany): SearchEntry => ({
 title: c.nameKo,
 href: `/salary-db/listed/${c.stockCode}`,
 category: "회사",
 description: "사업보고서로 본 평균 급여",
 name: c.nameKo,
 pay: `평균 ${formatManwonKorean(c.avgSalaryManwon)}`,
 priority: 100, // 이름이 같은 직업이나 계산기가 있으면 그쪽이 먼저다(상장사 '성우' ↔ 직업 성우)
});
const listedEntries: SearchEntry[] = listedCohort.filter((c) => !companyNames.has(c.nameKo)).map(listedSearchEntry);

// 기관별 연봉 쪽이 있는 공공기관·지방공기업 (2027-01-01) — 금액은 그 쪽의 신입 초봉(알리오·클린아이 공시)과 같다
const institutionShort = new Map(PUBLIC_PAY_ALL.map((row) => [row[1], row[8]]));
const institutionEntries: SearchEntry[] = PUBLIC_INSTITUTIONS.map((item) => {
 const name = plainName(item);
 // 괄호 안의 정식 이름·약칭과 줄임말로도 찾는다
 const others = [...(/\((.+)\)/.exec(item.name)?.[1].split(",") ?? []), ...(institutionShort.get(item.name)?.split(" ") ?? [])].map((text) => text.trim()).filter((text) => text && text !== name);
 return {
  title: name,
  href: publicInstitutionPath(item),
  category: "회사" as const,
  description: "공시로 본 신입 초봉과 평균연봉",
  ...(others.length ? { keywords: others.join("|") } : {}),
  name,
  pay: `초임 ${formatManwonKorean(Math.round(item.entry![0] / 10))}`,
 };
});

// 회사 별칭을 그 회사의 성과급 계산기에도 붙인다 — "삼전 성과급"·"하닉 성과급"이 계산기로 간다
const companyKeywordsById = new Map(companyRepository.getAll().map((c) => [c.id, `${c.name.ko}|${companyKeywords(c)}`]));
// 성과급 이름만 친 "OPI"·"TAI"·"PS"·"PI" 는 그 이름을 대표하는 회사의 계산기가 먼저다(12·1월 검색 칩에도 TAI·OPI 가 있다).
const BONUS_NAMES: Readonly<Record<string, string>> = { "samsung-bonus": "|OPI|TAI", "sk-hynix-bonus": "|PS|PI" };
const bonusKeywordsByHref = new Map(
 BONUS_CALCS.map((c) => [`/calc/${c.slug}`, `${companyKeywordsById.get(c.companyId) ?? ""}${BONUS_NAMES[c.slug] ?? ""}`]),
);
const withBonusKeywords = (entry: SearchEntry): SearchEntry => {
 const keywords = bonusKeywordsByHref.get(entry.href);
 return keywords ? { ...entry, keywords } : entry;
};

// 직업·지역·업계 — 이름표만 따로 둔 가벼운 목록(searchTopics.ts)
const topicEntries = (topics: readonly SearchTopic[], path: string, title: (name: string) => string, description: string): SearchEntry[] =>
 topics.map(([id, name, ...aliases]) => ({
 title: title(name),
 href: `${path}/${id}`,
 category: "연봉" as const,
 description,
 ...(aliases.length ? { keywords: aliases.join("|") } : {}),
 name,
 }));
const payTopicEntries: SearchEntry[] = [
 { title: "직업별 연봉 순위", href: "/job", category: "연봉", description: "461개 직업의 하위·중위·상위 연봉", keywords: "연봉 높은 직업|고연봉 직업|중위 연봉|문과 직업|전문직" },
 { title: "업종별 연봉", href: "/industry", category: "연봉", description: "업종별 평균 연봉과 회사 순위" },
 { title: "지역별 연봉", href: "/region", category: "연봉", description: "시·도별 평균 연봉" },
 // 금액은 직업 쪽 제목 아래의 평균과 같다
 ...topicEntries(SEARCH_JOBS, "/job", (name) => `${name} 연봉`, "신입·경력 연봉과 세후 월급").map((entry, i) => ({ ...entry, pay: `평균 ${formatManwonKorean(jobsData[i].salary.overall)}` })),
 // 정부 조사로 만든 직업 — 금액은 그 쪽 첫 문장의 중위 연봉
 ...topicEntries(SEARCH_OCCUPATIONS, "/job", (name) => `${name} 연봉`, "하위·중위·상위 연봉과 세후 월급").flatMap((entry) => {
  const page = occupationPages.find((item) => entry.href === `/job/${item.slug}`);
  return page ? [{ ...entry, pay: `${middleWord(page.slug).short} ${formatManwonKorean(page.pay[1])}` }] : [];
 }),
 ...topicEntries(SEARCH_INDUSTRIES, "/industry", (name) => (/(기업|스타트업|기관)$/.test(name) ? `${name} 연봉` : `${name} 업계 연봉`), "회사별 연봉 순위와 초봉"),
 ...topicEntries(SEARCH_REGIONS, "/region", (name) => `${name} 평균 연봉`, "지역 평균 연봉과 주요 회사"),
];

/** 많이 여는 쪽 — 한두 글자("ㅅ", "연")만 쳤을 때 이 차례로 먼저 보인다. 회사는 바닥글의 '인기 회사 연봉'과 같은 곳들 */
const POPULAR: readonly string[] = [
 "/calc/samsung-bonus", "/salary-db/samsung-electronics", "/salary-db/sk-hynix", "/calc/sk-hynix-bonus", "/", "/salary-db/ranking", "/year-end-tax", "/unemployment-benefit",
 "/calc/bonus-calculators", "/salary-db", "/job", "/public-institutions", "/fun/salary-rank", "/career-stages-2026", "/table/2026/annual", "/civil-servant-pay-2027", "/calc/civil-servant-net-pay",
 ...popularCompanies.map((c) => c.href), "/salary-db/hyundai", "/salary-db/kia", "/salary-db/naver", "/salary-db/kakao", "/salary-db/lgelectronics", "/salary-db/hanwha-ocean", "/job/nurse",
 "/job/police-officer", "/job/firefighter", "/minimum-wage-2027", "/tools/finance/severance", "/tools/finance/bonus", "/weekly-holiday-allowance-2026", "/new-employee-2026", "/parental-leave",
 "/earned-income-credit", "/work-clock", "/money-check", "/calc/vacation-pay", "/home-loan", "/income-tax-2026", "/health-insurance-fee-2026",
];
const popularAt = new Map([...new Set(POPULAR)].map((href, i) => [href, i + 1]));
// 계급·급수별 월급 (2026-12-26) — "대위 월급"·"순경 실수령액"·"8급 공무원 월급"이 그 계급의 쪽으로 간다
// '중위 연봉' 은 계급이 아니라 한가운데 값을 찾는 말이라, 계급 이름으로 먼저 잡히지 않게 이름표를 뺀다('중위 월급' 은 제목으로 찾는다)
const rankPayEntries: SearchEntry[] = RANK_NAV.map((rank) => ({
 title: `${rank.name} 월급`,
 href: rankPath(rank),
 category: "연봉" as const,
 description: "세후 실수령액·수당·승진 기간",
 priority: 1,
 ...(rank.aliases ? { keywords: rank.aliases.join("|") } : {}),
 ...(rank.name === "중위" ? {} : { name: rank.name }),
}));

export const searchIndex: SearchEntry[] = [
 ...toolPages,
 ...seasonPages.map(withBonusKeywords),
 ...searchOnlyCalcPages,
 ...calculatorEntries,
 ...guideEntries,
 ...glossaryEntries,
 ...qnaEntries,
 ...companyEntries,
 ...listedEntries,
 ...institutionEntries,
 ...bonusCalcEntries.map(withBonusKeywords),
 ...payTopicEntries,
 ...rankPayEntries,
].map((entry) => (popularAt.has(entry.href) ? { ...entry, popular: popularAt.get(entry.href)! } : entry));

/** 친 글로 찾는다 — 규칙은 searchEngine.ts */
export const { search: searchEntries, nearest: nearestEntries, byPath: entriesByPath } = createSearch(searchIndex);
