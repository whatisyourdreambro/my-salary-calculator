// src/app/firefighter-pay-2027/page.tsx
// 2027 소방공무원 봉급표 — 확정 전에는 '2026년 봉급 × 1.039' 예상 금액(대표 7개 지점), 공포 뒤에는 확정표.
//
// 전환: src/lib/payTablesFull2027.ts 의 PAY_FULL_2027 에 원문 숫자를 넣으면 이 쪽의 title·description·배지·첫 문장·출처·
//   비교표·일정·FAQ·공유 문구가 확정 문구로 바뀌고 Dataset JSON-LD 와 전 호봉 전체표(#fire-full-table, 마지막 광고 아래)가
//   나온다. 이 파일은 고치지 않는다. 광고 순서는 같고 마지막 광고 위의 글은 확정 쪽이 더 짧다(pay2027ConfirmedSlot.test.ts).
//   맨 아래의 부서별 세후·교대근무 초과수당·1월 월급 글(PaySections.tsx)도 같은 값에서 셈해 함께 바뀐다.
//   국무회의 의결일부터 공포일까지는 PAY_APPROVAL_2027(보도자료 숫자)이 일정과 첫 질문을 바꾼다.
// 광고: /firefighter-pay-2026 와 같은 배치 — HomeTop → CalcResult → InArticle → GuideMid → 쿠팡 → 사이드바(Sidebar·쿠팡).
// 전 계급·전 호봉 '예상표'는 싣지 않는다(총보수 인상률과 호봉별 인상률이 다를 수 있어 확정표처럼 읽힌다).
// 경찰 2027 쪽과 같은 별표 10 을 쓰지만 수당·근무 문단은 따로 쓴다(비슷한 문서가 되지 않게).
// 문구 원칙: 새해 전후와 공포 전후 어느 날에도 맞게 쓴다. 상대 시점(올해·내년·아직)과 '심의 중'은 쓰지 않는다.
// 사실관계 출처(2026-12-25 확인):
//   - 2026 봉급·2025년 대비 인상률: 인사혁신처 2025·2026 봉급표 원문(전 호봉 대조, payForecast2027.test.ts)
//   - 2027년 예산 국회 통과(12월 2일): https://mt.co.kr/politics/2026/12/03/2026120223414199851 (기사에 보수 인상률은 없다. 3.9%는 아래 공고)
//   - 연봉제 적용 대상(경정·소방령 이상): 공무원보수규정 제33조·별표 31 (2026-12-25 원문 PDF 대조)
//   - 공무원보수규정 개정안(총보수 1000분의 39 인상): 인사혁신처 공고 제2026-670호
//   - 수당규정 개정안: 인사혁신처 공고 제2026-671호와 첨부 개정안 — 별표 11 제3호 바목 11) 인명구조·화재진화수당 80,000 →
//     120,000원, 별표 9 비고 위험근무수당 가산금 20,000 → 30,000원
//   - 2026 수당 금액: civilServantAllowances2026.ts(공무원수당 등에 관한 규정)

import type { Metadata } from "next";
import Link from "@/components/AppLink";
import { Calendar, Calculator, FileText, ArrowRight, Flame, AlertTriangle } from "lucide-react";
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
import { ALLOWANCE_2027_CONFIRMED, RULES_DRAFT_2027, RULES_IN_FORCE_2027, man, payCase, unitPrices, won, type PublicPayCase } from "@/lib/publicPay2027";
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
const FIRE_LABELS = POLICE_FIRE_RANKS_FULL.map((r) => r.fire);
const FULL_2027_LOWER = CONFIRMED ? pickPayColumns(CONFIRMED.policeFire, 0, 5) : [];
const FULL_2027_UPPER = CONFIRMED ? pickPayColumns(CONFIRMED.policeFire, 5, 10) : [];

