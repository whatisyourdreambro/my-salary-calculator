// src/app/civil-servant-pay-2027/page.tsx
// 2027 공무원 봉급 전망 시즌 페이지 — 예산안 발표(8월 말)~확정(12월 말) 검색 선점
//
// 현재 상태(2026-12-25): 2027년 예산(총보수 3.9% 인상)은 2026-12-02 국회 통과. 공무원보수규정·수당규정 개정안은
//   2026-12-22 예고(인사혁신처 공고 제2026-670호·제2026-671호, 의견 12-23 까지) — 봉급표 별표는 공고에 붙지 않았다.
//   표는 RAISE_2027_BUDGET 3.9% 단순 적용 예상치다.
// ★ 확정 전환(2027-01): src/lib/payTablesFull2027.ts 의 PAY_FULL_2027 에 공포된 별표 3 숫자를 넣으면 title·description·배지·
//   첫 문장·출처·선택기·일정·봉급표·해설·FAQ·공유 문구·수당 예시표가 확정 금액으로 바뀌고, 마지막 광고 아래에 9급~1급 전 호봉
//   표(#general-full-table)와 Dataset 이 나온다. 손으로 고치는 것은 MODIFIED 한 줄뿐이다(런북 5단계, 테스트가 확인).
//   세후 표·시간외 단가·초임 보수 내역은 PaySections.tsx 가 그리고, 금액은 모두 렌더할 때 셈한다(src/lib/publicPay2027.ts).
//   국무회의 의결일부터 공포일까지는 PAY_APPROVAL_2027(보도자료 숫자)이 제목·일정·첫 질문을 바꾼다.
//   예상 문구는 공포 전후 어느 날에도 맞도록 날짜 없이 적었다. 확정 문구는 광고 위에서 예상 문구보다 길지 않다.
// 사실관계 출처: 머니투데이·아시아경제·서울경제 2026-09-01~02 (권고안 경위는 뉴시스·이투데이 2026-07),
//   예산 통과 https://mt.co.kr/politics/2026/12/03/2026120223414199851
//
// 네이버 저CTR 정렬 (2026-09-25, 감사 배치 B20): 네이버 노출 118,063·CTR 1.1%, 주 검색어
//   '2027년 공무원 봉급표'(16,513 노출 0.9%)·'2027 공무원 봉급표'·'2027년 공무원 인상률'.
//   title·description(=og·twitter)·H1·리드를 검색어 형태(2027년·인상률·호봉별 월급)로 맞추고
//   리드 첫 문장이 '인상률 3.9%'와 그 근거(국회 통과 예산)를 먼저 답하게 제자리 교체
//   (리드 글자 수·H1 폭 이전 이하, 광고 위 블록 추가 없음 — payTableSnippets.test.ts 가드).
//   title 에는 근거 '예산'과 '예상'을 남겨 호봉별 확정표처럼 읽히지 않게 한다(YMYL).
//   H1 은 사이트 폰트 실측(헤드리스 크롬, 뷰포트 300~1400px 1px 단위)으로 이전 H1 보다 어느 폭에서도
//   줄 수가 늘지 않는 문구만 쓴다 — '인상률 3.9% 적용 예상'은 835~921px·523~575px 에서 한 줄 늘어
//   HomeTopAd 를 36~48px 밀어 기각(리뷰 2026-09-25).
//   네이버 28일 판정: 배포일부터 같은 길이 창으로 클릭·CTR 비교.

import TopicNextSteps from '@/components/TopicNextSteps';
import type { Metadata } from "next";
import Link from "@/components/AppLink";
import {
  TrendingUp,
  ArrowRight,
  Calculator,
  FileText,
  Calendar,
  AlertTriangle,
} from "lucide-react";
import { buildPageMetadata } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import PublishedMeta from "@/components/PublishedMeta";
import { breadcrumbLd, faqLd, articleLd, datasetLd, speakableLd } from "@/lib/structuredData";
import { CITATION_POLICY_URL } from "@/lib/citationPolicy";
import RelatedCalculators from "@/components/RelatedCalculators";
import {
  InArticleAd,
  HomeTopAd,
  CalcResultAd,
  GuideMidAd,
  MultiplexAd,
} from "@/components/AdPlacement";
import CoupangBanner from "@/components/CoupangBanner";
import ShareButtons from "@/components/ShareButtons";
import CivilPayForecastSelector from "./CivilPayForecastSelector";
import PrivateFeedback from "@/components/PrivateFeedback";
import SecurityPayFullTable, { SECURITY_PAY_YEAR } from "@/components/SecurityPayFullTable";
import PayStepTable from "@/components/PayStepTable";
import {
  GENERAL_PAY_ROWS_2026,
  RAISE_2027_RECOMMENDED,
  RAISE_2027_BUDGET,
  forecast2027,
} from "@/lib/civilServantPay";
import { CIVIL_HOLIDAY_BONUS_RATE_2026 } from "@/lib/civilServantAllowances2026";
import { CIVIL_PAY_YEAR, jeonggeunPct } from "@/lib/civilServantNetPay";
import { GENERAL_GRADES_FULL, GENERAL_PAY_FULL_2026, payAt, pickPayColumns } from "@/lib/payTablesFull2026";
import { PAY_APPROVAL_2027, PAY_FULL_2027, generalRaiseRange, pay2027SourceLabel, raisePct, ratePct } from "@/lib/payTablesFull2027";
import { ALLOWANCE_2027_CONFIRMED, GENERAL_ENTRY, RULES_DRAFT_2027, manInt, risePctInt, unitPrices } from "@/lib/publicPay2027";
import PaySections from "./PaySections";
import RankPayLinks from "@/components/RankPayLinks";

const fmt = (n: number) => n.toLocaleString("ko-KR");
const pctMin = (RAISE_2027_RECOMMENDED.min * 100).toFixed(1);
const pctMax = (RAISE_2027_RECOMMENDED.max * 100).toFixed(1);
const pct = (RAISE_2027_BUDGET * 100).toFixed(1);

