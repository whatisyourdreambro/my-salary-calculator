// src/app/police-pay-2027/page.tsx
// 2027 경찰 봉급표 — 확정 전에는 '2026년 봉급 × 1.039' 예상 금액(대표 7개 지점), 공포 뒤에는 확정표.
//
// 전환: src/lib/payTablesFull2027.ts 의 PAY_FULL_2027 에 원문 숫자를 넣으면 이 쪽의 title·description·배지·첫 문장·출처·
//   비교표·일정·FAQ·공유 문구가 확정 문구로 바뀌고 Dataset JSON-LD 와 전 호봉 전체표(#police-full-table, 마지막 광고 아래)가
//   나온다. 이 파일은 고치지 않는다. 광고 순서는 같고 마지막 광고 위의 글은 확정 쪽이 더 짧다(pay2027ConfirmedSlot.test.ts).
//   맨 아래의 계급별 세후·시간외 단가·1월 입금액 글(PaySections.tsx)도 같은 값에서 셈해 함께 바뀐다.
//   국무회의 의결일부터 공포일까지는 PAY_APPROVAL_2027(보도자료 숫자)이 일정과 첫 질문을 바꾼다.
// 광고: /police-pay-2026 와 같은 배치 — HomeTop → CalcResult → InArticle → GuideMid → 쿠팡 → 사이드바(Sidebar·쿠팡).
// 전 계급·전 호봉 '예상표'는 싣지 않는다(총보수 인상률과 호봉별 인상률이 다를 수 있어 확정표처럼 읽힌다).
// 소방 2027 쪽과 같은 별표 10 을 쓰지만 수당·근무 문단은 따로 쓴다(비슷한 문서가 되지 않게).
// 문구 원칙: 새해 전후와 공포 전후 어느 날에도 맞게 쓴다. 상대 시점(올해·내년·아직)과 '심의 중'은 쓰지 않는다.
// 사실관계 출처(2026-12-25 확인):
//   - 2026 봉급·2025년 대비 인상률: 인사혁신처 2025·2026 봉급표 원문(전 호봉 대조, payForecast2027.test.ts)
//   - 2027년 예산 국회 통과(12월 2일): https://mt.co.kr/politics/2026/12/03/2026120223414199851 (기사에 보수 인상률은 없다. 3.9%는 아래 공고)
//   - 연봉제 적용 대상(경정·소방령 이상): 공무원보수규정 제33조·별표 31 (2026-12-25 원문 PDF 대조)
//   - 공무원보수규정 개정안(총보수 1000분의 39 인상): 인사혁신처 공고 제2026-670호
//   - 수당규정 개정안: 인사혁신처 공고 제2026-671호와 첨부 개정안 — 별표 9 비고 가산금 20,000 → 30,000원, 갑종 바목(수상안전요원)
//     신설, 별표 11 제3호 바목 9) 책임수사관 가산금 월 50,000원, 5~7급 상당 시간외근무수당 감액조정률 55%% → 60%%
//   - 2026 수당 금액: civilServantAllowances2026.ts(공무원수당 등에 관한 규정)

import type { Metadata } from "next";
import Link from "@/components/AppLink";
import { Calendar, Calculator, FileText, ArrowRight, Shield, AlertTriangle } from "lucide-react";
import { buildPageMetadata } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import PublishedMeta from "@/components/PublishedMeta";
import { breadcrumbLd, faqLd, articleLd, datasetLd, speakableLd } from "@/lib/structuredData";
import { CITATION_POLICY_URL } from "@/lib/citationPolicy";
import RelatedCalculators from "@/components/RelatedCalculators";
import { InArticleAd, HomeTopAd, CalcResultAd, GuideMidAd, SidebarAd } from "@/components/AdPlacement";
import CoupangBanner from "@/components/CoupangBanner";
import ShareButtons from "@/components/ShareButtons";
import PayForecastTable from "@/components/PayForecastTable";
import PaySiblingLinks from "@/components/PaySiblingLinks";
import PayStepTable from "@/components/PayStepTable";
import { HAZARD_ALLOWANCE_2026, RAISE_2027_BUDGET, RAISE_2027_RECOMMENDED } from "@/lib/civilServantPay";
import {
  CIVIL_DISPATCH_DAILY_CAP_2026,
  CIVIL_HAZARD_ALLOWANCE_2026,
  CIVIL_SPECIAL_DUTY_CROWD_DISASTER_2026,
} from "@/lib/civilServantAllowances2026";
import {
  ALLOWANCE_DRAFT_NOTICE_URL,
  MPM_PAY_2026_URL,
  PAY_DRAFT_NOTICE_URL,
  policeFireForecastRows,
} from "@/lib/payForecast2027";
import { POLICE_FIRE_RANKS_FULL, pickPayColumns } from "@/lib/payTablesFull2026";
import {
  PAY_2027_PAGES_MODIFIED,
  PAY_APPROVAL_2027,
  PAY_FULL_2027,
  pay2027SourceLabel,
  policeFireRaiseRange,
  raisePct,
  ratePct,
} from "@/lib/payTablesFull2027";
import { ALLOWANCE_2027_CONFIRMED, RULES_DRAFT_2027, man, payCase, unitPrices, won } from "@/lib/publicPay2027";
import { PAY_2027_PAGES_PUBLISHED } from "@/config/siteDates";
import PaySections from "./PaySections";
import RankPayLinks from "@/components/RankPayLinks";