const ROWS = policeFireForecastRows("fire", CONFIRMED);
// 신임(1호봉) — 메타·첫 문장·FAQ 공용
const ENTRY = ROWS[0];
/** 소방사 1호봉과 소방장 10호봉의 평달 세후 — 행정 부서, 출동 부서(위험근무·화재진화수당), 시간외근무 40시간 */
const entryCase: PublicPayCase = { name: "소방사", hobong: 1, years: 0 };
const ENTRY_OFFICE = payCase(entryCase).net;
const ENTRY_FIELD = payCase({ ...entryCase, field: true }).net;
const ENTRY_FIELD_40H = payCase({ ...entryCase, field: true, hours: 40 }).net;
const SENIOR_FIELD_40H = payCase({ name: "소방장", hobong: 10, years: 12, field: true, hours: 40 }).net;
/** 야간 1시간·휴일 하루 단가 — 수당규정이 공포되기 전에는 2026년 단가로 말한다 */
const SHIFT_PRICE = ALLOWANCE_2027_CONFIRMED ? unitPrices("소방사", 2027, RULES_IN_FORCE_2027) : unitPrices("소방사", 2026);
// 대표 행 마지막(소방령 25호봉) — 확정 본문
const LAST = ROWS[ROWS.length - 1];
/** 위험근무수당 가산금 — 2026년 2만원, 개정안(공고 제2026-671호) 별표 9 비고 3만원 */
const HAZARD_SURCHARGE_DRAFT = 30000;
const HAZARD_DRAFT = CIVIL_HAZARD_ALLOWANCE_2026.gap + HAZARD_SURCHARGE_DRAFT;
const manInt = (n: number) => `${n / 10000}만원`;

const PUBLISHED = PAY_2027_PAGES_PUBLISHED;
const MODIFIED = PAY_2027_PAGES_MODIFIED;
/** 인명구조·화재진화수당 — 2026년 월 8만원, 개정안(공고 제2026-671호) 월 12만원 */
const RESCUE_FIRE_ALLOWANCE = { current: 80000, draft: 120000 } as const;
const PAGE_TITLE = `2027 소방공무원 봉급표 ${CONFIRMED ? "확정" : "예상"} — 호봉별 월급과 세후`;
const PAGE_DESCRIPTION = CONFIRMED
  ? `2027년 소방공무원 봉급표가 확정됐습니다. 소방사 1호봉 월 ${fmt(ENTRY.pay2027)}원, 출동 부서 세후 약 ${man(ENTRY_FIELD)}만원. 소방사~소방정감 전 호봉과 계급별 세후, 교대근무 초과수당을 담았습니다.`
  : `2027년 소방공무원 봉급표는 보수규정이 공포되면 확정됩니다. 소방사~소방경 호봉별 예상 세후를 행정 부서와 출동 부서로 나누고, 화재진화수당 ${RULES_DRAFT_2027.rescueFire / 10000}만원 개정안과 교대근무 초과수당을 계산했습니다.`;

export const metadata: Metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: "/firefighter-pay-2027",
  ogType: "article",
  publishedTime: PUBLISHED,
  modifiedTime: MODIFIED,
  // ⚠ 연도 없는 '소방공무원 봉급표' 단독 키워드 금지 — 2026 확정표 쪽과 겹치지 않게
  keywords: [
    "2027 소방공무원 봉급표",
    "2027년 소방공무원 봉급표",
    "소방공무원 봉급표 2027",
    "2027 소방 봉급표",
    "2027 소방사 월급",
    "2027 소방관 월급",
    "2027 소방공무원 인상률",
  ],
});

// Dataset(확정 뒤) 키워드
const KEYWORDS_DATASET = ["2027 소방공무원 봉급표", "2027 소방 봉급표", "소방공무원 봉급표 2027", "2027 소방사 월급"];

const SHIFT_ANSWER = `소방사 1호봉이 출동 부서에서 시간외근무를 40시간 하면 평달 세후가 약 ${man(ENTRY_FIELD_40H)}만원, 소방장 10호봉은 약 ${man(SENIOR_FIELD_40H)}만원입니다.`;
const SHIFT_ANSWER_2026 = `여기에 야간근무는 소방사 기준 1시간 ${fmt(SHIFT_PRICE.night)}원, 휴일근무는 하루 ${fmt(SHIFT_PRICE.holiday)}원이 2026년 단가로 더 붙습니다.`;

