"use client";

// /calc/* 페이지별 '마지막 광고 아래' 정적 링크 줄·공식 기준표·장문 본문 (10월 S18 9815d0bb5 → f68e4d01f → 028711270 의 최종 모양,
// 2026-11-18 R5 AFTERADS 재착지 — RL-29·RL-30·RL-31·RL-32).
// ★ 배치 규칙: calc/layout.tsx 의 광고 블록(InArticleAd·쿠팡·HomeTopAd), 공유 fallback, FloatingShareBar, CalcNewsNote 뒤,
//   TopicNextSteps 앞에만 둔다. /calc 페이지는 본문 전부가 calc/layout 하단 광고 위에 있어서 page.tsx 에 두면 어디에 두든 그 광고를
//   밀어낸다(2026-08-16 "광고 위 UI 삽입" 규칙). 클래스·id 를 가진 기존 형제의 자동광고 CSS 경로는 바뀌지 않는다.
// - layout 에는 params 가 없어 usePathname 으로 경로를 고른다(CalcNewsNote·TopicNextSteps 와 같은 패턴).
//   usePathname 은 서버 렌더에서도 동작하므로 프리렌더 HTML 에 <a href>·<table>·본문이 들어간다 → 크롤러가 읽을 수 있다.
// - 항목이 없는 경로는 null — 다른 /calc 페이지의 DOM 은 그대로다(r5AfterAdsBodies.test.ts 가 고정).
// - data-msy-module="calc-after-ads"(링크 줄)·"calc-after-ads-facts"(기준표): 루트 InternalLinkTracker 의 클릭 위임 계측
//   (guide_cta_click, position=모듈 id). internalLinkModules.test.ts 에 등재돼 있다.
// - 대상 URL 은 존재·URL 원장 사이트맵 등재·redirect 출처 아님을 r5AfterAds*.test.ts 가 고정한다.
// - 기준표 수치는 같은 페이지 계산기 compute 와 같은 값, 또는 opActuals(DART) 값이다. 이 파일은 'use client' 라
//   src/lib/bonusHome/opActuals.ts 를 import 하지 않고(psData 까지 /calc 공용 청크에 실림) 리터럴로 적는다 —
//   테스트가 toTril1(opActuals) 와 같은지 고정한다.
// - 장문 본문(G7, H1 14종)은 afterAdsBodies.ts 를 next/dynamic 청크로만 받는다 — 여기서 정적 import 하면 /calc 전 페이지 layout 청크에 실린다.
// - ★ 문구 규칙: 성과급 사실은 보도·뉴스룸·DART 만, '(매체 보도 기준)'을 붙인다. 국회 표결 전 정부안(월세 한도·종부세·중소기업 감면 연장)
//   줄은 여기 두지 않는다 — 표결 다음 날 묶음(RL-21)의 몫이다. '올해·내년·작년'처럼 해가 바뀌면 틀리는 말 대신 연도를 적는다.
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import Link from "@/components/AppLink";
import { CALC_AFTER_ADS_BODY_SLUGS } from "@/lib/simpleCalculators/afterAdsBodySlugs";

const CalcAfterAdsBody = dynamic(() => import("@/components/CalcAfterAdsBody"));
const BODY_SLUGS: ReadonlySet<string> = new Set(CALC_AFTER_ADS_BODY_SLUGS);

export interface CalcAfterAdsLinkItem {
  before: string;
  href: string;
  label: string;
  after: string;
}

/** 마지막 광고 아래 공식 기준표(원출처 수치 그대로, JSON-LD 없음) */
export interface CalcAfterAdsFacts {
  title: string;
  columns: readonly string[];
  rows: readonly (readonly string[])[];
  note?: string;
  source: { label: string; url: string };
}

const LG_HYUNDAI_POSCO_GUIDE = {
  href: "/guides/lg-hyundai-posco-bonus-2026",
  label: "LG·현대차·기아·포스코 성과급 비교 2026",
  after: "을 참고하세요.",
} as const;

const PAYOUT_REPORT = { href: "/insights/bonus-payout-history-2026", label: "2027 대기업 성과급 지급일·지급률" } as const;