const fmt = won;
const pct = ratePct(RAISE_2027_BUDGET);
const pctMin = ratePct(RAISE_2027_RECOMMENDED.min);
const pctMax = ratePct(RAISE_2027_RECOMMENDED.max);
/** 예상 계산의 곱하는 수 — 1.039 */
const FACTOR = (1 + RAISE_2027_BUDGET).toFixed(3);

// 확정표가 들어오기 전까지 null
const CONFIRMED = PAY_FULL_2027;
const finalPct = CONFIRMED ? ratePct(CONFIRMED.commonRate) : "";
const SOURCE_LABEL = CONFIRMED ? pay2027SourceLabel(CONFIRMED.sourceUrl) : "";
const RANGE = CONFIRMED ? policeFireRaiseRange(CONFIRMED) : null;
// 국무회의 의결일부터 공포일까지 — 인사혁신처 보도자료의 숫자가 들어온 며칠
const APPROVED = CONFIRMED ? null : PAY_APPROVAL_2027;
// 확정 뒤 맨 끝 전체표 — 하위 5계급·상위 5계급 두 표
const POLICE_LABELS = POLICE_FIRE_RANKS_FULL.map((r) => r.police);
const FULL_2027_LOWER = CONFIRMED ? pickPayColumns(CONFIRMED.policeFire, 0, 5) : [];
const FULL_2027_UPPER = CONFIRMED ? pickPayColumns(CONFIRMED.policeFire, 5, 10) : [];

const ROWS = policeFireForecastRows("police", CONFIRMED);
// 신임(1호봉) — 메타·첫 문장·FAQ 공용
const ENTRY = ROWS[0];
/** 파출소에서 일하는 순경 1호봉(위험근무수당 포함)의 평달 세후 — 시간외근무가 없을 때와 40시간일 때 */
const ENTRY_NET = payCase({ name: "순경", hobong: 1, years: 0, field: true }).net;
const ENTRY_NET_40H = payCase({ name: "순경", hobong: 1, years: 0, field: true, hours: 40 }).net;
/** 초과근무수당 단가 — 2026년, 그리고 2027년(수당규정이 공포되기 전에는 개정안대로) */
const price26 = (rank: string) => unitPrices(rank, 2026);
const price27 = (rank: string) => unitPrices(rank, 2027, RULES_DRAFT_2027);
// 대표 행 마지막(경정 25호봉) — 확정 본문
const LAST = ROWS[ROWS.length - 1];
/** 위험근무수당 가산금 — 2026년 2만원, 개정안(공고 제2026-671호) 별표 9 비고 3만원 */
const HAZARD_SURCHARGE_DRAFT = 30000;
const HAZARD_DRAFT = CIVIL_HAZARD_ALLOWANCE_2026.gap + HAZARD_SURCHARGE_DRAFT;
const manInt = (n: number) => `${n / 10000}만원`;

const PUBLISHED = PAY_2027_PAGES_PUBLISHED;
const MODIFIED = PAY_2027_PAGES_MODIFIED;
const PAGE_TITLE = `2027 경찰 봉급표 ${CONFIRMED ? "확정" : "예상"} — 계급·호봉별 월급과 세후`;
const PAGE_DESCRIPTION = CONFIRMED
  ? `2027년 경찰 봉급표가 확정됐습니다. 순경 1호봉 월 ${fmt(ENTRY.pay2027)}원, 파출소 근무면 세후 약 ${man(ENTRY_NET)}만원. 순경~치안정감 전 호봉과 계급별 세후, 시간외 단가까지 담았습니다.`
  : `2027년 경찰 봉급표는 보수규정이 공포되면 확정됩니다. 인상률 ${pct}%를 넣은 순경~경감 호봉별 세후, 위험근무수당과 시간외 40시간을 더한 월급, 시간외 단가 개정안과 1월 입금액 보기를 담았습니다.`;

export const metadata: Metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: "/police-pay-2027",
  ogType: "article",
  publishedTime: PUBLISHED,
  modifiedTime: MODIFIED,
  // ⚠ 연도 없는 '경찰 봉급표' 단독 키워드 금지 — 2026 확정표 쪽과 겹치지 않게
  keywords: [
    "2027 경찰 봉급표",
    "2027년 경찰 봉급표",
    "경찰 봉급표 2027",
    "2027 경찰공무원 봉급표",
    "2027 순경 월급",
    "2027 경찰 인상률",
  ],
});

// Dataset(확정 뒤) 키워드
const KEYWORDS_DATASET = ["2027 경찰 봉급표", "2027 경찰공무원 봉급표", "경찰 봉급표 2027", "2027 순경 월급"];