// 확정표가 들어오기 전까지 null
const CONFIRMED = PAY_FULL_2027;
const finalPct = CONFIRMED ? ratePct(CONFIRMED.commonRate) : "";
const SOURCE_LABEL = CONFIRMED ? pay2027SourceLabel(CONFIRMED.sourceUrl) : "";
const RANGE = CONFIRMED ? generalRaiseRange(CONFIRMED) : null;
const FULL_2027_LOWER = CONFIRMED ? pickPayColumns(CONFIRMED.general, 0, 5) : [];
const FULL_2027_UPPER = CONFIRMED ? pickPayColumns(CONFIRMED.general, 5, 9) : [];
/** 화면 요약표(9급~5급 1~10호봉)의 2027 금액 — 확정 전에는 3.9% 단순 적용 예상치, 확정 뒤에는 공포된 금액 */
const PAY_ROWS_2027 = GENERAL_PAY_ROWS_2026.map(([hobong, ...pays]) => [
  hobong,
  ...pays.map((pay, i) => (CONFIRMED ? payAt(CONFIRMED.general, hobong, i + 1) : forecast2027(pay))),
]);

// 9급 1호봉 (메타·FAQ·리드문 공용) — 확정 전에는 3.9% 단순 적용, 저연차 추가 인상 미반영
const g9h1Base = GENERAL_PAY_ROWS_2026[0][1];
const g9h1 = PAY_ROWS_2027[0][1];

// 인사혁신처 2026-12-22 공고 — 공무원보수규정 개정안(제2026-670호)·공무원수당 등에 관한 규정 개정안(제2026-671호)
const MPM_NOTICE_BASE =
  "https://www.mpm.go.kr/mpm/lawStat/infoLaw/lawMaking/?boardId=bbs_0000000000000040&mode=view&cntId=";
const PAY_DRAFT_NOTICE_URL = `${MPM_NOTICE_BASE}1317`;
const ALLOWANCE_DRAFT_NOTICE_URL = `${MPM_NOTICE_BASE}1318`;

/** 마지막 광고 아래 정근수당·명절휴가비 예시 — [급수, 호봉, 가정한 근무연수] */
const EXTRA_PAY_CASES: ReadonlyArray<readonly [string, number, number]> = [
  ["9급", 1, 1],
  ["9급", 5, 4],
  ["8급", 5, 6],
  ["7급", 5, 8],
  ["7급", 10, 12],
  ["6급", 15, 18],
];
const EXTRA_PAY_ROWS = EXTRA_PAY_CASES.flatMap(([grade, hobong, years]) => {
  const pay = (CONFIRMED?.general ?? GENERAL_PAY_FULL_2026).find(([step]) => step === hobong)?.[GENERAL_GRADES_FULL.indexOf(grade) + 1];
  if (typeof pay !== "number") return [];
  const pct = jeonggeunPct(years);
  return [{
    label: `${grade} ${hobong}호봉`,
    pay,
    years,
    pct,
    jeonggeun: Math.floor((pay * pct) / 100),
    holiday: Math.round(pay * CIVIL_HOLIDAY_BONUS_RATE_2026),
  }];
});

/** 수당을 더하고 기여금·보험료·세금을 뺀 9급 1호봉 평달 세후 */
const g9h1Net = GENERAL_ENTRY.net;

// 국무회의 의결일부터 공포일까지 — 인사혁신처 보도자료의 숫자가 들어온 며칠
const APPROVED = CONFIRMED ? null : PAY_APPROVAL_2027;

// 이전 title: "2027년 공무원 봉급표 예상 — 예산 인상률 3.9%·호봉별 월급"(~2026-12-26). '예상'이 확정표로 읽히지 않게 한다.
const PAGE_TITLE = CONFIRMED
  ? "2027년 공무원 봉급표 확정 — 호봉별 월급과 세후"
  : APPROVED
    ? `2027년 공무원 봉급표 — ${ratePct(APPROVED.commonRate)}% 인상 의결, 호봉별 세후`
    : "2027년 공무원 봉급표 예상 — 호봉별 월급과 세후";
const PAGE_DESCRIPTION = CONFIRMED
  ? `2027년 공무원 봉급표가 확정됐습니다. 9급 1호봉은 월 ${fmt(g9h1)}원, 수당을 더하고 세금과 기여금을 빼면 약 ${fmt(g9h1Net)}원입니다. 9급~1급 전 호봉과 급수별 세후, 시간외 단가까지 담았습니다.`
  : `2027년 공무원 봉급표는 보수규정이 공포되면 확정됩니다. 예산 인상률 ${pct}%를 넣은 9급~5급 예상 월급과 세후, 9급 월 300만원의 내역, 5~7급 시간외 단가 개정안을 계산했습니다.`;
// 마지막 실질 수정 9/25(B20 리드·FAQ·자료 확인일). 9/27 계산기 역링크·10/19 링크 상자는 날짜를 올리지 않는다
// (B36, 운영자 승인 8 — sitemap 은 10/19 링크 검토일 유지, PAGE_VISIBLE_REVISION_DATES).
// 확정표를 넣는 커밋에서 이 줄을 원문 대조일(PAY_FULL_2027.checked)로 올리고 사이트맵 행·검토 원장을 함께 고친다(런북 5단계).
const MODIFIED = "2026-12-26";
const MODIFIED_AT = `${MODIFIED}T00:00:00+09:00`;

export const metadata: Metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: "/civil-servant-pay-2027",
  ogType: "article",
  publishedTime: "2026-08-16",
  modifiedTime: MODIFIED_AT,
  // ⚠ 연도 없는 "공무원 봉급표" 단독 키워드 금지 — 2026 페이지 잠식 방지
  keywords: [
    "2027년 공무원 봉급표",
    "2027 공무원 봉급표",
    "공무원 봉급표 2027",
    "2027년 공무원 인상률",
    "공무원 인상률 2027",
    "2027 공무원 월급",
    "2027 9급 공무원 월급",
    "공무원보수위원회 권고",
    "2027 공무원 봉급 인상",
  ],
});

/** 시간외근무 1시간 단가 — 2026년, 그리고 2027년(수당규정이 공포되기 전에는 개정안대로) */
const overtime26 = (grade: string) => unitPrices(grade, 2026).hour;
const overtime27 = (grade: string) => unitPrices(grade, 2027, RULES_DRAFT_2027).hour;