const FAQ_FORECAST = [
  {
    question: "2027년 소방공무원 봉급은 몇 % 오르고, 확정됐나요?",
    answer: `${
      APPROVED
        ? `${APPROVED.date} 국무회의는 공무원 보수를 공통 ${ratePct(APPROVED.commonRate)}% 올리는 공무원보수규정 개정안을 의결했습니다.${
            APPROVED.entryRateCoversPoliceFire ? ` 소방사 1호봉을 포함한 저연차 인상률은 ${ratePct(APPROVED.entryRate)}%입니다.` : ""
          }`
        : `2026년 12월 2일 국회를 통과한 2027년 예산에는 공무원 총보수 ${pct}% 인상이 담겼습니다.`
    } 소방사~소방정감의 호봉별 금액은 공무원보수규정 별표 10이 ${APPROVED ? "공포되면" : "국무회의 의결과 공포를 거쳐야"} 확정됩니다. 총보수 인상률이 모든 호봉에 똑같이 적용된다는 뜻은 아니며, 이 페이지의 금액은 2026년 봉급에 ${FACTOR}를 곱한 예상치입니다.`,
  },
  {
    question: "2027년 소방사 1호봉 월급은 얼마로 예상되나요?",
    answer: `봉급은 약 ${fmt(ENTRY.pay2027)}원(2026년 ${fmt(ENTRY.base2026)}원)입니다. 세금과 기여금을 뺀 평달 세후는 행정 부서가 약 ${man(ENTRY_OFFICE)}만원, 위험근무수당과 화재진화수당을 받는 출동 부서가 약 ${man(ENTRY_FIELD)}만원입니다. 교대근무로 시간외가 40시간이면 약 ${man(ENTRY_FIELD_40H)}만원까지 늘어납니다. ${pct}%를 똑같이 곱한 예상이라 확정 금액과 다를 수 있습니다.`,
  },
  {
    question: `화재진화수당·위험근무수당도 ${pct}% 오르나요?`,
    answer: `수당은 봉급 인상률이 아니라 공무원수당규정의 금액으로 정해집니다. 인사혁신처가 2026년 12월 22일 예고한 개정안에는 2027년 1월 1일 이후 지급분부터 인명구조·화재진화수당을 월 ${manInt(RESCUE_FIRE_ALLOWANCE.current)}에서 ${manInt(RESCUE_FIRE_ALLOWANCE.draft)}으로, 위험근무수당 가산금을 월 2만원에서 3만원으로 올리는 내용이 담겼습니다. 출동가산금의 1일 상한(${manInt(CIVIL_DISPATCH_DAILY_CAP_2026)})을 바꾸는 내용은 없습니다. 최종 금액은 공포된 규정으로 확인하세요.`,
  },
  {
    question: "교대근무면 2027년에 얼마를 받게 되나요?",
    answer: `${SHIFT_ANSWER} ${SHIFT_ANSWER_2026} 2027년 봉급은 ${pct}% 인상을 넣은 예상이고, 위험근무수당과 화재진화수당은 2026년 금액으로 계산했습니다.`,
  },
  {
    question: "2027 소방 봉급표는 언제 나오고, 경찰과 금액이 같나요?",
    answer:
      "소방과 경찰은 공무원보수규정 별표 10 통합표를 함께 써서 소방사=순경, 소방교=경장, 소방장=경사처럼 계급별 봉급이 같습니다. 2026년 표는 2025년 12월 30일 국무회의에서 의결돼 2026년 1월 2일 공포됐습니다. 2027년 표도 개정 규정이 공포되면 국가법령정보센터(law.go.kr)와 인사혁신처(mpm.go.kr)에서 확정 금액을 볼 수 있습니다.",
  },
];