const FAQ_FORECAST = [
  {
    question: "2027년 경찰 봉급은 몇 % 오르고, 확정됐나요?",
    answer: `${
      APPROVED
        ? `경찰 봉급표가 담긴 공무원보수규정 개정안이 ${APPROVED.date} 국무회의에서 의결됐고, 공통 인상률은 ${ratePct(APPROVED.commonRate)}%입니다.`
        : `공무원 총보수를 ${pct}% 올리는 2027년 예산이 2026년 12월 2일 국회를 통과했습니다.`
    } 경찰의 계급·호봉별 금액은 공무원보수규정 별표 10(경찰·소방 봉급표)이 ${APPROVED ? "" : "국무회의 의결을 거쳐 "}공포되면 확정됩니다. 이 페이지는 2026년 봉급에 ${FACTOR}를 곱한 예상치를 보여 줍니다. 총보수 인상률과 각 호봉의 인상률은 다를 수 있습니다.`,
  },
  {
    question: "2027년 순경 1호봉 월급은 얼마로 예상되나요?",
    answer: `봉급은 2026년 ${fmt(ENTRY.base2026)}원에서 약 ${fmt(ENTRY.pay2027)}원이 됩니다. 파출소나 외근 부서라면 직급보조비, 급식비, 위험근무수당을 더하고 기여금과 보험료, 세금을 뺀 평달 세후가 약 ${man(ENTRY_NET)}만원이고, 시간외근무를 40시간 하면 약 ${man(ENTRY_NET_40H)}만원입니다. 2026년에는 순경 1호봉이 공통 인상률 3.5%보다 많은 6.6% 올랐으므로 확정 금액은 이보다 클 수 있습니다.`,
  },
  {
    question: `위험근무수당·112 출동수당도 ${pct}% 오르나요?`,
    answer: `아닙니다. 위험근무수당(2026년 월 ${fmt(HAZARD_ALLOWANCE_2026)}원)과 112 신고 출동수당(2026년 1일 상한 ${manInt(CIVIL_DISPATCH_DAILY_CAP_2026)})은 공무원수당규정에서 금액을 따로 정합니다. 인사혁신처가 2026년 12월 22일 예고한 수당규정 개정안은 위험근무수당 가산금을 월 2만원에서 3만원으로 올리는 내용을 담았습니다. 그대로 공포되면 가산금을 받는 갑종 대상자는 월 ${manInt(HAZARD_ALLOWANCE_2026)}에서 ${manInt(HAZARD_DRAFT)}이 됩니다. 최종 금액은 공포된 규정으로 확인하세요.`,
  },
  {
    question: "초과근무는 2027년에 얼마를 받나요?",
    answer: `2026년 시간외근무 1시간 단가는 순경 ${fmt(price26("순경").hour)}원, 경장 ${fmt(price26("경장").hour)}원, 경사 ${fmt(price26("경사").hour)}원, 경위 ${fmt(price26("경위").hour)}원, 경감 ${fmt(price26("경감").hour)}원입니다. 교대근무자가 밤 10시부터 아침 6시까지 일하면 야간근무수당이 따로 붙고(순경 1시간 ${fmt(price26("순경").night)}원), 휴일에 아침 9시부터 저녁 6시까지 일하면 휴일근무수당이 하루 ${fmt(price26("순경").holiday)}원입니다(순경 기준). 2026년 12월 22일 예고된 개정안대로면 2027년 시간외 단가는 순경 약 ${fmt(price27("순경").hour)}원, 경사 약 ${fmt(price27("경사").hour)}원입니다.`,
  },
  {
    question: "2027 경찰 봉급표는 언제 확정되고, 소방과 같나요?",
    answer:
      "경찰·소방 봉급은 공무원보수규정 별표 10 한 표에 함께 실려 순경=소방사, 경장=소방교처럼 계급별 금액이 같습니다. 2026년 표가 담긴 개정 규정은 2025년 12월 30일 국무회의에서 의결돼 2026년 1월 2일 공포됐습니다. 확정된 표는 국가법령정보센터(law.go.kr)의 공무원보수규정 별표와 인사혁신처(mpm.go.kr) 봉급표에서 볼 수 있습니다.",
  },
];