const FAQ_FORECAST = [
  {
    question: "2027년 공무원 인상률은 몇 %이고, 확정됐나요?",
    answer:
      `${
        APPROVED
          ? `개정 공무원보수규정이 ${APPROVED.date} 국무회의를 통과했습니다. 공통 ${ratePct(APPROVED.commonRate)}%, 7~9급 1호봉 봉급은 ${ratePct(APPROVED.entryRate)}% 오르고, 급수·호봉별 봉급표는 공포와 함께 확정됩니다.`
          : `2027년 예산에 총보수 ${pct}% 인상이 담겨 2026년 12월 2일 국회를 통과했습니다. 급수·호봉별 봉급표는 개정된 공무원보수규정이 공포되면 확정됩니다.`
      } ${pct}%는 공무원 전체 보수의 인상률이라 내 호봉의 인상률과는 다를 수 있습니다. 2026년에도 공통 인상률은 3.5%였지만 7~9급 1호봉 봉급은 6.6% 올랐습니다.`,
  },
  {
    question: "3.9%면 9급 1호봉 월급은 얼마가 되나요?",
    answer:
      `봉급은 2026년 ${fmt(g9h1Base)}원에서 약 ${fmt(g9h1)}원이 됩니다. 직급보조비, 정액급식비, 정근수당 가산금, 시간외근무 10시간을 더하면 세전 약 ${fmt(GENERAL_ENTRY.grossMonthly)}원이고, 연금 기여금과 건강보험료, 세금을 빼면 약 ${fmt(g9h1Net)}원입니다. 정부는 7~9급 저연차를 3.9%보다 더 올리겠다고 밝혔으므로 확정 금액은 이보다 클 수 있습니다.`,
  },
  {
    question: "시간외수당 단가는 얼마가 되나요?",
    answer:
      `2026년 1시간 단가는 9급 ${fmt(overtime26("9급"))}원, 8급 ${fmt(overtime26("8급"))}원, 7급 ${fmt(overtime26("7급"))}원, 6급 ${fmt(overtime26("6급"))}원, 5급 ${fmt(overtime26("5급"))}원입니다. 2027년에는 봉급이 오른 만큼 오르고, 5~7급은 봉급에 곱하는 비율이 55%에서 60%로 오르는 개정안도 2026년 12월 22일 예고됐습니다. 개정안대로면 7급은 약 ${fmt(overtime27("7급"))}원입니다. 공무원보수위원회가 함께 권고한 6~9급 직급보조비 인상은 개정안에 담기지 않았습니다.`,
  },
  {
    question: "2026년 인상률은 얼마였나요? (참고 기준)",
    answer:
      `2026년은 전체 3.5% 인상으로 2017년 이후 최고였고, 7~9급 저연차 구간은 처우개선 가산을 더해 최대 6.6% 인상됐습니다. 9급 1호봉 월 봉급은 2,133,000원, 수당 포함 초임 보수는 연 3,428만원이었습니다. 2027년 예산의 ${pct}%는 2011년 이후 16년 만의 최대 인상률입니다.`,
  },
  {
    question: "확정 봉급표는 언제, 어디서 확인할 수 있나요?",
    answer:
      "봉급표는 개정 공무원보수규정이 국무회의 의결을 거쳐 공포되면 확정됩니다. 2026년 봉급표가 담긴 개정 규정은 2026년 1월 2일 공포됐습니다. 확정된 표는 국가법령정보센터(law.go.kr)의 공무원보수규정 별표와 인사혁신처(mpm.go.kr) 봉급표에서 볼 수 있습니다. 2026년 표는 2026 공무원 봉급표 페이지에서 확인하세요.",
  },
  {
    question: "이 페이지의 예상 월급은 얼마나 정확한가요?",
    answer:
      `본 예상표는 2026년 확정 봉급표에 예산 인상률 ${pct}%를 단순 적용한 계산입니다. 정부가 예고한 7~9급 초임 추가 인상처럼 급수·호봉마다 다른 조정이 있으면 확정 봉급표와 차이가 납니다. 5급 이상은 대부분 성과급적 연봉제 대상이라 실제 보수는 호봉별 봉급이 아니라 연봉으로 정해집니다(공무원보수규정 별표 31). 참고용으로만 쓰고 최종 금액은 공포된 봉급표로 확인하세요.`,
  },
];

// 확정 FAQ — 봉급은 모두 PAY_FULL_2027(원문)과 2026 원문에서 계산한다
const FAQ_CONFIRMED =
  CONFIRMED && RANGE
    ? [
        {
          question: "2027년 공무원 인상률은 몇 %이고, 확정됐나요?",
          answer: `확정됐습니다. 개정 공무원보수규정이 공포돼(${CONFIRMED.basis}) 2027년 봉급표가 정해졌습니다. 총보수 인상률은 ${finalPct}%이고, 2026년 표와 비교한 급수·호봉별 봉급 인상률은 ${RANGE.text}입니다. 이 페이지의 봉급은 공포된 봉급표 금액입니다.`,
        },
        {
          question: "9급 1호봉 월급은 얼마인가요?",
          answer: `2027년 9급 1호봉 봉급은 ${fmt(g9h1)}원으로 2026년보다 ${fmt(g9h1 - g9h1Base)}원(${raisePct(g9h1Base, g9h1)}%) 올랐습니다. 직급보조비, 정액급식비, 정근수당 가산금, 시간외근무 10시간을 더하면 세전 약 ${fmt(GENERAL_ENTRY.grossMonthly)}원이고, 연금 기여금과 건강보험료, 세금을 빼면 평달에 약 ${fmt(g9h1Net)}원이 들어옵니다.`,
        },
        // 수당규정이 아직 공포되지 않았으면 2026년 단가와 개정안을 말하는 답을 그대로 쓴다
        ALLOWANCE_2027_CONFIRMED
          ? {
              question: "시간외수당 단가는 얼마가 되나요?",
              answer: `2027년 1시간 단가는 9급 ${fmt(overtime27("9급"))}원, 8급 ${fmt(overtime27("8급"))}원, 7급 ${fmt(overtime27("7급"))}원, 6급 ${fmt(overtime27("6급"))}원, 5급 ${fmt(overtime27("5급"))}원입니다. 5~7급은 봉급에 곱하는 비율이 55%에서 60%로 바뀌어 7급 단가가 2026년보다 ${risePctInt(overtime26("7급"), overtime27("7급"))}%쯤 올랐습니다. 8·9급은 원래 60%라 봉급이 오른 만큼 올랐습니다. 단가는 급수마다 10호봉 봉급으로 정하므로 내 호봉과 상관없이 같습니다.`,
            }
          : FAQ_FORECAST[2],
        {
          question: "2026년 인상률은 얼마였나요? (참고 기준)",
          answer:
            "2026년은 전체 3.5% 인상이었고, 7~9급 저연차 구간은 처우개선 가산을 더해 최대 6.6% 인상됐습니다. 9급 1호봉 월 봉급은 2,133,000원, 수당 포함 초임 보수는 연 3,428만원이었습니다.",
        },
        {
          question: "확정 봉급표 원문은 어디서 볼 수 있나요?",
          answer:
            "국가법령정보센터(law.go.kr)의 공무원보수규정 별표 3과 인사혁신처(mpm.go.kr) 봉급표에서 볼 수 있습니다. 9급~1급 전 호봉은 이 페이지 아래 전체표에, 2026년 표는 2026 공무원 봉급표 페이지에 있습니다.",
        },
        {
          question: "봉급표 금액이 실수령액인가요?",
          answer:
            "아닙니다. 봉급표는 수당을 뺀 기본급입니다. 정액급식비·직급보조비·정근수당·명절휴가비를 더하고 공무원연금 기여금·건강보험료·소득세를 빼야 실수령액이 됩니다. 5급 이상은 대부분 성과급적 연봉제 대상이라 실제 보수는 호봉별 봉급이 아니라 연봉으로 정해집니다(공무원보수규정 별표 31).",
        },
      ]
    : null;