/** 현재 경로(끝 슬래시 없음) → 링크 줄(위에서 아래 순서) */
export const CALC_AFTER_ADS_LINKS: ReadonlyMap<string, readonly CalcAfterAdsLinkItem[]> = new Map<string, readonly CalcAfterAdsLinkItem[]>([
  // RL-32(10월 CB-16 de37928ad·605fdc4ae, SJ-02·SE-06 c40f74d43·7604b9581) — 성과급 계산기 8쪽에서 전망·비교 가이드와 실지급률 리포트로.
  // 성과급 사실은 2026-11-18 다시 읽은 보도만, 문장 안에 '(매체 보도 기준)'. 문장(before)은 사이트 전체에서 모두 다르다(테스트).
  // 10월 S18 의 허브 → /calc/bonus-home-plan 줄은 TopicNextSteps 가 이미 같은 목적지를 링크해 다시 싣지 않는다(triage S4 T06b-S18 obsolete).
  [
    "/calc/bonus-calculators",
    [
      {
        before: "은행·보험·조선까지 54곳이 가장 최근에 준 날과 비율, 세후 금액은 ",
        ...PAYOUT_REPORT,
        after: " 표에서 확인할 수 있습니다.",
      },
    ],
  ],
  [
    "/calc/civil-servant-net-pay",
    [
      {
        before: "급수·호봉별 정근수당과 명절휴가비 1회분 예시는 ",
        href: "/civil-servant-pay-2027",
        label: "2027 공무원 봉급표",
        after: " 맨 아래 표에 있습니다.",
      },
    ],
  ],
  [
    "/calc/pension-hike-2027",
    [
      {
        before: "국민연금·건강보험·장기요양보험·고용보험의 2027년 요율은 ",
        href: "/social-insurance-rates-2027",
        label: "2027 4대보험 요율",
        after: "에서 확인하세요.",
      },
    ],
  ],
  [
    "/calc/samsung-bonus",
    [
      {
        // 아이뉴스24 2026-10-07: DS 특별경영성과급은 2027년 정기 주총 뒤 3월 말~4월 초 지급 예정
        before: "2027년 초 OPI와 3월 말~4월 초 특별경영성과급(아이뉴스24 보도 기준)을 미리 가늠해 보려면 ",
        href: "/guides/samsung-opi-forecast-2027",
        label: "삼성전자 OPI 2027년 1월 지급분 전망",
        after: "을 참고하세요(전망은 보도 기반이며 확정이 아닙니다).",
      },
      {
        before: "사업부별 OPI·TAI 최근 지급률과 지급 시기는 ",
        href: "/guides/samsung-opi-tai-complete-2026",
        label: "삼성전자 OPI·TAI 2026 총정리",
        after: "에서 확인하세요.",
      },
      // RL-38(10월 c40f74d43 삼성②, 7604b9581 이 보류) — 대상 가이드의 증권거래세 0.20% 정정(GUIDESB)과 같은 묶음에서만 싣는다.
      // 파이낸셜뉴스 2026-10-07: 세금·건강보험료·기부금 등을 공제한 뒤 자사주로 지급, 지급된 주식은 일정 기간 매도 제한
      {
        before: "DS부문 특별경영성과급은 세금·보험료를 뗀 뒤 자사주로 받고 일정 기간 매도가 제한됩니다(파이낸셜뉴스 보도 기준). 주식 수 산정과 매도 제한 일정은 ",
        href: "/guides/samsung-bonus-treasury-stock-15-trillion-2026",
        label: "삼성전자 자사주 15조 매입과 성과급 주식 수",
        after: "에 정리돼 있습니다.",
      },
      {
        // 비즈한국 2026-01-16: OPI 는 개인 연봉의 최대 50%, SK하이닉스 PS 는 기본급 대비(상한 1,000% 폐지)
        before: "삼성전자 OPI는 연봉 대비, SK하이닉스 PS는 기본급 대비로 지급률 기준이 다릅니다(비즈한국 보도 기준). 두 회사를 포함한 대기업별 실제 지급률은 ",
        ...PAYOUT_REPORT,
        after: " 리포트에서 기준별로 비교할 수 있습니다.",
      },
      {
        // 국세청 해석(원천세과-600): 주식을 지급받은 날의 시가를 근로소득으로 본다
        before: "주식으로 받는 성과급도 받는 날의 시가가 근로소득으로 과세됩니다(국세청 해석). 현금 성과급과 세금을 비교하려면 ",
        href: "/guides/it-rsu-vs-cash-bonus-2026",
        label: "RSU·현금 성과급 세금 2026",
        after: "을 참고하세요.",
      },
    ],
  ],
  [
    "/calc/sk-hynix-bonus",
    [
      {
        before: "2026년 실적분 PS를 영업이익으로 가늠해 보려면 ",
        href: "/guides/sk-hynix-ps-forecast-2027",
        label: "SK하이닉스 PS 2027 전망 — 영업이익 10%",
        after: "를 참고하세요(전망은 보도 기반이며 확정이 아닙니다).",
      },
      {
        // SBS Biz 2026-02-04(기본급 2,964%, 5일 지급)·2026-09-16(당해 현금 50%·자사주 30%, 1·2년 뒤 자사주 10%씩), MTN 2026-09-16(내년 지급분부터)
        // — 값은 psData(PS_HISTORY 2025·AGREEMENT_2026.newSplit)와 같다
        before:
          "2025년 실적분 PS는 기본급의 2,964%(2026년 2월 5일 지급)였고, 2026년 실적분부터는 현금 50%·자사주 30%에 1·2년 뒤 자사주 10%씩입니다(SBS Biz·MTN 보도 기준). 연도별 지급률은 ",
        href: "/guides/sk-hynix-ps-history-2026-prospect",
        label: "SK하이닉스 PS 연도별 지급률과 2026 지급 방식",
        after: "에서 볼 수 있습니다.",
      },
      {
        before: "PS 일부를 퇴직연금에 넣을 때와 현금으로 받을 때 남는 돈은 ",
        href: "/calc/bonus-dc-pension",
        label: "성과급 퇴직연금(DC) 계산기",
        after: "에서 비교할 수 있습니다.",
      },
      {
        before: "SK하이닉스 PS처럼 기본급 대비 %로 주는 회사와 연봉 대비 %로 주는 회사를 기준별로 나눠 모은 대기업별 실지급률은 ",
        ...PAYOUT_REPORT,
        after: "에서 확인하세요.",
      },
      // RL-38(10월 c40f74d43 SK③, 7604b9581 이 보류) — 대상 가이드의 증권거래세 0.20% 정정(GUIDESB)과 같은 묶음에서만 싣는다.
      // 파이낸셜뉴스 2026-10-07(삼성 세후 자사주)·SBS Biz 2026-09-16(SK PS 현금 50%·자사주 30%·이연 자사주)
      {
        before: "삼성전자는 특별경영성과급을 세금·보험료를 뗀 뒤 자사주로, SK하이닉스는 PS를 현금과 자사주로 나눠 줍니다(파이낸셜뉴스·SBS Biz 보도 기준). 두 회사의 주식 성과급 구조 차이는 ",
        href: "/guides/samsung-vs-sk-hynix-stock-bonus-2026",
        label: "삼성전자 vs SK하이닉스 자사주 성과급 비교",
        after: "에서 볼 수 있습니다.",
      },
    ],
  ],
  [
    "/calc/severance-vs-pension",
    [
      {
        before: "성과급을 DC 계좌에 넣으면 세금이 얼마나 달라지는지는 ",
        href: "/calc/bonus-dc-pension",
        label: "성과급 퇴직연금(DC) 계산기",
        after: "에서 셈해 볼 수 있습니다.",
      },
    ],
  ],
  // SBS Biz 2026-09-01: 현대차 2026 임협 가결 — 성과금 400%+1,270만원, 주식 15주
  ["/calc/hyundai-bonus", [{ before: "현대차 2026년 임금협상 성과금 400%+1,270만원(SBS Biz 보도 기준)을 기아·LG·포스코와 비교하려면 ", ...LG_HYUNDAI_POSCO_GUIDE }]],
  [
    "/calc/kia-bonus",
    [
      // MTN 2026-08-28: 기아 2026 임단협 가결 — 경영성과금 300%+400만원·품질향상 격려금 100%+470만원·기념 격려금 400만원, 자사주 47주
      { before: "기아 2026년 임단협 성과금 400%+1,270만원·자사주 47주(MTN 보도 기준)를 현대차·LG·포스코와 비교하려면 ", ...LG_HYUNDAI_POSCO_GUIDE },
      {
        before: "기아처럼 월 기본급 %에 정액을 더해 주는 회사와 연봉 %로 주는 회사를 나눠 모은 실지급률 표는 ",
        ...PAYOUT_REPORT,
        after: " 리포트에 있습니다.",
      },
    ],
  ],
  // 뉴스웨이 2026-02-04: LG에너지솔루션 2025년 경영성과급 최대 75%, 2월 6일 지급
  ["/calc/lg-energy-bonus", [{ before: "LG에너지솔루션 2025년 실적분 최대 75%(뉴스웨이 보도 기준)를 현대차·기아·포스코와 비교하려면 ", ...LG_HYUNDAI_POSCO_GUIDE }]],
  // 이투데이 2026-02-02: LG디스플레이 전 사업부 고정급의 150% 수준 경영성과급
  ["/calc/lg-display-bonus", [{ before: "LG디스플레이 2025년 실적분 150%(이투데이 보도 기준)를 현대차·기아·포스코와 비교하려면 ", ...LG_HYUNDAI_POSCO_GUIDE }]],
  ["/calc/posco-bonus", [{ before: "포스코 성과급 구조를 현대차·기아·LG와 비교하려면 ", ...LG_HYUNDAI_POSCO_GUIDE }]],
  // RL-30(10월 CS-26·dcc7fa586·df8b0b4f9, 2026-11-18 재확인) — 세금·급여 간이 계산기에서 같은 의도의 전용 페이지로 한 줄씩.
  // 표결 전 정부안 줄(월세 세액공제 한도·종부세 기본공제·중소기업 취업자 감면 연장)은 표결 다음 날 묶음(RL-21) 몫이라 두지 않는다.
  // 스트레스 DSR 줄(10월 d9312cae9)은 2026-11-18 금융위원회 원문으로 지방 주담대 유예 수치를 다시 확인하지 못해 뺐다.
  [
    "/calc/corporate-tax-quick",
    [
      {
        // 국세청 법인세 세율(2026.1.1. 이후 개시 사업연도 10·20·22·25%) — 2023~2025년 개시분 9~24%
        before:
          "2023~2025년 개시 사업연도(12월 결산 법인의 2026년 3월 신고분까지)는 9~24%, 2026년 1월 1일 이후 개시 사업연도부터는 10~25%입니다. 사업자 세제 변경은 ",
        href: "/tax-changes-2026",
        label: "2026 세법 변경사항",
        after: "에서 함께 확인하세요.",
      },
    ],
  ],
  [
    "/calc/dividend-tax-quick",
    [
      {
        // 국세청 2026-03-09 보도자료(nttSn=1349597): 2026.1.1. 이후 지급분, 이듬해 5월 신고 때 분리과세 신청, 14·20·25·30%
        before:
          "2026년 1월 1일 이후 받은 고배당기업 배당은 다음 해 5월 종합소득세 신고 때 분리과세(14~30%)를 신청할 수 있습니다(국세청 안내). 2026년부터 시행 중인 세제 변경은 ",
        href: "/tax-reform-2026",
        label: "2026 세법개정안 총정리",
        after: "의 '2026년에 이미 시행된 것들'에서 확인하세요.",
      },
    ],
  ],
  [
    "/calc/registration-tax-quick",
    [
      {
        // 지방세법 제23조 제1호: 취득을 원인으로 하는 등기는 등록면허세의 '등록'에서 빠진다(취득세로 과세)
        before: "매매·증여·상속으로 소유권을 넘기는 등기는 등록면허세가 아니라 취득세로 한 번에 냅니다. 주택 수·면적별 세율은 ",
        href: "/tools/real-estate/acquisition-tax",
        label: "취득세 계산기",
        after: "에서 계산하세요.",
      },
    ],
  ],
  [
    "/calc/employee-cost-quick",
    [
      {
        before: "국민연금·건강보험·장기요양·고용보험·산재보험의 항목별 회사 부담 요율은 ",
        href: "/social-insurance-rates-2026",
        label: "2026 4대보험 요율표",
        after: "에서 확인하세요.",
      },
    ],
  ],
  [
    "/calc/hourly-to-yearly",
    [
      {
        // 고용노동부 고시 제2026-60호(2026-08-05): 2027년 시간급 10,700원, 월 209시간 기준 2,236,300원 — src/config/minimumWage.ts 와 같다
        before: "2027년 1월 1일부터 적용되는 최저임금은 시급 10,700원(월 2,236,300원, 고용노동부 고시)입니다. 월급·연봉 환산은 ",
        href: "/minimum-wage-2027",
        label: "2027 최저임금 환산표",
        after: "에서 바로 볼 수 있습니다.",
      },
    ],
  ],
  [
    "/calc/parental-leave-household-gap",
    [
      {
        // 고용노동부: '6+6 부모육아휴직제'는 '부모함께 육아휴직제'로 이름이 바뀌었다(대상 페이지는 6+6 표기)
        before: "휴직 수입 칸에 넣을 육아휴직 급여 자체는 ",
        href: "/parental-leave",
        label: "육아휴직 급여 계산기 2026",
        after: "에서 부모함께 육아휴직(옛 6+6) 조건까지 넣어 계산할 수 있습니다.",
      },
    ],
  ],
  [
    "/calc/medical-expense-coverage",
    [
      {
        // 국세청: 실손의료보험금 수령액은 그 원인이 된 연도의 의료비에서 뺀다
        before: "연말정산 의료비 세액공제에서는 실손보험금으로 돌려받은 금액을 빼고 계산합니다. 공제액은 ",
        href: "/medical-tax-credit-2026",
        label: "의료비 세액공제 계산기",
        after: "에서 확인하세요.",
      },
    ],
  ],
]);