// 확정 FAQ — 수치는 모두 PAY_FULL_2027(원문)과 2026 원문에서 계산한다
const FAQ_CONFIRMED =
  CONFIRMED && RANGE
    ? [
        {
          question: "2027년 경찰 봉급은 몇 % 올랐고, 확정됐나요?",
          answer: `확정됐습니다. 공무원보수규정 별표 10(경찰·소방 봉급표)이 2027년 금액으로 공포됐고(${CONFIRMED.basis}), 공무원 총보수 인상률은 ${finalPct}%입니다. 2026년 표와 비교한 계급·호봉별 인상률은 ${RANGE.text}입니다. 본인 금액은 이 페이지 아래 전체표에서 확인하세요.`,
        },
        {
          question: "2027년 순경 1호봉 월급은 얼마인가요?",
          answer: `2027년 순경 1호봉 봉급은 월 ${fmt(ENTRY.pay2027)}원으로 2026년보다 ${fmt(ENTRY.monthlyIncrease)}원(${raisePct(ENTRY.base2026, ENTRY.pay2027)}%) 올랐습니다. 파출소나 외근 부서라면 위험근무수당을 더한 평달 세후가 약 ${man(ENTRY_NET)}만원, 시간외근무를 40시간 하면 약 ${man(ENTRY_NET_40H)}만원입니다.`,
        },
        {
          question: "위험근무수당·112 출동수당도 함께 오르나요?",
          answer: ALLOWANCE_2027_CONFIRMED
            ? `봉급처럼 자동으로 오르지는 않고, 공무원수당규정에서 금액을 따로 정합니다. 2027년에는 위험근무수당 가산금이 월 2만원에서 ${manInt(HAZARD_SURCHARGE_DRAFT)}으로 올라 가산금을 받는 갑종 대상자는 월 ${manInt(HAZARD_DRAFT)}입니다. 112 신고 출동수당의 1일 상한은 ${manInt(CIVIL_DISPATCH_DAILY_CAP_2026)}으로 2026년과 같습니다.`
            : `봉급처럼 자동으로 오르지는 않습니다. 위험근무수당(2026년 월 ${fmt(HAZARD_ALLOWANCE_2026)}원)과 112 신고 출동수당(2026년 1일 상한 ${manInt(CIVIL_DISPATCH_DAILY_CAP_2026)})은 공무원수당규정에서 금액을 따로 정합니다. 인사혁신처가 2026년 12월 22일 예고한 수당규정 개정안은 위험근무수당 가산금을 월 2만원에서 3만원으로 올리는 내용을 담았습니다. 최종 금액은 공포된 규정으로 확인하세요.`,
        },
        // 수당규정이 아직 공포되지 않았으면 2026년 단가와 개정안을 말하는 답을 그대로 쓴다
        ALLOWANCE_2027_CONFIRMED
          ? {
              question: "초과근무는 2027년에 얼마를 받나요?",
              answer: `2027년 시간외근무 1시간 단가는 순경 ${fmt(price27("순경").hour)}원, 경장 ${fmt(price27("경장").hour)}원, 경사 ${fmt(price27("경사").hour)}원, 경위 ${fmt(price27("경위").hour)}원, 경감 ${fmt(price27("경감").hour)}원입니다. 교대근무자가 밤 10시부터 아침 6시까지 일하면 야간근무수당이 따로 붙고(순경 1시간 ${fmt(price27("순경").night)}원), 휴일에 아침 9시부터 저녁 6시까지 일하면 휴일근무수당이 하루 ${fmt(price27("순경").holiday)}원입니다(순경 기준).`,
            }
          : FAQ_FORECAST[3],
      ]
    : null;

const FAQ_ITEMS = FAQ_CONFIRMED ?? FAQ_FORECAST;

const SCHEDULE = [
  {
    step: "1",
    title: "공무원보수위원회 권고 — 완료",
    desc: `2026년 7월 23일 2027년 보수 인상률 ${pctMin}~${pctMax}% 권고. 정부·노동계 위원이 합의한 권고입니다.`,
    done: true,
  },
  {
    step: "2",
    title: `정부 예산안 ${pct}% — 9월 1일 국무회의`,
    desc: `2027년도 예산안에 공무원 보수 ${pct}% 인상 반영(보도, 2011년 5.1% 이후 최대). 경찰 계급·호봉별 금액은 이 단계에서 정해지지 않습니다.`,
    done: true,
  },
  {
    step: "3",
    title: "국회 예산 의결 — 12월 2일 완료",
    desc: `총보수 ${pct}% 인상이 담긴 2027년 예산이 국회를 통과했습니다. 경찰 봉급은 공무원보수규정 별표 10으로 정해집니다.`,
    done: true,
  },
  CONFIRMED
    ? {
        step: "4",
        title: "국무회의 의결·별표 10 공포 — 완료",
        desc: `계급·호봉별 금액이 확정됐습니다(${CONFIRMED.basis}). 전 호봉은 아래 전체표에 있습니다.`,
        done: true,
      }
    : {
        step: "4",
        title: APPROVED ? "국무회의 의결 완료 — 공포 전" : "국무회의 의결·별표 10 공포 — 연말~1월 초",
        desc: "개정 공무원보수규정이 공포되면 순경~치안정감의 호봉별 금액이 확정됩니다. 2026년 표는 2025년 12월 30일 의결돼 2026년 1월 2일 공포됐습니다.",
        done: false,
      },
];

// 2026년 경찰 봉급표 계급별 인상률 (2025 → 2026, 인사혁신처 봉급표 원문 비교 — 테스트가 재계산)
const RAISE_2026_BY_RANK = [
  { rank: "순경 1~7호봉", rate: "3.7~6.6%" },
  { rank: "경장 1~5호봉", rate: "4.0~6.6%" },
  { rank: "경사 1~4호봉", rate: "4.0~6.6%" },
  { rank: "경위 1~2호봉", rate: "5.3~6.6%" },
  { rank: "그 밖의 호봉·경감 이상", rate: "3.5%" },
];