const FAQ_ITEMS = FAQ_CONFIRMED ?? FAQ_FORECAST;

/** 선택기에 넘기는 확정 금액 — 확정 전에는 null 이라 선택기가 예상 계산을 그대로 쓴다 */
const SELECTOR_CONFIRMED = CONFIRMED ? PAY_ROWS_2027 : null;

export default function CivilServantPay2027Page() {
  return (
    <main className="min-h-screen bg-canvas pb-20 pt-28">
      <JsonLd
        data={[
          breadcrumbLd([
            { name: "홈", path: "/" },
            { name: "2027 공무원 봉급표", path: "/civil-servant-pay-2027" },
          ]),
          faqLd(FAQ_ITEMS),
          articleLd({
            title: PAGE_TITLE,
            description: PAGE_DESCRIPTION,
            slug: "civil-servant-pay-2027",
            url: "/civil-servant-pay-2027",
            publishedDate: "2026-08-16",
            modifiedDate: MODIFIED_AT,
          }),
          // datasetLd 는 확정표 입력 뒤에만 (예상치는 데이터셋이 아니다)
          ...(CONFIRMED
            ? [
                datasetLd({
                  name: "2027년 공무원 봉급표 데이터 (일반직 9급~1급 전 호봉)",
                  description:
                    "공무원보수규정 별표 3 기준 2027년 일반직 공무원 9급~1급 전 호봉 월 봉급액 데이터셋(공포된 봉급표 원문).",
                  url: "/civil-servant-pay-2027",
                  datePublished: CONFIRMED.checked,
                  dateModified: CONFIRMED.checked,
                  keywords: ["2027 공무원 봉급표", "2027년 공무원 봉급표", "공무원 봉급표 2027", "2027 9급 월급"],
                  citation: { name: SOURCE_LABEL, url: CONFIRMED.sourceUrl },
                  temporalCoverage: "2027",
                  license: CITATION_POLICY_URL,
                }),
              ]
            : []),
          speakableLd({
            url: "/civil-servant-pay-2027",
            cssSelectors: [".faq-answer"],
          }),
        ]}
      />

      <div className="page-width">
        {/* 헤더 */}
        <div className="text-center mb-10">
          <p className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-electric-10 text-electric font-bold text-sm mb-6">
            <Calendar className="w-4 h-4" />
            {CONFIRMED ? `${finalPct}% 인상 · 공포 완료 · 확정표` : `${pct}% 인상 · 예산 통과 · 예상표`}
          </p>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-navy mb-4">
            2027년 공무원 봉급표 <span className="text-electric">{`인상률 ${CONFIRMED ? finalPct : pct}%`}</span>
          </h1>
          <PublishedMeta publishedDate="2026-08-16" updatedDate={MODIFIED} className="mb-2" />
          {/* 첫 답변(광고 위) — 제자리 교체만, 글자 수는 이전 리드 이하 유지 (B20 2026-09-25) */}
          {CONFIRMED ? (
          <p className="text-base sm:text-lg text-muted-blue leading-relaxed max-w-2xl mx-auto">
            {`2027년 공무원 봉급표가 확정됐습니다(보수 인상률 ${finalPct}%). 9급 1호봉 봉급은 월 ${fmt(g9h1)}원, 세후로 약 ${manInt(g9h1Net)}만원 받습니다.`}
          </p>
          ) : (
          <p className="text-base sm:text-lg text-muted-blue leading-relaxed max-w-2xl mx-auto">
            {/* 값·굵은 글씨로 글 조각을 나누지 않는다 — 웹 글꼴이 도착할 때 조각이 줄 사이를 건너뛰면 화면 밀림(CLS)이 몇 배로 계산된다(2026-12-25) */}
            {`2027년 공무원 보수 인상률은 국회 통과 예산 기준 ${pct}%입니다. 봉급표는 공포로 확정됩니다. 2026년 봉급에 적용하면 9급 1호봉 봉급은 약 ${fmt(g9h1)}원, 수당·공제 전 예상치입니다.`}
          </p>
          )}
          {CONFIRMED ? (
          <p className="mt-3 text-xs text-muted-blue leading-6">
            자료 확인일: {CONFIRMED.checked} · 출처: <a href={CONFIRMED.sourceUrl} className="text-electric underline" target="_blank" rel="noopener noreferrer">{SOURCE_LABEL}</a>
          </p>
          ) : (
          <p className="mt-3 text-xs text-muted-blue leading-6">
            자료 확인일: 2026-12-25 · 기준 봉급: <a href="https://www.mpm.go.kr/mpm/info/resultPay/bizSalary/2026/" className="text-electric underline" target="_blank" rel="noopener noreferrer">인사혁신처 2026년 봉급표</a>
            {" · "}인상률 근거: <a href={PAY_DRAFT_NOTICE_URL} className="text-electric underline" target="_blank" rel="noopener noreferrer">인사혁신처 공고</a>
          </p>
          )}
          {CONFIRMED ? (
          <p className="mt-6 inline-flex items-start gap-2 text-xs text-muted-blue px-4 py-2 bg-white rounded-xl border border-canvas-200 max-w-xl text-left">
            <FileText className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>
              아래 표는 <strong>공포된 2027년 봉급표(별표 3)</strong> 금액입니다({CONFIRMED.basis}).
              수당·공제 전 기본급입니다.
            </span>
          </p>
          ) : (
          <p className="mt-6 inline-flex items-start gap-2 text-xs text-amber-800 px-4 py-2 bg-amber-50 rounded-xl border border-amber-200 max-w-xl text-left">
            <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>
              아래 표는 <strong>예산 인상률 {pct}%를 단순 적용한 예상치</strong>이며 확정
              봉급표가 아닙니다. 저연차 추가 인상·수당 변경은 미반영입니다.
              최종 금액은 공포된 공무원보수규정 봉급표로 확인하세요.
            </span>
          </p>
          )}
        </div>

        <HomeTopAd />

        {/* 급수·호봉 선택기 — 9/9 에 첫 광고(HomeTopAd) 위로 들어갔던 위젯을 광고 바로 아래로 내렸다
            (2026-10-05 운영자 승인 #6, A06·ADS-06). 광고 위로 되돌리지 말 것. 섹션 테두리·안쪽 여백·제목 아래에 select 가 있어
            광고 아래 첫 탭 대상은 32px 보다 멀다. */}
        <CivilPayForecastSelector confirmedRows={SELECTOR_CONFIRMED} />

        {/* 확정 일정 타임라인 */}
        <section className="mt-10 mb-12 max-w-3xl mx-auto">
          <h2 className="text-lg font-black text-navy mb-4">
            {CONFIRMED ? "2027 봉급 확정 — 4단계 경과" : "2027 봉급 확정까지 — 4단계 일정"}
          </h2>
          <ol className="space-y-3">
            {[
              {
                step: "1",
                title: "공무원보수위원회 권고 — 완료",
                desc: `2026-07-23 제2차 전체회의에서 ${pctMin}~${pctMax}% 인상 권고 의결. 노동계 최초 요구 7.1% → 중재안 전원 찬성 타결.`,
                done: true,
              },
              {
                step: "2",
                title: `정부 예산안 — ${pct}% 반영 보도 (9/1)`,
                desc: `예산안 보도 기준으로 ${pct}%가 반영됐습니다. 이 단계는 정부안 제시이며, 호봉별 봉급표의 최종 확정 단계가 아닙니다. 수당 포함 초임 보수와 기본 봉급도 서로 구분해야 합니다.`,
                done: true,
              },
              {
                step: "3",
                title: "국회 예산 의결 — 12월 2일 완료",
                desc: `총보수 ${pct}% 인상이 담긴 2027년 예산이 국회를 통과했습니다. 호봉별 금액은 공무원보수규정의 봉급표로 정해집니다.`,
                done: true,
              },
              CONFIRMED
                ? {
                    step: "4",
                    title: "국무회의 의결·봉급표 공포 — 완료",
                    desc: `2027 봉급표가 확정됐습니다(${CONFIRMED.basis}).`,
                    done: true,
                  }
                : {
                    step: "4",
                    title: APPROVED ? "국무회의 의결 완료 — 공포 전" : "국무회의 의결·봉급표 공포 — 연말~1월 초",
                    desc: "개정 공무원보수규정이 공포되면 2027 봉급표가 확정됩니다. 이 페이지의 금액은 2026 확정표에 따른 예상 계산입니다.",
                    done: false,
                  },
            ].map((item) => (
              <li
                key={item.step}
                className="flex gap-4 p-4 bg-white rounded-2xl border border-canvas-200"
              >
                <span
                  className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-black text-sm ${
                    item.done ? "bg-electric text-white" : "bg-canvas-100 text-faint-blue"
                  }`}
                >
                  {item.step}
                </span>
                <div>
                  <p className="text-sm font-black text-navy">{item.title}</p>
                  <p className="text-sm text-muted-blue leading-relaxed mt-1">{item.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* 전망 봉급표 */}
        <section id="civil-forecast-table" aria-labelledby="civil-forecast-table-title" className="scroll-mt-24 mb-12 p-6 sm:p-8 bg-white rounded-3xl border border-canvas-200">
          <h2 id="civil-forecast-table-title" className="text-xl font-black text-navy mb-2 flex items-center gap-2">
            <TrendingUp className="hidden sm:block w-5 h-5 text-electric" />
            {CONFIRMED ? "2027 확정 봉급표 (9급~5급, 1~10호봉)" : `2027 예상 봉급표 (9급~5급, 1~10호봉) — 예산 인상률 ${pct}% 적용`}
          </h2>
          {CONFIRMED ? (
          <p className="text-xs text-faint-blue mb-5">
            공포된 봉급표 금액(공무원보수규정 별표 3) · 수당 미포함
          </p>
          ) : (
          <p className="text-xs text-amber-700 mb-5">
            ⚠ 예상치(2026 확정 봉급 × (1 + {pct}%), 천원 단위 반올림) — 확정 봉급표 아님 ·
            저연차 추가 인상·수당 미반영
          </p>
          )}
          <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={CONFIRMED ? "급수별 확정 기본급 전체표 (가로 스크롤)" : "급수별 예상 기본급 전체표 (가로 스크롤)"}>
            <table className="w-full text-sm min-w-[640px]">
              <caption className="mb-3 text-left text-xs text-muted-blue">{CONFIRMED ? "월 기본급, 단위: 원. 공포된 2027년 봉급표 금액입니다." : "월 기본급, 단위: 원. 2026년 확정 봉급을 바탕으로 계산한 2027년 예상액입니다."}</caption>
              <thead>
                <tr className="border-b-2 border-canvas-200 text-navy">
                  <th scope="col" className="py-3 px-2 text-left font-black">호봉</th>
                  {[9, 8, 7, 6, 5].map((grade) => (
                    <th key={grade} scope="col" className="py-3 px-2 text-right font-black">{`${grade}급 (${CONFIRMED ? "확정" : "예상"})`}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {PAY_ROWS_2027.map(([hobong, ...cells]) => {
                  return (
                    <tr key={hobong} className="border-b border-canvas-100">
                      <th scope="row" className="py-2.5 px-2 text-left font-bold text-navy">{hobong}호봉</th>
                      {cells.map((v, i) => (
                        <td
                          key={i}
                          className="py-2.5 px-2 text-right text-muted-blue whitespace-nowrap"
                        >
                          {fmt(v)}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-faint-blue mt-4">
            ※ 2026년 확정표는{" "}
            <Link
              href="/civil-servant-pay-2026"
              className="text-electric font-bold hover:underline"
            >
              2026 공무원 봉급표
            </Link>
            에서 확인하세요. 세후 월급 금액은{" "}
            <a href="#net-table" className="text-electric font-bold hover:underline">페이지 아래</a>에 있습니다.
          </p>
        </section>

        <CalcResultAd />

        {/* 의견 보내기 — 광고 아래(제출 뒤 접수 화면으로 줄어들어도 광고가 움직이지 않게). 광고 위로 되돌리지 말 것. */}
        <PrivateFeedback target="civil_pay_2027" />

        {/* 권고안 해설 */}
        <section className="mt-10 mb-12 max-w-3xl mx-auto prose prose-slate">
          <h2 className="text-lg font-black text-navy mb-3">
            {pct}% — 어떻게 결정된 숫자인가
          </h2>
          <p className="text-sm leading-7 text-muted-blue">
            공무원보수위원회(노동계·정부·전문가 위원 협의체)는 2026년 7월 23일 2027년
            인상률로 <strong>{pctMin}~{pctMax}%</strong>를 권고했습니다 — 노동계 최초 요구
            7.1%에서 정부 3.3~3.8% 대 노조 4.1~4.3%로 좁혀진 뒤 전문가 중재안을 전원 찬성으로
            수용한 합의 권고였습니다(뉴시스·이투데이, 2026-07). 정부는 9월 1일
            국무회의를 통과한 2027년도 예산안에서 이 권고의 <strong>상한 {pct}%</strong>를
            그대로 채택했고(머니투데이·아시아경제, 2026-09-01), 이 예산은 12월 2일 국회를
            통과했습니다.
          </p>
          {/* 두 문단은 통째로 나눈다 — 문장 중간에서 나누면 글자 조각의 경계가 달라져 545px 에서 한 줄이 늘었다(2026-12-26 실측) */}
          {ALLOWANCE_2027_CONFIRMED ? (
          <p className="text-sm leading-7 text-muted-blue mt-4">
            저연차 처우 개선도 이어집니다. 정부는 7~9급 초임(1호봉)에 공통 인상 외{" "}
            <strong>추가 인상</strong>을 예고했으며, 9급 1호봉 보수(봉급+수당)를 2027년까지{" "}
            <strong>월 300만원 수준</strong>으로 올리는 것이 국정과제입니다. 2026년에도 공통
            3.5%에 3.1%를 얹어 저연차는 6.6% 올랐습니다. 보수위가 함께 권고한 5~7급{" "}
            <strong>초과근무수당 지급률 인상(55% → 60%)</strong>은 개정된 수당규정에 들어갔고,{" "}
            <strong>직급보조비 인상</strong>은 들어가지 않았습니다.
          </p>
          ) : (
          <p className="text-sm leading-7 text-muted-blue mt-4">
            저연차 처우 개선도 이어집니다. 정부는 7~9급 초임(1호봉)에 공통 인상 외{" "}
            <strong>추가 인상</strong>을 예고했으며, 9급 1호봉 보수(봉급+수당)를 2027년까지{" "}
            <strong>월 300만원 수준</strong>으로 올리는 것이 국정과제입니다. 2026년에도 공통
            3.5%에 3.1%를 얹어 저연차는 6.6% 올랐습니다. 보수위가 함께 권고한 ① 5~7급{" "}
            <strong>초과근무수당 지급률 55% → 60%</strong> ② <strong>직급보조비 인상</strong>
            (6급 +3만5천원, 7급 +2만5천원, 8·9급 +2만원)의 최종 반영 여부는 공포된 수당규정으로
            확인하세요.
          </p>
          )}

          <h2 className="text-lg font-black text-navy mt-8 mb-3">
            참고 기준: 2026년은 3.5% (저연차 6.6%)
          </h2>
          <p className="text-sm leading-7 text-muted-blue">
            2026년 보수는 전체 3.5% 인상으로 2017년 이후 최고였고, 7~9급 저연차 구간은
            추가 가산으로 최대 6.6% 인상됐습니다. 9급 1호봉 월 봉급은 2,133,000원, 수당 포함
            초임 보수는 연 3,428만원입니다. 2027년 예산의 {pct}%는 16년 만의 최대
            인상률입니다. {CONFIRMED && RANGE
              ? `2026년 표와 비교한 2027년 급수·호봉별 인상률은 ${RANGE.text}입니다.`
              : "저연차 추가 인상이 반영되면 최종 봉급은 위 단순 예상표와 달라질 수 있습니다."}
          </p>
        </section>

        <InArticleAd />

        {/* CTA 카드 — mt-8: 위 InArticleAd 바깥 여백(24px)과 병합돼 광고 아래 32px(2026-10-05 운영자 승인 #5, 광고 아래만) */}
        <section className="mt-8 mb-12 grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            href="/civil-servant-pay-2026"
            className="block p-6 bg-electric rounded-3xl text-white hover:bg-blue-600 transition-colors"
          >
            <FileText className="w-8 h-8 opacity-70 mb-3" />
            <h3 className="text-lg font-black mb-2">2026 확정 봉급표</h3>
            <p className="text-sm opacity-90">2026년 9급~5급 호봉별 월 봉급</p>
          </Link>
          <Link
            href="/job/civil-servant-9"
            className="block p-6 bg-white border border-canvas-200 rounded-3xl text-navy hover:border-electric transition-colors"
          >
            <FileText className="w-8 h-8 text-electric mb-3" />
            <h3 className="text-lg font-black mb-2">9급 공무원 연봉 정보</h3>
            <p className="text-sm text-muted-blue">직업 정보·연차별 연봉 흐름</p>
          </Link>
          <Link
            href="/social-insurance-rates-2026"
            className="block p-6 bg-white border border-canvas-200 rounded-3xl text-navy hover:border-electric transition-colors"
          >
            <Calculator className="w-8 h-8 text-electric mb-3" />
            <h3 className="text-lg font-black mb-2">4대보험 요율</h3>
            <p className="text-sm text-muted-blue">공제 항목 요율 한눈에 확인</p>
          </Link>
        </section>

        <GuideMidAd />

        {/* FAQ */}
        <section className="mt-10 mb-12 max-w-3xl mx-auto">
          <h2 className="text-xl font-black text-navy mb-6">
            2027 공무원 봉급 자주 묻는 질문
          </h2>
          <div className="space-y-3">
            {FAQ_ITEMS.map((item) => (
              <details
                key={item.question}
                className="group p-5 bg-white rounded-2xl border border-canvas-200"
              >
                <summary className="flex items-center justify-between cursor-pointer break-keep text-sm font-bold text-navy">
                  {item.question}
                  <ArrowRight className="w-4 h-4 text-electric transition-transform group-open:rotate-90" />
                </summary>
                <p className="faq-answer mt-3 text-sm text-muted-blue leading-relaxed">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </section>

        <CoupangBanner
          responsive={{ mobile: "mobile-banner", desktop: "leaderboard" }}
        />

        <RelatedCalculators currentPath="/civil-servant-pay-2027" />

        {/* 직렬별 봉급표 바로가기 — R2 W5 (2026-08-31): 2026판과의 링크 비대칭 해소 */}
        <section className="mt-8 max-w-3xl mx-auto" aria-label="직렬별 봉급표">
          <h2 className="text-sm font-black text-navy mb-3">직렬별 2026 봉급표 바로가기</h2>
          <div className="flex flex-wrap gap-2">
            <Link href="/military-pay-2026" className="rounded-full border border-canvas-200 bg-white px-4 py-2 text-sm font-bold text-navy hover:border-electric hover:text-electric transition">
              군인 월급 2026
            </Link>
            <Link href="/teacher-pay-2026" className="rounded-full border border-canvas-200 bg-white px-4 py-2 text-sm font-bold text-navy hover:border-electric hover:text-electric transition">
              교사 호봉표 2026
            </Link>
            <Link href="/police-pay-2026" className="rounded-full border border-canvas-200 bg-white px-4 py-2 text-sm font-bold text-navy hover:border-electric hover:text-electric transition">
              경찰 봉급표 2026
            </Link>
            <Link href="/firefighter-pay-2026" className="rounded-full border border-canvas-200 bg-white px-4 py-2 text-sm font-bold text-navy hover:border-electric hover:text-electric transition">
              소방관 봉급표 2026
            </Link>
          </div>
        </section>

        <div className="mt-8 max-w-3xl mx-auto">
          <ShareButtons
            title={
              CONFIRMED
                ? `2027 공무원 봉급표 확정 — ${finalPct}% 인상·9급~1급 전 호봉`
                : `2027 공무원 봉급표 예상 — ${pct}% 인상·9급~5급 비교`
            }
            description={
              CONFIRMED
                ? `9급 1호봉 월 ${fmt(g9h1)}원(2026년 대비 +${fmt(g9h1 - g9h1Base)}원). 공포된 2027년 봉급표 금액이며 수당·공제 전입니다.`
                : `2026 확정 봉급에 ${pct}%를 적용한 기본 봉급 예상액입니다. 수당·공제·저연차 추가 인상은 미반영이며, 최종 금액은 공포된 봉급표로 확인하세요.`
            }
          />
        </div>

        {/* 본문 끝 관련콘텐츠형 광고 — 직렬별 링크·공유 직후, 전면 최적화 (운영자 지시 2026-09-02) */}
        <div className="mt-10 max-w-3xl mx-auto">
          <MultiplexAd />
        </div>
        {/* 교사·경찰·소방 2027 봉급표 — 마지막 광고(MultiplexAd) 아래에만. 위쪽 '직렬별 2026 봉급표 바로가기'는 광고 위라 늘리지 않는다 */}
        <section
          className="mt-8 max-w-3xl mx-auto"
          aria-label={CONFIRMED ? "직렬별 2027 봉급표" : "직렬별 2027 봉급표 예상"}
        >
          <h2 className="text-sm font-black text-navy mb-3">
            {CONFIRMED ? "직렬별 2027 봉급표 바로가기" : "직렬별 2027 봉급표 예상 바로가기"}
          </h2>
          <div className="flex flex-wrap gap-2">
            <Link href="/teacher-pay-2027" data-msy-module="pay-2027-next" className="rounded-full border border-canvas-200 bg-white px-4 py-2 text-sm font-bold text-navy hover:border-electric hover:text-electric transition">
              교사 봉급표 2027
            </Link>
            <Link href="/police-pay-2027" data-msy-module="pay-2027-next" className="rounded-full border border-canvas-200 bg-white px-4 py-2 text-sm font-bold text-navy hover:border-electric hover:text-electric transition">
              경찰 봉급표 2027
            </Link>
            <Link href="/firefighter-pay-2027" data-msy-module="pay-2027-next" className="rounded-full border border-canvas-200 bg-white px-4 py-2 text-sm font-bold text-navy hover:border-electric hover:text-electric transition">
              소방공무원 봉급표 2027
            </Link>
          </div>
        </section>

        {/* 2027 일반직 확정 전체표 — PAY_FULL_2027 입력 뒤에만, 마지막 광고 아래 */}
        {CONFIRMED && (
          <section
            id="general-full-table"
            aria-labelledby="general-full-table-title"
            className="scroll-mt-24 mt-10 max-w-3xl mx-auto p-6 sm:p-8 bg-white rounded-3xl border border-canvas-200"
          >
            <h2 id="general-full-table-title" className="text-xl font-black text-navy mb-2">
              2027 일반직 공무원 봉급표 전체 (9급~1급, 전 호봉)
            </h2>
            <p className="text-xs text-faint-blue leading-6 mb-5">
              단위: 원(월 봉급액) · 출처:{" "}
              <a href={CONFIRMED.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-electric font-bold hover:underline">
                {SOURCE_LABEL}
              </a>{" "}
              별표 3 · {CONFIRMED.basis} · 확인일 {CONFIRMED.checked} · &lsquo;–&rsquo;는 해당 급수에 없는 호봉
            </p>
            <div className="space-y-8">
              <PayStepTable
                caption="9급~5급 (1~32호봉)"
                columns={GENERAL_GRADES_FULL.slice(0, 5)}
                rows={FULL_2027_LOWER}
                regionLabel="2027 일반직 봉급표 9급~5급 전체 (가로 스크롤)"
                minWidthClass="min-w-[520px]"
              />
              <PayStepTable
                caption="4급~1급 (1~28호봉)"
                columns={GENERAL_GRADES_FULL.slice(5, 9)}
                rows={FULL_2027_UPPER}
                regionLabel="2027 일반직 봉급표 4급~1급 전체 (가로 스크롤)"
                minWidthClass="min-w-[440px]"
              />
            </div>
            <p className="text-xs text-faint-blue leading-6 mt-4">
              ※ 봉급표 금액은 수당을 뺀 기본급이며 일반군무원도 같은 별표 3을 적용받습니다. 5급 이상은 대부분 성과급적
              연봉제 대상이라 실제 보수는 연봉으로 정해집니다(공무원보수규정 별표 31). 2026년 금액은{" "}
              <Link href="/civil-servant-pay-2026#general-full-table" data-msy-module="pay-2027-next" className="text-electric font-bold hover:underline">
                2026 일반직 공무원 봉급표 전체
              </Link>
              에서 비교할 수 있습니다.
            </p>
          </section>
        )}

        {/* 공안직 전체 호봉표 — 2027년 별표 4 가 공포되어 자료에 들어온 뒤에만 (2026-12-26) */}
        {SECURITY_PAY_YEAR === 2027 && <div className="mt-10 max-w-3xl mx-auto"><SecurityPayFullTable /></div>}

        {/* 세후 표·인상액·시간외 단가·초임 보수 내역 (2026-12-26) — 마지막 광고 아래. 금액은 봉급표에서 셈한다 */}
        <PaySections />

        {/* 정근수당·명절휴가비 예시 — 마지막 광고(MultiplexAd) 아래. 봉급표(확정 전 2026, 확정 뒤 2027)와 수당규정 정본에서
            렌더 때 계산한다. */}
        <section aria-labelledby="civil-extra-pay-title" className="mt-10 max-w-3xl mx-auto p-6 sm:p-8 bg-white rounded-3xl border border-canvas-200">
          <h2 id="civil-extra-pay-title" className="text-xl font-black text-navy mb-2">
            정근수당·명절휴가비 예시 — {CONFIRMED ? "2027년" : "2026년"} 봉급 기준
          </h2>
          <p className="text-sm leading-7 text-muted-blue mb-5">
            정근수당은 1월과 7월 보수지급일에, 명절휴가비는 설날과 추석에 월급과 따로 나옵니다.
            2027년 설날은 2월 7일입니다. 아래는 {CONFIRMED ? "공포된 2027년" : "2026년"} 봉급표로 계산한 세전 1회분입니다.
          </p>
          <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="급수별 정근수당과 명절휴가비 예시표 (가로 스크롤)">
            <table className="w-full text-sm tabular-nums min-w-[560px]">
              <caption className="mb-3 text-left text-xs text-muted-blue">
                단위: 원. 근무연수는 호봉과 별개라 계산을 위해 가정한 값입니다.
              </caption>
              <thead>
                <tr className="border-b-2 border-canvas-200 text-navy">
                  <th scope="col" className="py-3 px-2 text-left font-black">급수·호봉</th>
                  <th scope="col" className="py-3 px-2 text-right font-black">월 봉급</th>
                  <th scope="col" className="py-3 px-2 text-right font-black">가정한 근무연수</th>
                  <th scope="col" className="py-3 px-2 text-right font-black">정근수당 (비율)</th>
                  <th scope="col" className="py-3 px-2 text-right font-black">명절휴가비 (60%)</th>
                </tr>
              </thead>
              <tbody>
                {EXTRA_PAY_ROWS.map((row) => (
                  <tr key={row.label} className="border-b border-canvas-100">
                    <th scope="row" className="py-2.5 px-2 text-left font-bold text-navy whitespace-nowrap">{row.label}</th>
                    <td className="py-2.5 px-2 text-right text-muted-blue whitespace-nowrap">{fmt(row.pay)}</td>
                    <td className="py-2.5 px-2 text-right text-muted-blue whitespace-nowrap">{row.years}년</td>
                    <td className="py-2.5 px-2 text-right text-muted-blue whitespace-nowrap">{fmt(row.jeonggeun)} ({row.pct}%)</td>
                    <td className="py-2.5 px-2 text-right font-bold text-navy whitespace-nowrap">{fmt(row.holiday)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-xs leading-6 text-faint-blue">
            정근수당은 근무연수에 따라 월 봉급의 10~50%이고, 정근수당 가산금은 넣지 않았습니다.{" "}
            {CONFIRMED
              ? ""
              : "2027년 1월 정근수당과 설 명절휴가비는 2027년 봉급으로 계산하므로 실제 금액은 이 표와 다릅니다. "}
            출처: 공무원수당 등에 관한 규정 별표 2·제18조의3, {CONFIRMED ? `${SOURCE_LABEL} 별표 3` : "인사혁신처 2026년 봉급표"}.
          </p>
          {/* 두 규정은 다른 날 공포될 수 있어 셋으로 나눈다 — 예고 중, 봉급표만 공포, 수당규정까지 공포 */}
          <p className="mt-4 text-sm leading-7 text-muted-blue">
            {ALLOWANCE_2027_CONFIRMED ? (
              "개정된 수당규정에서 업무대행수당은 월 20만원에서 30만원으로 올랐습니다."
            ) : (
              <>
                인사혁신처가 2026년 12월 22일 예고한{" "}
                {!CONFIRMED && (
                  <>
                    <a href={PAY_DRAFT_NOTICE_URL} className="font-bold text-electric hover:underline" target="_blank" rel="noopener noreferrer">
                      공무원보수규정 개정안
                    </a>
                    은 총보수 {pct}% 인상을,{" "}
                  </>
                )}
                <a href={ALLOWANCE_DRAFT_NOTICE_URL} className="font-bold text-electric hover:underline" target="_blank" rel="noopener noreferrer">
                  수당규정 개정안
                </a>
                은 업무대행수당 월 20만원→30만원 인상을 담았습니다. 최종 내용은 공포된 규정으로 확인하세요.
              </>
            )}
          </p>
        </section>

        {/* 세후 월급 계산기 역링크 — 광고 아래 마지막 줄 (2026-09-27) */}
        <p data-msy-module="pay-net-calc" className="mt-8 max-w-3xl mx-auto text-sm text-muted-blue dark:text-canvas-300">
          {CIVIL_PAY_YEAR}년 확정 봉급 기준 세후 월급은{" "}
          <Link href="/calc/civil-servant-net-pay#general" className="font-bold text-electric hover:underline">
            공무원 월급 실수령액 계산기
          </Link>
          에서 호봉별로 바로 계산할 수 있습니다.
        </p>

        {/* 급수별 월급 쪽으로 가는 표 (2026-12-26) — 모든 광고 아래 맨 끝 */}
        <RankPayLinks family="general" className="mx-auto mt-12 max-w-3xl" />
      </div>
      <TopicNextSteps path="/civil-servant-pay-2027" />
    </main>
  );
}