/** 현재 경로(끝 슬래시 없음) → 공식 기준표 */
export const CALC_AFTER_ADS_FACTS: ReadonlyMap<string, CalcAfterAdsFacts> = new Map<string, CalcAfterAdsFacts>([
  // RL-30 CS-27 ① — 계산기 compute(batch2.ts electricity-bill)와 같은 값. 한전 사이버지점 요금표·법제처 생활법령(2026-10-15 기준) 2026-11-18 대조
  [
    "/calc/electricity-bill",
    {
      title: "주택용 전력(저압) 누진 요금표",
      columns: ["월 사용량", "기본요금(원/호)", "전력량요금(원/kWh)"],
      rows: [
        ["200kWh 이하", "910", "120.0"],
        ["201~400kWh", "1,600", "214.6"],
        ["400kWh 초과", "7,300", "307.3"],
      ],
      note: "부가가치세 10%와 전력산업기반기금(전기요금의 2.7%)이 더해집니다. 기후환경요금·연료비조정요금은 별도이고, 7~8월은 누진 구간을 300kWh·450kWh로 넓힌 하계 요금이 따로 적용됩니다.",
      source: {
        label: "법제처 찾기쉬운 생활법령정보 — 주택용 전기요금(2026년 10월 15일 기준)",
        url: "https://easylaw.go.kr/CSP/CnpClsMain.laf?popMenu=ov&csmSeq=1008&ccfNo=2&cciNo=1&cnpClsNo=1",
      },
    },
  ],
  // RL-30 CS-27 ③ — 법인세율 신구 비교(계산기 compute 는 2026년 이후 개시분). 국세청 법인세 세율 쪽 2026-11-18 대조
  [
    "/calc/corporate-tax-quick",
    {
      title: "법인세율(사업연도 개시일 기준)",
      columns: ["과세표준", "2023~2025년 개시", "2026년 이후 개시"],
      rows: [
        ["2억원 이하", "9%", "10%"],
        ["2억원 초과~200억원 이하", "19%", "20%"],
        ["200억원 초과~3,000억원 이하", "21%", "22%"],
        ["3,000억원 초과", "24%", "25%"],
      ],
      note: "2026년 이후 개시분 누진공제는 2,000만원·4억 2,000만원·94억 2,000만원이며, 법인지방소득세는 별도입니다.",
      source: {
        label: "국세청 — 법인세 세율(2026년 이후 개시 사업연도, 2026년 11월 확인)",
        url: "https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?cntntsId=7746&mi=2372",
      },
    },
  ],
  // 조세특례제한법 제30조 제1항(법률 제22152호, 2026-12-22 공포) — 2027년 이후 소득. 권역 범위는 시행령 몫
  [
    "/calc/smb-income-tax-break",
    {
      title: "2027년 소득부터 적용되는 권역별 감면",
      columns: ["사업장 권역", "청년", "60세 이상·장애인·경력단절"],
      rows: [
        ["1권역", "90%, 5년", "70%, 3년"],
        ["2권역", "90%, 6년", "75%, 3년"],
        ["3권역", "90%, 7년", "80%, 3년"],
        ["4권역", "90%, 10년", "90%, 3년"],
      ],
      note: "한도는 과세기간당 200만원이고 2029년 12월 31일까지 취업한 사람이 대상입니다. 권역에 들어가는 지역은 시행령에서 정합니다.",
      source: {
        label: "국가법령정보센터 — 조세특례제한법 제30조(2026년 12월 22일 공포)",
        url: "https://www.law.go.kr/법령/조세특례제한법",
      },
    },
  ],
  // RL-30 CS-27 ② — 질병관리청 6단계(계산기 판정 batch2.ts bmi-quick 과 같은 경계)
  [
    "/calc/bmi-quick",
    {
      title: "성인 비만 판정 기준표(체질량지수)",
      columns: ["분류", "BMI(kg/m²)"],
      rows: [
        ["저체중", "18.5 미만"],
        ["정상", "18.5~22.9"],
        ["비만 전단계(과체중)", "23.0~24.9"],
        ["1단계 비만", "25.0~29.9"],
        ["2단계 비만", "30.0~34.9"],
        ["3단계 비만(고도 비만)", "35.0 이상"],
      ],
      note: "체질량지수는 체중(kg)을 키(m)의 제곱으로 나눈 값이며, 근육량이 많거나 고령이면 실제 체지방과 차이가 날 수 있습니다.",
      source: {
        label: "질병관리청 국가건강정보포털 — 비만(2026년 7월 29일 업데이트)",
        url: "https://health.kdca.go.kr/healthinfo/biz/health/gnrlzHealthInfo/gnrlzHealthInfo/gnrlzHealthInfoView.do?cntnts_sn=6694",
      },
    },
  ],
  // RL-31(10월 c40f74d43·6de4b0439 SJ-01) — 성과급 계산기 영업이익 칸의 공식 실적. 값은 opActuals.ts(DART 요약연결 영업이익, 백만원)를
  // toTril1 로 반올림한 것과 같다(r5AfterAdsOpTable.test.ts 가 고정). 2분기 = 반기 − 1분기, 3분기 = 1~3분기 누적 − 반기.
  // 3분기보고서: 삼성전자 rcpNo 20261116001482, SK하이닉스 rcpNo 20261116001715 (둘 다 2026-11-16 접수, R4 가 opActuals 에 반영).
  [
    "/calc/samsung-bonus",
    {
      title: "삼성전자 2026년 분기별 영업이익(연결, DART 공시)",
      columns: ["기간", "영업이익(연결)", "구분"],
      rows: [
        ["2026년 1분기", "57.2조원", "확정(1분기보고서)"],
        ["2026년 2분기", "89.5조원", "확정(반기-1분기)"],
        ["2026년 3분기", "107.4조원", "확정(누적-반기)"],
        ["2026년 1~3분기 누적", "254.2조원", "확정(3분기보고서)"],
      ],
      note: "1분기는 분기보고서(2026-05-15 접수), 2분기는 반기보고서(2026-08-14 접수)에서 계산했고, 0.1조원 단위 반올림이라 세 분기 합이 1~3분기 누적과 0.1조원 다를 수 있습니다. 계산기 영업이익 칸은 DS부문 기준이며, 같은 3분기보고서의 DS부문 영업이익은 1~3분기 249.4조원(3분기 106.5조원)입니다.",
      source: {
        label: "금융감독원 DART — 삼성전자 분기보고서(2026.09, 2026-11-16 접수)",
        url: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20261116001482",
      },
    },
  ],
  [
    "/calc/sk-hynix-bonus",
    {
      title: "SK하이닉스 2026년 분기별 영업이익(연결, DART 공시)",
      columns: ["기간", "영업이익(연결)", "구분"],
      rows: [
        ["2026년 1분기", "37.6조원", "확정(1분기보고서)"],
        ["2026년 2분기", "60.5조원", "확정(반기-1분기)"],
        ["2026년 3분기", "83.3조원", "확정(누적-반기)"],
        ["2026년 1~3분기 누적", "181.5조원", "확정(3분기보고서)"],
      ],
      note: "1분기는 분기보고서(2026-05-15 접수), 2분기는 반기보고서(2026-08-14 접수)에서 계산했고, 0.1조원 단위 반올림이라 세 분기 합이 1~3분기 누적과 0.1조원 다를 수 있습니다. 계산기 영업이익 칸에는 연간 합계를 넣습니다.",
      source: {
        label: "금융감독원 DART — SK하이닉스 분기보고서(2026.09, 2026-11-16 접수)",
        url: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20261116001715",
      },
    },
  ],
  // 2027년 설 날짜는 koreanHolidays.ts 와 같다. 설 상여금 조사: 중소기업중앙회 2026년(쿠키뉴스), 사람인 2025년 https://magazine.hankyung.com/business/article/202501219009b
  [
    "/calc/holiday-bonus",
    {
      title: "2027년 설 연휴와 설 상여금 기준",
      columns: ["항목", "내용"],
      rows: [
        ["2027년 설 연휴", "2월 6일(토)~9일(화), 설날은 2월 7일(일)이고 9일은 대체공휴일"],
        ["2026년 설 중소기업 평균", "정액 지급 기업 1인당 59만 3,000원, 지급 예정 46.8%(819곳)"],
        ["2025년 설 기업 평균", "1인당 78만원 — 300인 이상 138만원, 100인 미만 74만원(1,194곳)"],
        ["지급 의무", "취업규칙·단체협약·근로계약에 정한 경우에 있음"],
        ["공무원 명절휴가비", "설·추석 각각 월봉급액의 60%"],
      ],
      note: "2025년 설 평균은 사람인 조사(한경비즈니스 2025년 1월 보도), 공무원 명절휴가비는 공무원수당 등에 관한 규정에 따른 비율입니다. 조사마다 대상 기업이 달라 두 평균을 그대로 비교할 수 없습니다.",
      source: {
        label: "쿠키뉴스 — 중소기업중앙회 2026년 설 자금 수요조사(2026년 2월 10일 보도)",
        url: "https://www.kukinews.com/article/view/kuk202602100060",
      },
    },
  ],
  // 값의 기준: opiData.ts(삼성전자 OPI), sk-hynix-bonus/psData.ts(PS), 각 회사 계산기 FAQ — 시험 y27AfterAdsFacts 가 대조한다
  [
    "/calc/bonus-calculators",
    {
      title: "2026년 1~3월에 성과급을 받은 날",
      columns: ["회사·성과급", "지급일", "지급률(2025년 실적분)"],
      rows: [
        ["삼성전자 OPI", "2026년 1월 30일", "연봉의 47%(DS)·50%(MX)"],
        ["삼성디스플레이 OPI", "2026년 1월 30일", "연봉의 36%"],
        ["삼성바이오로직스 OPI", "2026년 1월 30일", "연봉의 50%"],
        ["SK하이닉스 하반기 PI", "2026년 1월 30일", "기본급의 150%"],
        ["SK하이닉스 PS", "2026년 2월 5일", "기본급의 2,964%"],
        ["LG에너지솔루션", "2026년 2월 6일", "기본급의 75%"],
        ["LG이노텍", "2026년 2월 6일", "기본급의 325~523%"],
        ["LG전자", "2026년 2월 10일", "기본급의 47~539%"],
        ["한화에어로스페이스", "2026년 2월 13일", "월 기본급의 494.8~725%"],
        ["LG유플러스", "2026년 2월 13일", "기본급의 429%"],
        ["KB국민은행", "2026년 2월", "기준임금의 300%"],
        ["대한항공", "2026년 3월 26일 주총 뒤", "월 기본급의 평균 393%"],
      ],
      note: "언론 보도 기준입니다. 2027년 날짜와 비율은 회사별 발표가 보도되면 갱신합니다.",
      source: {
        label: "뉴시스 2026년 2월 4일(SK하이닉스 PS) — 나머지 기사는 아래 표의 링크",
        url: "https://www.newsis.com/view/NISX20260204_0003502924",
      },
    },
  ],
]);