export default function PolicePay2027Page() {
  return (
    <main className="min-h-screen bg-canvas pb-20 pt-28">
      <JsonLd
        data={[
          breadcrumbLd([
            { name: "홈", path: "/" },
            { name: "2027 경찰 봉급표", path: "/police-pay-2027" },
          ]),
          faqLd(FAQ_ITEMS),
          articleLd({
            title: PAGE_TITLE,
            description: PAGE_DESCRIPTION,
            slug: "police-pay-2027",
            url: "/police-pay-2027",
            publishedDate: PUBLISHED,
            modifiedDate: MODIFIED,
          }),
          // datasetLd 는 확정표 입력 뒤에만 (예상치는 데이터셋이 아니다)
          ...(CONFIRMED
            ? [
                datasetLd({
                  name: "2027년 경찰공무원 봉급표 데이터 (순경~치안정감 전 호봉)",
                  description:
                    "공무원보수규정 별표 10 기준 2027년 경찰공무원 계급별(순경~치안정감)·호봉별 전체 월 봉급액 데이터셋(공포된 봉급표 원문).",
                  url: "/police-pay-2027",
                  datePublished: CONFIRMED.checked,
                  dateModified: CONFIRMED.checked,
                  keywords: KEYWORDS_DATASET,
                  citation: { name: SOURCE_LABEL, url: CONFIRMED.sourceUrl },
                  temporalCoverage: "2027",
                  license: CITATION_POLICY_URL,
                }),
              ]
            : []),
          speakableLd({ url: "/police-pay-2027", cssSelectors: [".faq-answer"] }),
        ]}
      />

      <div className="page-width">
        <div className="text-center mb-10">
          <p className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-electric-10 text-electric font-bold text-sm mb-6">
            <Calendar className="w-4 h-4" />
            {CONFIRMED ? `${finalPct}% 인상 · 공포 완료 · 확정표` : `${pct}% 인상 · ${APPROVED ? "의결" : "예산 통과"} · 예상표`}
          </p>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-navy mb-4">
            2027 경찰 봉급표 <span className="text-electric">{CONFIRMED ? "확정" : "예상 월급"}</span>
          </h1>
          <PublishedMeta publishedDate={PUBLISHED} updatedDate={MODIFIED} className="mb-2" />
          {CONFIRMED ? (
            <p className="text-base sm:text-lg text-muted-blue leading-relaxed max-w-2xl mx-auto">
              {/* 머리글은 굵은 글씨·값 조각 없이 한 덩어리 — 웹 글꼴이 도착할 때의 화면 밀림(CLS)을 줄인다(2026-12-25) */}
              {`2027년 경찰 봉급표가 확정됐습니다(보수 인상률 ${finalPct}%). 순경 1호봉은 월 ${fmt(ENTRY.pay2027)}원, 2026년보다 ${fmt(ENTRY.monthlyIncrease)}원 올랐습니다. 수당·공제 전입니다.`}
            </p>
          ) : (
            <p className="text-base sm:text-lg text-muted-blue leading-relaxed max-w-2xl mx-auto">
              {/* 머리글은 굵은 글씨·값 조각 없이 한 덩어리 — 웹 글꼴이 도착할 때의 화면 밀림(CLS)을 줄인다(2026-12-25) */}
              {`2027년 순경 1호봉 봉급은 약 ${fmt(ENTRY.pay2027)}원으로 예상됩니다. 2026년 봉급에 ${APPROVED?.entryRateCoversPoliceFire ? `의결된 1호봉 인상률 ${ratePct(APPROVED.entryRate)}%` : `국회 통과 예산의 보수 인상률 ${pct}%`}를 적용한 수당·공제 전 금액입니다. 계급별 봉급표는 공포로 확정됩니다.`}
            </p>
          )}
          {CONFIRMED ? (
            <p className="mt-6 inline-flex items-start gap-2 text-xs text-muted-blue px-4 py-2 bg-white rounded-xl border border-canvas-200 max-w-xl text-left">
              <FileText className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>
                공포된 <strong>2027년 경찰·소방 봉급표(별표 10)</strong> 금액입니다({CONFIRMED.basis}). 출처:{" "}
                <a href={CONFIRMED.sourceUrl} className="underline" target="_blank" rel="noopener noreferrer">
                  {SOURCE_LABEL}
                </a>
                {" · "}확인일 {CONFIRMED.checked}
              </span>
            </p>
          ) : (
            <p className="mt-6 inline-flex items-start gap-2 text-xs text-amber-800 px-4 py-2 bg-amber-50 rounded-xl border border-amber-200 max-w-xl text-left">
              <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>
                <strong>2026년 봉급 × {FACTOR} 예상치</strong>(천원 단위 반올림)이며 확정 봉급표가 아닙니다. 저연차
                추가 인상·수당은 미반영입니다. 기준:{" "}
                <a href={MPM_PAY_2026_URL} className="underline" target="_blank" rel="noopener noreferrer">
                  인사혁신처 2026년 봉급표
                </a>
                {" · "}인상률:{" "}
                <a href={PAY_DRAFT_NOTICE_URL} className="underline" target="_blank" rel="noopener noreferrer">
                  인사혁신처 공고
                </a>
                {" · "}확인일 2026-12-25
              </span>
            </p>
          )}
        </div>

        <HomeTopAd />

        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-10 xl:gap-14">
          <div className="min-w-0 max-w-3xl mx-auto lg:mx-0 w-full">
            {/* 대표 지점 비교표 — 확정 뒤 전체표는 페이지 맨 끝 */}
            <section className="mt-10 mb-12 p-6 sm:p-8 bg-white rounded-3xl border border-canvas-200">
              <h2 className="text-xl font-black text-navy mb-2 flex items-center gap-2">
                <Shield className="hidden sm:block w-5 h-5 text-electric" />
                2026 → 2027 경찰 월 봉급 비교 (계급별 예시, {CONFIRMED ? "확정" : "예상"})
              </h2>
              {CONFIRMED ? (
                <p className="text-xs text-faint-blue mb-5">
                  2027 확정 = 공포된 봉급표 금액 · 월 차이 = 2027 − 2026 · 수당 미포함
                </p>
              ) : (
                <p className="text-xs text-amber-700 mb-5">
                  ⚠ 2027 예상 = 2026 확정 봉급 × {FACTOR}, 천원 단위 반올림 — 확정 봉급표 아님 · 저연차 추가
                  인상·수당 미반영
                </p>
              )}
              <PayForecastTable
                caption="경찰공무원 월 봉급(기본급), 단위: 원. 신임부터 승진 경로를 가정한 예시 지점이며 실제 승진 시점·호봉은 개인마다 다릅니다. 경정 이상은 성과급적 연봉제 대상이라 실제 보수는 호봉별 봉급이 아니라 연봉으로 정해집니다."
                rows={ROWS}
                firstColumn="계급·호봉"
                regionLabel={CONFIRMED ? "2027 경찰 봉급 비교표 (가로 스크롤)" : "2027 경찰 봉급 예상표 (가로 스크롤)"}
                confirmed={CONFIRMED !== null}
              />
              <p className="text-xs text-faint-blue leading-6 mt-4">
                {CONFIRMED ? "※ 2027년 순경~치안정감 전 호봉은" : "※ 순경~치안정감 전 호봉 확정 금액은"}{" "}
                <Link
                  href={CONFIRMED ? "/police-pay-2027#police-full-table" : "/police-pay-2026#police-full-table"}
                  data-msy-module="pay-2027-next"
                  className="text-electric font-bold hover:underline"
                >
                  {CONFIRMED ? "이 페이지 아래 전체표" : "2026 경찰 봉급표 전체"}
                </Link>
                에 있습니다. 같은 표를 쓰는 소방은{" "}
                <Link href="/firefighter-pay-2027" data-msy-module="pay-2027-next" className="text-electric font-bold hover:underline">
                  {CONFIRMED ? "2027 소방공무원 봉급표" : "2027 소방공무원 봉급표 예상"}
                </Link>
                , 일반직은{" "}
                <Link href="/civil-servant-pay-2027" data-msy-module="pay-2027-next" className="text-electric font-bold hover:underline">
                  {CONFIRMED ? "2027 공무원 봉급표" : "2027 공무원 봉급표 예상"}
                </Link>
                에서 볼 수 있습니다.
              </p>
            </section>

            <CalcResultAd />

            {/* 확정 일정 · 2026 계급별 인상률 · 수당 */}
            <section className="mt-10 mb-12">
              <h2 className="text-lg font-black text-navy mb-4">
                {CONFIRMED ? "2027 경찰 봉급 확정 — 4단계 경과" : "2027 경찰 봉급 확정까지 — 4단계 일정"}
              </h2>
              <ol className="space-y-3">
                {SCHEDULE.map((item) => (
                  <li key={item.step} className="flex gap-4 p-4 bg-white rounded-2xl border border-canvas-200">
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

              <h2 className="text-lg font-black text-navy mt-10 mb-3">
                참고: 2026년에는 하위 계급 낮은 호봉이 더 올랐다
              </h2>
              <p className="text-sm leading-7 text-muted-blue">
                2026년 공통 인상률은 3.5%였지만 경찰 봉급표에서는 순경·경장·경사·경위의 낮은 호봉이 더 많이
                올랐습니다(각 계급 1호봉 6.6%). 인사혁신처 2025년·2026년 봉급표를 계급·호봉별로 비교한 결과입니다.
              </p>
              <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2">
                {RAISE_2026_BY_RANK.map((item) => (
                  <li
                    key={item.rank}
                    className="flex items-center justify-between gap-3 p-3 bg-white rounded-xl border border-canvas-200"
                  >
                    <span className="text-sm font-bold text-navy">{item.rank}</span>
                    <span className="text-sm font-black text-electric tabular-nums">+{item.rate}</span>
                  </li>
                ))}
              </ul>
              {CONFIRMED && RANGE ? (
                <p className="text-sm leading-7 text-muted-blue mt-4">
                  2027년 확정표를 같은 방법으로 2026년 표와 비교하면 계급·호봉별 인상률은 {RANGE.text}입니다.{" "}
                  {ENTRY.label}은 {raisePct(ENTRY.base2026, ENTRY.pay2027)}%, {LAST.label}은{" "}
                  {raisePct(LAST.base2026, LAST.pay2027)}% 올랐습니다. 본인 계급·호봉 금액은 아래 전체표에서 확인하세요.
                </p>
              ) : (
                <p className="text-sm leading-7 text-muted-blue mt-4">
                  위 예상표는 모든 계급·호봉에 {FACTOR}를 똑같이 곱한 값입니다. 저연차 추가 인상이 더해지면
                  순경·경장 낮은 호봉의 확정액은 예상보다 클 수 있습니다. 2026년에는 경감 이상 전 호봉이 공통 인상률 3.5%
                  그대로 올랐습니다. 최종 금액은 공포된 봉급표로 확인하세요.
                </p>
              )}

              <h2 className="text-lg font-black text-navy mt-10 mb-3">경찰 수당은 봉급과 따로 정해진다</h2>
              <ul className="text-sm leading-7 text-muted-blue list-disc pl-5">
                <li>
                  <strong>위험근무수당</strong> —{" "}
                  {ALLOWANCE_2027_CONFIRMED ? (
                    <>
                      2027년 월 {manInt(HAZARD_DRAFT)}(갑종 {manInt(CIVIL_HAZARD_ALLOWANCE_2026.gap)} + 현장 가산금{" "}
                      {manInt(HAZARD_SURCHARGE_DRAFT)}). 2026년보다 {manInt(HAZARD_DRAFT - HAZARD_ALLOWANCE_2026)} 올랐습니다.
                    </>
                  ) : (
                    <>
                      2026년 월 {fmt(HAZARD_ALLOWANCE_2026)}원(갑종 {manInt(CIVIL_HAZARD_ALLOWANCE_2026.gap)} + 현장 가산금{" "}
                      {manInt(CIVIL_HAZARD_ALLOWANCE_2026.surcharge)}). 봉급 인상률이 자동으로 붙지 않습니다.
                    </>
                  )}
                </li>
                <li>
                  <strong>112 신고 출동수당</strong> — 2026년 1일 상한 {manInt(CIVIL_DISPATCH_DAILY_CAP_2026)}. 인파 사고
                  등 재난·안전관리를 상시 맡는 경찰은 특수업무수당 월{" "}
                  {manInt(CIVIL_SPECIAL_DUTY_CROWD_DISASTER_2026)} 이하를 받습니다.
                </li>
                <li>
                  <strong>봉급 연동 수당</strong> — 명절휴가비(설·추석 각 월봉급의 60%)와 정근수당(1월·7월, 월봉급의
                  10~50%)은 봉급이 오르면 함께 늘어납니다.
                </li>
              </ul>
              {ALLOWANCE_2027_CONFIRMED ? (
                <p className="text-sm leading-7 text-muted-blue mt-4">
                  개정된 수당규정에 따라 2027년 1월 1일 이후 지급분부터 책임수사관은 월 5만원 가산금을 새로 받고, 5~7급
                  상당의 시간외근무수당 단가도 올랐습니다(감액조정률 55%→60%).
                </p>
              ) : (
                <p className="text-sm leading-7 text-muted-blue mt-4">
                  인사혁신처가 2026년 12월 22일 예고한{" "}
                  <a href={ALLOWANCE_DRAFT_NOTICE_URL} className="font-bold text-electric hover:underline" target="_blank" rel="noopener noreferrer">
                    수당규정 개정안
                  </a>
                  에는 2027년 1월 1일 이후 지급분부터 위험근무수당 가산금을 월 2만원에서{" "}
                  {manInt(HAZARD_SURCHARGE_DRAFT)}으로 올리고, 책임수사관에게 월 5만원 가산금을 새로 주며, 5~7급 상당의
                  시간외근무수당 단가를 올리는(감액조정률 55%→60%) 내용이 담겼습니다. 최종 금액은 공포된 규정으로
                  확인하세요.
                </p>
              )}
            </section>

            <InArticleAd />

            {/* CTA — mt-8: 위 광고 바깥 여백과 병합돼 광고 아래 32px(2026 봉급표 쪽과 같은 간격) */}
            <section className="mt-8 mb-12 grid grid-cols-1 md:grid-cols-3 gap-4">
              <Link
                href="/police-pay-2026#police-full-table"
                data-msy-module="pay-2027-next"
                className="block p-6 bg-electric rounded-3xl text-white hover:bg-blue-600 transition-colors"
              >
                <FileText className="w-8 h-8 opacity-70 mb-3" />
                <h3 className="text-lg font-black mb-2">2026 경찰 봉급표 전체</h3>
                <p className="text-sm opacity-90">{CONFIRMED ? "2026년 전 호봉 금액과 비교" : "순경~치안정감 확정 금액"}</p>
              </Link>
              <Link
                href="/civil-servant-pay-2027"
                data-msy-module="pay-2027-next"
                className="block p-6 bg-white border border-canvas-200 rounded-3xl text-navy hover:border-electric transition-colors"
              >
                <Calculator className="w-8 h-8 text-electric mb-3" />
                <h3 className="text-lg font-black mb-2">{CONFIRMED ? "2027 공무원 봉급표" : "2027 공무원 봉급표 예상"}</h3>
                <p className="text-sm text-muted-blue">{CONFIRMED ? "일반직 9급~1급 봉급" : "일반직 9~5급 예상 월급"}</p>
              </Link>
              <Link
                href="/job/police-officer"
                data-msy-module="pay-2027-next"
                className="block p-6 bg-white border border-canvas-200 rounded-3xl text-navy hover:border-electric transition-colors"
              >
                <FileText className="w-8 h-8 text-electric mb-3" />
                <h3 className="text-lg font-black mb-2">경찰공무원 연봉 정보</h3>
                <p className="text-sm text-muted-blue">계급·연차별 연봉 흐름</p>
              </Link>
            </section>

            <GuideMidAd />

            {/* FAQ */}
            <section className="mt-10 mb-12">
              <h2 className="text-xl font-black text-navy mb-6">2027 경찰 봉급 자주 묻는 질문</h2>
              <div className="space-y-3">
                {FAQ_ITEMS.map((item) => (
                  <details key={item.question} className="group p-5 bg-white rounded-2xl border border-canvas-200">
                    <summary className="flex items-center justify-between cursor-pointer break-keep text-sm font-bold text-navy">
                      {item.question}
                      <ArrowRight className="w-4 h-4 text-electric transition-transform group-open:rotate-90" />
                    </summary>
                    <p className="faq-answer mt-3 text-sm text-muted-blue leading-relaxed">{item.answer}</p>
                  </details>
                ))}
              </div>
            </section>

            <CoupangBanner responsive={{ mobile: "mobile-banner", desktop: "leaderboard" }} />

            <RelatedCalculators currentPath="/police-pay-2027" />

            <div className="mt-8">
              <ShareButtons
                title={
                  CONFIRMED
                    ? `2027 경찰 봉급표 확정 — ${finalPct}% 인상, 계급별 월급`
                    : `2027 경찰 봉급표 예상 — ${pct}% 인상, 계급별 월급`
                }
                description={
                  CONFIRMED
                    ? `순경 1호봉 월 ${fmt(ENTRY.pay2027)}원(2026년 대비 +${fmt(ENTRY.monthlyIncrease)}원). 공포된 2027년 봉급표 기준입니다.`
                    : `순경 1호봉 약 ${fmt(ENTRY.pay2027)}원(예상). 2026년 봉급에 ${FACTOR}를 곱한 값이며 확정 봉급표가 아닙니다.`
                }
              />
            </div>
          </div>

          <aside className="hidden lg:block lg:sticky lg:top-24 space-y-6 self-start" aria-label="추천·광고">
            <SidebarAd />
            <PaySiblingLinks current="/police-pay-2027" />
            <CoupangBanner size="skyscraper" showDisclosure={false} />
          </aside>
        </div>

        {/* 2027 확정 전체표 — PAY_FULL_2027 입력 뒤에만. 모든 광고(사이드바 포함)·공유 버튼 아래 페이지 맨 끝 */}
        {CONFIRMED && (
          <section
            id="police-full-table"
            aria-labelledby="police-full-table-title"
            className="scroll-mt-24 mt-12 p-6 sm:p-8 bg-white rounded-3xl border border-canvas-200"
          >
            <h2 id="police-full-table-title" className="text-xl font-black text-navy mb-2">
              2027 경찰공무원 봉급표 전체 (순경~치안정감, 전 호봉)
            </h2>
            <p className="text-xs text-faint-blue leading-6 mb-5">
              단위: 원(월 봉급액) · 출처:{" "}
              <a
                href={CONFIRMED.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-electric font-bold hover:underline"
              >
                {SOURCE_LABEL}
              </a>
              (공무원보수규정 별표 10, 경찰·소방 통합표) · 확인일 {CONFIRMED.checked} · &lsquo;–&rsquo;는 해당
              계급에 없는 호봉
            </p>
            <div className="space-y-8">
              <PayStepTable
                caption="순경~경감 (1~32호봉)"
                columns={POLICE_LABELS.slice(0, 5)}
                rows={FULL_2027_LOWER}
                regionLabel="2027 경찰 봉급표 순경~경감 전체 (가로 스크롤)"
                minWidthClass="min-w-[520px]"
              />
              <PayStepTable
                caption="경정~치안정감 (1~30호봉)"
                columns={POLICE_LABELS.slice(5, 10)}
                rows={FULL_2027_UPPER}
                regionLabel="2027 경찰 봉급표 경정~치안정감 전체 (가로 스크롤)"
                minWidthClass="min-w-[520px]"
              />
            </div>
            <p className="text-xs text-faint-blue leading-6 mt-4">
              ※ 봉급표 금액은 위험근무수당·초과근무수당 등 수당을 뺀 기본급입니다. 경정 이상은 성과급적 연봉제
              대상이라 실제 보수는 연봉으로 정해집니다(공무원보수규정 별표 31). 2026년 금액은{" "}
              <Link href="/police-pay-2026#police-full-table" data-msy-module="pay-2027-next" className="text-electric font-bold hover:underline">
                2026 경찰공무원 봉급표 전체
              </Link>
              에서 비교할 수 있습니다.
            </p>
          </section>
        )}

        {/* 계급별 세후·시간외 단가·수사 부서 수당·1월 입금액 (2026-12-26) — 모든 광고 아래 페이지 맨 끝 */}
        <PaySections />

        {/* 계급별 월급 쪽으로 가는 표 (2026-12-26) — 모든 광고 아래 맨 끝 */}
        <RankPayLinks family="police" className="mt-12" />
      </div>
    </main>
  );
}