// 확정 FAQ — 수치는 모두 PAY_FULL_2027(원문)과 2026 원문에서 계산한다
const FAQ_CONFIRMED =
  CONFIRMED && RANGE
    ? [
        {
          question: "2027년 소방공무원 봉급은 몇 % 올랐고, 확정됐나요?",
          answer: `확정됐습니다. 2027년 소방공무원 봉급은 공무원보수규정 별표 10 개정으로 정해졌고(${CONFIRMED.basis}), 공무원 총보수 인상률은 ${finalPct}%입니다. 소방사~소방정감 호봉별 인상률은 2026년 표 대비 ${RANGE.text}입니다. 전 호봉 금액은 이 페이지 아래 전체표에 있습니다.`,
        },
        {
          question: "2027년 소방사 1호봉 월급은 얼마인가요?",
          answer: `소방사 1호봉 봉급은 2026년 ${fmt(ENTRY.base2026)}원에서 2027년 ${fmt(ENTRY.pay2027)}원으로 올랐습니다. 세금과 기여금을 뺀 평달 세후는 행정 부서가 약 ${man(ENTRY_OFFICE)}만원, 출동 부서가 약 ${man(ENTRY_FIELD)}만원이고, 시간외가 40시간이면 약 ${man(ENTRY_FIELD_40H)}만원입니다.`,
        },
        {
          question: "화재진화수당·위험근무수당도 함께 오르나요?",
          answer: ALLOWANCE_2027_CONFIRMED
            ? `수당은 봉급표가 아니라 공무원수당규정에서 따로 정합니다. 2027년에는 인명구조·화재진화수당이 월 ${manInt(RESCUE_FIRE_ALLOWANCE.current)}에서 ${manInt(RESCUE_FIRE_ALLOWANCE.draft)}으로, 위험근무수당 가산금이 월 2만원에서 ${manInt(HAZARD_SURCHARGE_DRAFT)}으로 올랐습니다. 출동가산금의 1일 상한은 ${manInt(CIVIL_DISPATCH_DAILY_CAP_2026)} 그대로입니다.`
            : `수당은 봉급표가 아니라 공무원수당규정에서 따로 정합니다. 인사혁신처가 2026년 12월 22일 예고한 개정안에는 인명구조·화재진화수당을 월 ${manInt(RESCUE_FIRE_ALLOWANCE.current)}에서 ${manInt(RESCUE_FIRE_ALLOWANCE.draft)}으로, 위험근무수당 가산금을 월 2만원에서 3만원으로 올리는 내용이 담겼습니다. 최종 금액은 공포된 규정으로 확인하세요.`,
        },
        {
          question: "교대근무면 2027년에 얼마를 받나요?",
          // 수당규정이 아직 공포되지 않았으면 수당과 단가가 2026년 것이라고 밝힌다
          answer: ALLOWANCE_2027_CONFIRMED
            ? `${SHIFT_ANSWER} 여기에 야간근무는 소방사 기준 1시간 ${fmt(SHIFT_PRICE.night)}원, 휴일근무는 하루 ${fmt(SHIFT_PRICE.holiday)}원이 더 붙습니다.`
            : `${SHIFT_ANSWER} ${SHIFT_ANSWER_2026} 위험근무수당과 화재진화수당은 2026년 금액으로 계산했습니다.`,
        },
      ]
    : null;

const FAQ_ITEMS = FAQ_CONFIRMED ?? FAQ_FORECAST;

const SCHEDULE = [
  {
    step: "1",
    title: "공무원보수위원회 권고 — 완료",
    desc: `2026년 7월 23일 보수위가 2027년 인상률 ${pctMin}~${pctMax}%를 정부·노동계 합의로 권고했습니다.`,
    done: true,
  },
  {
    step: "2",
    title: `정부 예산안 ${pct}% — 9월 1일 국무회의`,
    desc: `예산안에 공무원 보수 ${pct}% 인상 반영(보도, 2011년 5.1% 이후 최대). 계급별 봉급액은 예산안에서 정해지지 않습니다.`,
    done: true,
  },
  {
    step: "3",
    title: "국회 예산 의결 — 12월 2일 완료",
    desc: `총보수 ${pct}% 인상이 담긴 2027년 예산이 국회를 통과했습니다.`,
    done: true,
  },
  CONFIRMED
    ? {
        step: "4",
        title: "국무회의 의결·별표 10 공포 — 완료",
        desc: `소방사~소방정감의 호봉별 금액이 확정됐습니다(${CONFIRMED.basis}).`,
        done: true,
      }
    : {
        step: "4",
        title: APPROVED ? "국무회의 의결 완료 — 공포 전" : "국무회의 의결·별표 10 공포 — 연말~1월 초",
        desc: "개정 공무원보수규정이 공포되면 소방사~소방정감의 호봉별 금액이 확정됩니다. 2026년 표는 2026년 1월 2일 공포됐습니다.",
        done: false,
      },
];