function keyOf(pathname: string | null | undefined): string | null {
  if (!pathname) return null;
  return pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
}

export function calcAfterAdsLinkFor(pathname: string | null | undefined): readonly CalcAfterAdsLinkItem[] | null {
  const key = keyOf(pathname);
  return key ? CALC_AFTER_ADS_LINKS.get(key) ?? null : null;
}

export function calcAfterAdsFactsFor(pathname: string | null | undefined): CalcAfterAdsFacts | null {
  const key = keyOf(pathname);
  return key ? CALC_AFTER_ADS_FACTS.get(key) ?? null : null;
}

/** 마지막 광고 아래 장문 본문이 있는 간이 계산기면 그 슬러그, 아니면 null (afterAdsBodySlugs.ts 14종) */
export function calcAfterAdsBodySlugFor(pathname: string | null | undefined): string | null {
  const key = keyOf(pathname);
  if (!key || !key.startsWith("/calc/")) return null;
  const slug = key.slice("/calc/".length);
  return BODY_SLUGS.has(slug) ? slug : null;
}

export default function CalcAfterAdsLink() {
  const pathname = usePathname();
  const items = calcAfterAdsLinkFor(pathname);
  const facts = calcAfterAdsFactsFor(pathname);
  const bodySlug = calcAfterAdsBodySlugFor(pathname);
  if (!items && !facts && !bodySlug) return null;

  // 폭은 calc/layout 광고 블록(max-w-4xl·같은 좌우 여백)과 맞춘다. 클래스는 모두 기존 사용분.
  return (
    <>
      {facts && (
        <section
          data-msy-module="calc-after-ads-facts"
          aria-label={facts.title}
          className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-10"
        >
          <h2 className="mb-3 text-lg font-bold text-foreground">{facts.title}</h2>
          <div className="overflow-x-auto">
            <table className="ms-tight-table w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  {facts.columns.map((col) => (
                    <th key={col} scope="col" className="py-2 pr-3 text-left font-semibold text-foreground">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {facts.rows.map((row) => (
                  <tr key={row[0]} className="border-b border-border">
                    {row.map((cell, i) =>
                      i === 0 ? (
                        <th key={i} scope="row" className="py-2 pr-3 text-left font-semibold text-foreground">
                          {cell}
                        </th>
                      ) : (
                        <td key={i} className="py-2 pr-3 text-muted-foreground tabular-nums">
                          {cell}
                        </td>
                      ),
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {facts.note && <p className="mt-3 text-sm leading-relaxed text-faint">{facts.note}</p>}
          <p className="mt-2 text-sm leading-relaxed text-faint">
            출처:{" "}
            <a href={facts.source.url} target="_blank" rel="noopener noreferrer" className="underline">
              {facts.source.label}
            </a>
          </p>
        </section>
      )}
      {items?.map((item) => (
        <p
          key={item.href}
          data-msy-module="calc-after-ads"
          className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-10 text-sm leading-relaxed text-faint"
        >
          {item.before}
          <Link href={item.href} className="font-bold text-primary hover:underline">
            {item.label}
          </Link>
          {item.after}
        </p>
      ))}
      {/* 장문 본문은 맨 끝(기준표·링크 줄 뒤) */}
      {bodySlug && <CalcAfterAdsBody slug={bodySlug} />}
    </>
  );
}