// 2026년 소방 봉급표 계급별 인상률 (2025 → 2026, 인사혁신처 봉급표 원문 비교 — 테스트가 재계산)
const RAISE_2026_BY_RANK = [
  { rank: "소방사 1~7호봉", rate: "3.7~6.6%" },
  { rank: "소방교 1~5호봉", rate: "4.0~6.6%" },
  { rank: "소방장 1~4호봉", rate: "4.0~6.6%" },
  { rank: "소방위 1~2호봉", rate: "5.3~6.6%" },
  { rank: "그 밖의 호봉·소방경 이상", rate: "3.5%" },
];

export default function FirefighterPay2027Page() {
  return (
    <main className="min-h-screen bg-canvas pb-20 pt-28">
      <JsonLd
        data={[
          breadcrumbLd([
            { name: "홈", path: "/" },
            { name: "2027 소방공무원 봉급표", path: "/firefighter-pay-2027" },
          ]),
          faqLd(FAQ_ITEMS),
          articleLd({
            title: PAGE_TITLE,
            description: PAGE_DESCRIPTION,
            slug: "firefighter-pay-2027",
            url: "/firefighter-pay-2027",
            publishedDate: PUBLISHED,
            modifiedDate: MODIFIED,
          }),
          // datasetLd 는 확정표 입력 뒤에만 (예상치는 데이터셋이 아니다)
          ...(CONFIRMED
            ? [
                datasetLd({
                  name: "2027년 소방공무원 봉급표 데이터 (소방사~소방정감 전 호봉)",
                  description:
                    "공무원보수규정 별표 10 기준 2027년 소방공무원 계급별(소방사~소방정감)·호봉별 전체 월 봉급액 데이터셋(공포된 봉급표 원문).",
                  url: "/firefighter-pay-2027",
                  datePublished: CONFIRMED.checked,
                  dateModified: CONFIRMED.checked,
                  keywords: KEYWORDS_DATASET,
                  citation: { name: SOURCE_LABEL, url: CONFIRMED.sourceUrl },
                  temporalCoverage: "2027",
                  license: CITATION_POLICY_URL,
                }),
              ]
            : []),
          speakableLd({ url: "/firefighter-pay-2027", cssSelectors: [".faq-answer"] }),
        ]}
      />

      <div className="page-width">
        <div className="text-center mb-10">
          <p className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-electric-10 text-electric font-bold text-sm mb-6">
            <Calendar className="w-4 h-4" />
            {CONFIRMED ? `${finalPct}% 인상 · 공포 완료 · 확정표` : `${pct}% 인상 · ${APPROVED ? "의결" : "예산 통과"} · 예상표`}
          </p>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-navy mb-4">
            2027 소방공무원 봉급표 <span className="text-electric">{CONFIRMED ? "확정" : "예상 월급"}</span>
          </h1>
          <PublishedMeta publishedDate={PUBLISHED} updatedDate={MODIFIED} className="mb-2" />
          {CONFIRMED ? (
            <p className="text-base sm:text-lg text-muted-blue leading-relaxed max-w-2xl mx-auto">
              {/* 머리글은 굵은 글씨·값 조각 없이 한 덩어리 — 웹 글꼴이 도착할 때의 화면 밀림(CLS)을 줄인다(2026-12-25) */}
              {`2027년 소방공무원 봉급표가 확정됐습니다(보수 인상률 ${finalPct}%). 소방사 1호봉은 월 ${fmt(ENTRY.pay2027)}원, 2026년보다 ${fmt(ENTRY.monthlyIncrease)}원 올랐습니다. 수당 제외입니다.`}
            </p>
          ) : (
            <p className="text-base sm:text-lg text-muted-blue leading-relaxed max-w-2xl mx-auto">
              {/* 머리글은 굵은 글씨·값 조각 없이 한 덩어리 — 웹 글꼴이 도착할 때의 화면 밀림(CLS)을 줄인다(2026-12-25) */}
              {`소방사 1호봉의 2027년 봉급은 약 ${fmt(ENTRY.pay2027)}원으로 예상됩니다. 2026년 봉급에 ${APPROVED?.entryRateCoversPoliceFire ? `의결된 1호봉 인상률 ${ratePct(APPROVED.entryRate)}%` : `국회 통과 예산의 보수 인상률 ${pct}%`}를 적용한 수당·공제 전 금액이며, 소방 봉급표는 공포로 확정됩니다.`}
            </p>
          )}
          {CONFIRMED ? (
            <p className="mt-6 inline-flex items-start gap-2 text-xs text-muted-blue px-4 py-2 bg-white rounded-xl border border-canvas-200 max-w-xl text-left">
              <FileText className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>
                공포된 <strong>2027년 소방공무원 봉급표(별표 10)</strong> 금액입니다({CONFIRMED.basis}). 출처:{" "}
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
                <Flame className="hidden sm:block w-5 h-5 text-electric" />
                2026 → 2027 소방 월 봉급 비교 (계급별 예시, {CONFIRMED ? "확정" : "예상"})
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
                caption="소방공무원 월 봉급(기본급), 단위: 원. 신임부터 승진 경로를 가정한 예시 지점이며 실제 승진 시점·호봉은 개인마다 다릅니다. 소방령 이상은 성과급적 연봉제 대상이라 실제 보수는 호봉별 봉급이 아니라 연봉으로 정해집니다."
                rows={ROWS}
                firstColumn="계급·호봉"
                regionLabel={CONFIRMED ? "2027 소방 봉급 비교표 (가로 스크롤)" : "2027 소방 봉급 예상표 (가로 스크롤)"}
                confirmed={CONFIRMED !== null}
              />
              <p className="text-xs text-faint-blue leading-6 mt-4">
                {CONFIRMED ? "※ 2027년 소방사~소방정감 전 호봉은" : "※ 소방사~소방정감 전 호봉 확정 금액은"}{" "}
                <Link
                  href={CONFIRMED ? "/firefighter-pay-2027#fire-full-table" : "/firefighter-pay-2026#fire-full-table"}
                  data-msy-module="pay-2027-next"
                  className="text-electric font-bold hover:underline"
                >
                  {CONFIRMED ? "이 페이지 아래 전체표" : "2026 소방공무원 봉급표 전체"}
                </Link>
                에 있습니다. 같은 표를 쓰는 경찰은{" "}
                <Link href="/police-pay-2027" data-msy-module="pay-2027-next" className="text-electric font-bold hover:underline">
                  {CONFIRMED ? "2027 경찰 봉급표" : "2027 경찰 봉급표 예상"}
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
                {CONFIRMED ? "2027 소방 봉급 확정 — 4단계 경과" : "2027 소방 봉급 확정까지 — 4단계 일정"}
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
                참고: 2026년 소방 봉급 인상률은 계급·호봉마다 달랐다
              </h2>
              <p className="text-sm leading-7 text-muted-blue">
                인사혁신처 2025년·2026년 봉급표를 비교하면, 공통 인상률 3.5%와 달리 소방사~소방위의 낮은
                호봉은 더 크게 올랐습니다(각 계급 1호봉 6.6%).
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
                  2027년 확정표에서 소방사~소방정감 호봉별 인상률은 2026년 표 대비 {RANGE.text}입니다.{" "}
                  {ENTRY.label}은 {raisePct(ENTRY.base2026, ENTRY.pay2027)}%, {LAST.label}은{" "}
                  {raisePct(LAST.base2026, LAST.pay2027)}% 올랐고, 계급·호봉별 금액은 아래 전체표에 있습니다.
                </p>
              ) : (
                <p className="text-sm leading-7 text-muted-blue mt-4">
                  이 페이지의 예상액은 모든 계급·호봉에 {FACTOR}를 똑같이 곱한 값입니다. 저연차 추가 인상이 더해지면
                  소방사·소방교 낮은 호봉의 확정액은 예상보다 클 수 있습니다. 2026년에는 소방경 이상이 전 호봉 3.5%
                  그대로였습니다.
                </p>
              )}

              <h2 className="text-lg font-black text-navy mt-10 mb-3">소방 수당은 봉급 인상률과 별개</h2>
              <ul className="text-sm leading-7 text-muted-blue list-disc pl-5">
                {ALLOWANCE_2027_CONFIRMED ? (
                  <>
                    <li>
                      <strong>인명구조·화재진화수당</strong> — 2027년 월 {manInt(RESCUE_FIRE_ALLOWANCE.draft)}(2026년 월{" "}
                      {manInt(RESCUE_FIRE_ALLOWANCE.current)}).
                    </li>
                    <li>
                      <strong>위험근무수당</strong> — 2027년 월 {manInt(HAZARD_DRAFT)}(갑종{" "}
                      {manInt(CIVIL_HAZARD_ALLOWANCE_2026.gap)} + 가산금 {manInt(HAZARD_SURCHARGE_DRAFT)}). 2026년보다{" "}
                      {manInt(HAZARD_DRAFT - HAZARD_ALLOWANCE_2026)} 올랐습니다.
                    </li>
                  </>
                ) : (
                  <>
                    <li>
                      <strong>인명구조·화재진화수당</strong> — 2026년 월 {manInt(RESCUE_FIRE_ALLOWANCE.current)}. 개정안은
                      월 {manInt(RESCUE_FIRE_ALLOWANCE.draft)}으로 올립니다.
                    </li>
                    <li>
                      <strong>위험근무수당</strong> — 2026년 월 {fmt(HAZARD_ALLOWANCE_2026)}원(갑종{" "}
                      {manInt(CIVIL_HAZARD_ALLOWANCE_2026.gap)} + 가산금 {manInt(CIVIL_HAZARD_ALLOWANCE_2026.surcharge)}).
                      개정안대로면 가산금이 {manInt(HAZARD_SURCHARGE_DRAFT)}이 되어 월 {manInt(HAZARD_DRAFT)}입니다.
                    </li>
                  </>
                )}
                <li>
                  <strong>화재진화·구조구급 출동가산금</strong> — 2026년 1일 상한{" "}
                  {manInt(CIVIL_DISPATCH_DAILY_CAP_2026)}. 긴급구조통제단 운영을 상시 맡는 소방공무원은 특수업무수당 월{" "}
                  {manInt(CIVIL_SPECIAL_DUTY_CROWD_DISASTER_2026)} 이하를 받습니다.
                </li>
                <li>
                  <strong>봉급 연동 수당</strong> — 명절휴가비(설·추석 각 월봉급의 60%)와 정근수당(1월·7월, 월봉급의
                  10~50%)은 봉급 인상분만큼 함께 늘어납니다.
                </li>
              </ul>
              <p className="text-sm leading-7 text-muted-blue mt-4">
                {ALLOWANCE_2027_CONFIRMED ? (
                  "오른 금액은 2027년 1월 1일 이후 지급분부터 적용됩니다. "
                ) : (
                  <>
                    개정안은 인사혁신처가 2026년 12월 22일 예고한{" "}
                    <a href={ALLOWANCE_DRAFT_NOTICE_URL} className="font-bold text-electric hover:underline" target="_blank" rel="noopener noreferrer">
                      수당규정 개정안
                    </a>
                    이고, 2027년 1월 1일 이후 지급분부터 적용하는 내용입니다. 최종 금액은 공포된 규정으로 확인하세요.{" "}
                  </>
                )}
                24시간 교대근무 부서는 초과근무수당 비중이 커서 같은 계급·호봉이라도 실수령 차이가 큽니다.
              </p>
            </section>

            <InArticleAd />

            {/* CTA — mt-8: 위 광고 바깥 여백과 병합돼 광고 아래 32px(2026 봉급표 쪽과 같은 간격) */}
            <section className="mt-8 mb-12 grid grid-cols-1 md:grid-cols-3 gap-4">
              <Link
                href="/firefighter-pay-2026#fire-full-table"
                data-msy-module="pay-2027-next"
                className="block p-6 bg-electric rounded-3xl text-white hover:bg-blue-600 transition-colors"
              >
                <FileText className="w-8 h-8 opacity-70 mb-3" />
                <h3 className="text-lg font-black mb-2">2026 소방 봉급표 전체</h3>
                <p className="text-sm opacity-90">{CONFIRMED ? "2026년 전 호봉 금액과 비교" : "소방사~소방정감 확정 금액"}</p>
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
                href="/job/firefighter"
                data-msy-module="pay-2027-next"
                className="block p-6 bg-white border border-canvas-200 rounded-3xl text-navy hover:border-electric transition-colors"
              >
                <FileText className="w-8 h-8 text-electric mb-3" />
                <h3 className="text-lg font-black mb-2">소방공무원 연봉 정보</h3>
                <p className="text-sm text-muted-blue">계급·연차별 연봉 흐름</p>
              </Link>
            </section>

            <GuideMidAd />

            {/* FAQ */}
            <section className="mt-10 mb-12">
              <h2 className="text-xl font-black text-navy mb-6">2027 소방공무원 봉급 자주 묻는 질문</h2>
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

            <RelatedCalculators currentPath="/firefighter-pay-2027" />

            <div className="mt-8">
              <ShareButtons
                title={
                  CONFIRMED
                    ? `2027 소방공무원 봉급표 확정 — ${finalPct}% 인상, 계급별 월급`
                    : `2027 소방공무원 봉급표 예상 — ${pct}% 인상, 계급별 월급`
                }
                description={
                  CONFIRMED
                    ? `소방사 1호봉 월 ${fmt(ENTRY.pay2027)}원(2026년 대비 +${fmt(ENTRY.monthlyIncrease)}원). 공포된 2027년 봉급표 기준입니다.`
                    : `소방사 1호봉 약 ${fmt(ENTRY.pay2027)}원(예상). 2026년 봉급에 ${FACTOR}를 곱한 값이며 확정 봉급표가 아닙니다.`
                }
              />
            </div>
          </div>

          <aside className="hidden lg:block lg:sticky lg:top-24 space-y-6 self-start" aria-label="추천·광고">
            <SidebarAd />
            <PaySiblingLinks current="/firefighter-pay-2027" />
            <CoupangBanner size="skyscraper" showDisclosure={false} />
          </aside>
        </div>

        {/* 2027 확정 전체표 — PAY_FULL_2027 입력 뒤에만. 모든 광고(사이드바 포함)·공유 버튼 아래 페이지 맨 끝 */}
        {CONFIRMED && (
          <section
            id="fire-full-table"
            aria-labelledby="fire-full-table-title"
            className="scroll-mt-24 mt-12 p-6 sm:p-8 bg-white rounded-3xl border border-canvas-200"
          >
            <h2 id="fire-full-table-title" className="text-xl font-black text-navy mb-2">
              2027 소방공무원 봉급표 전체 (소방사~소방정감, 전 호봉)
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
                caption="소방사~소방경 (1~32호봉)"
                columns={FIRE_LABELS.slice(0, 5)}
                rows={FULL_2027_LOWER}
                regionLabel="2027 소방 봉급표 소방사~소방경 전체 (가로 스크롤)"
                minWidthClass="min-w-[520px]"
              />
              <PayStepTable
                caption="소방령~소방정감 (1~30호봉)"
                columns={FIRE_LABELS.slice(5, 10)}
                rows={FULL_2027_UPPER}
                regionLabel="2027 소방 봉급표 소방령~소방정감 전체 (가로 스크롤)"
                minWidthClass="min-w-[520px]"
              />
            </div>
            <p className="text-xs text-faint-blue leading-6 mt-4">
              ※ 봉급표 금액은 위험근무수당·출동가산금·초과근무수당 등 수당을 뺀 기본급입니다. 소방령 이상은 성과급적 연봉제
              대상이라 실제 보수는 연봉으로 정해집니다(공무원보수규정 별표 31). 2026년 금액은{" "}
              <Link href="/firefighter-pay-2026#fire-full-table" data-msy-module="pay-2027-next" className="text-electric font-bold hover:underline">
                2026 소방공무원 봉급표 전체
              </Link>
              에서 비교할 수 있습니다.
            </p>
          </section>
        )}

        {/* 부서별 세후·교대근무 초과수당·1월 월급 (2026-12-26) — 모든 광고 아래 페이지 맨 끝 */}
        <PaySections />

        {/* 계급별 월급 쪽으로 가는 표 (2026-12-26) — 모든 광고 아래 맨 끝 */}
        <RankPayLinks family="fire" className="mt-12" />
      </div>
    </main>
  );
}
