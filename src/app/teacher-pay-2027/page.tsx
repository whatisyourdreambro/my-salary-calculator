// src/app/teacher-pay-2027/page.tsx
// 2027 교사 봉급표 — 확정 전에는 '2026년 봉급 × 1.039' 예상 금액(대표 7개 호봉), 공포 뒤에는 확정표.
//
// 전환: src/lib/payTablesFull2027.ts 의 PAY_FULL_2027 에 원문 숫자를 넣으면 이 쪽의 title·description·배지·첫 문장·출처·
//   비교표·일정·FAQ·공유 문구가 확정 문구로 바뀌고 Dataset JSON-LD 와 1~40호봉 전체표(#teacher-full-table, 마지막 광고 아래)가
//   나온다. 이 파일은 고치지 않는다. 광고 순서는 같고 마지막 광고 위의 글은 확정 쪽이 더 짧다(pay2027ConfirmedSlot.test.ts).
//   맨 아래의 세후 표·1월과 2월 입금액·첫 월급·기간제 교사 글(PaySections.tsx)도 같은 값에서 셈해 함께 바뀐다.
//   국무회의 의결일부터 공포일까지는 PAY_APPROVAL_2027(보도자료 숫자)이 일정과 첫 질문을 바꾼다.
// 광고: /teacher-pay-2026 과 같은 배치 — HomeTop → CalcResult → InArticle → GuideMid → 쿠팡 → 사이드바(Sidebar·쿠팡).
// 전 호봉 '예상표'는 싣지 않는다(총보수 인상률과 호봉별 인상률이 다를 수 있어 확정표처럼 읽힌다).
// 문구 원칙: 새해 전후와 공포 전후 어느 날에도 맞게 쓴다. 상대 시점(올해·내년·아직)과 '심의 중'은 쓰지 않는다.
// 사실관계 출처(2026-12-25 확인):
//   - 2026 교원 봉급·2025년 대비 호봉별 인상률: 인사혁신처 2025·2026 봉급표 원문(전 호봉 대조, payForecast2027.test.ts)
//   - 2027년 예산 국회 통과(12월 2일): https://mt.co.kr/politics/2026/12/03/2026120223414199851 (기사에 보수 인상률은 없다. 3.9%는 아래 공고)
//   - 공무원보수규정 개정안(총보수 1000분의 39 인상, 제30조의2 근속가봉 81,000원 → 84,200원): 인사혁신처 공고 제2026-670호
//   - 수당규정 개정안(제15조제2항 시간외근무수당 기준 55% → 60%, 교직수당·담임·보직교사 가산금·정액급식비 변경 없음):
//     인사혁신처 공고 제2026-671호와 첨부 개정안
//   - 근속가봉 요건·횟수: 공무원보수규정 제30조의2(현행 대통령령 제36547호). 수당 금액: civilServantAllowances2026.ts

import type { Metadata } from "next";
import Link from "@/components/AppLink";
import { Calendar, Calculator, FileText, ArrowRight, GraduationCap, AlertTriangle } from "lucide-react";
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
import { ALLOWANCE_2027_CONFIRMED, won } from "@/lib/publicPay2027";
import { NEW_TEACHER, NEW_TEACHER_CONTRACT, NEW_TEACHER_PLAIN } from "./newTeacher";
import PaySections from "./PaySections";
import { RAISE_2027_BUDGET, RAISE_2027_RECOMMENDED } from "@/lib/civilServantPay";
import {
  CIVIL_HOLIDAY_BONUS_RATE_2026,
  CIVIL_MEAL_ALLOWANCE_2026,
  CIVIL_TEACHER_ALLOWANCE_2026,
} from "@/lib/civilServantAllowances2026";
import {
  ALLOWANCE_DRAFT_NOTICE_URL,
  MPM_PAY_2026_URL,
  PAY_DRAFT_NOTICE_URL,
  teacherForecastRows,
} from "@/lib/payForecast2027";
import {
  PAY_2027_PAGES_MODIFIED,
  PAY_APPROVAL_2027,
  PAY_FULL_2027,
  pay2027SourceLabel,
  raisePct,
  ratePct,
  teacherRaiseRange,
} from "@/lib/payTablesFull2027";
import { PAY_2027_PAGES_PUBLISHED } from "@/config/siteDates";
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
const RANGE = CONFIRMED ? teacherRaiseRange(CONFIRMED) : null;
// 국무회의 의결일부터 공포일까지 — 인사혁신처 보도자료의 숫자가 들어온 며칠
const APPROVED = CONFIRMED ? null : PAY_APPROVAL_2027;

const ROWS = teacherForecastRows(CONFIRMED);
// 신규 교사 통상 시작(9호봉) — 메타·첫 문장·FAQ 공용
const START = ROWS[0];
// 최고 호봉(40호봉)
const TOP = ROWS[ROWS.length - 1];
// 명절휴가비 1회분 — 봉급 연동 수당 예시
const holidayBonus = (monthly: number) => Math.round(monthly * CIVIL_HOLIDAY_BONUS_RATE_2026);
const HOMEROOM = fmt(CIVIL_TEACHER_ALLOWANCE_2026.homeroom);
const HEAD_TEACHER = fmt(CIVIL_TEACHER_ALLOWANCE_2026.headTeacher);
const TEACHING = fmt(CIVIL_TEACHER_ALLOWANCE_2026.teaching);
const MEAL = fmt(CIVIL_MEAL_ALLOWANCE_2026);

const PUBLISHED = PAY_2027_PAGES_PUBLISHED;
const MODIFIED = PAY_2027_PAGES_MODIFIED;
const PAGE_TITLE = `2027 교사 봉급표 ${CONFIRMED ? "확정" : "예상"} — 호봉별 세후, 기간제 월급`;
const PAGE_DESCRIPTION = CONFIRMED
  ? `2027년 교사 봉급표가 확정됐습니다. ${START.label} 월 ${fmt(START.pay2027)}원, 담임이면 세후 약 ${fmt(NEW_TEACHER.net)}원. 1~40호봉 봉급과 담임·비담임 세후, 1월·2월 입금액, 기간제 교사 세후와 퇴직금 기준까지 담았습니다.`
  : "2027년 교사 봉급표는 보수규정이 공포되면 확정됩니다. 9~40호봉 담임·비담임 세후(예상), 1월 15일과 2월 17일 입금액, 3월 발령 신규 교사 첫 월급, 기간제 교사 세후와 정근수당·퇴직금 기준을 담았습니다.";

export const metadata: Metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: "/teacher-pay-2027",
  ogType: "article",
  publishedTime: PUBLISHED,
  modifiedTime: MODIFIED,
  // ⚠ 연도 없는 '교사 호봉표' 단독 키워드 금지 — 2026 확정표 쪽과 겹치지 않게
  keywords: [
    "2027 교사 봉급표",
    "2027년 교사 봉급표",
    "2027 교원 봉급표",
    "교사 호봉표 2027",
    "2027 교사 호봉표",
    "2027 교사 월급",
    "2027 교사 인상률",
  ],
});

/** 같은 9호봉 담임이라도 기간제 교사가 평달에 더 받는 금액 — 연금 기여금 대신 국민연금·고용보험을 낸다 */
const CONTRACT_GAP = NEW_TEACHER_CONTRACT.net - NEW_TEACHER.net;

const FAQ_FORECAST = [
  {
    question: "2027년 교사 봉급은 몇 % 오르고, 확정됐나요?",
    answer: `${
      APPROVED
        ? `교원 봉급표가 담긴 공무원보수규정 개정안이 ${APPROVED.date} 국무회의에서 의결됐습니다(공통 ${ratePct(APPROVED.commonRate)}% 인상).`
        : `2027년 예산(총보수 ${pct}% 인상)은 2026년 12월 2일 국회를 통과했습니다.`
    } 호봉별 금액은 공무원보수규정 별표 11(교원 봉급표)이 ${APPROVED ? "" : "국무회의 의결을 거쳐 "}공포되면 확정됩니다. 이 페이지의 금액은 2026년 봉급에 ${FACTOR}를 곱한 예상치이며, 총보수 인상률과 각 호봉의 인상률은 다를 수 있습니다.`,
  },
  {
    question: "신규 교사(9호봉) 2027년 월급은 얼마로 예상되나요?",
    answer: `봉급은 2026년 ${fmt(START.base2026)}원에서 약 ${fmt(START.pay2027)}원이 됩니다. 담임을 맡아 교직수당, 담임수당, 급식비, 정근수당 가산금을 더하면 세전 약 ${fmt(NEW_TEACHER.grossMonthly)}원, 세후 약 ${fmt(NEW_TEACHER.net)}원입니다. ${pct}%를 똑같이 넣은 예상입니다. 2026년에는 9호봉이 공통 인상률 3.5%보다 많은 5.5% 올랐으므로, 확정 금액은 이보다 클 수 있습니다.`,
  },
  {
    question: `담임수당 같은 교원 수당도 ${pct}% 오르나요?`,
    answer: `아닙니다. 교직수당(월 ${TEACHING}원)·담임수당(월 ${HOMEROOM}원)·보직교사수당(월 ${HEAD_TEACHER}원)·정액급식비(월 ${MEAL}원)는 공무원수당규정에 금액이 정해져 있어 봉급 인상률이 자동으로 붙지 않습니다(금액은 2026년 기준). 인사혁신처가 2026년 12월 22일 예고한 수당규정 개정안에도 이 네 가지를 바꾸는 내용은 없습니다. 명절휴가비(설·추석 각 월봉급의 60%)와 정근수당(근무연수에 따라 월봉급의 10~50%)은 봉급에 비례해 함께 늘어납니다.`,
  },
  {
    question: "2027년 교원 봉급표는 언제 확정되나요?",
    answer:
      "교원 봉급표는 공무원보수규정 별표 11이라 일반직 봉급표와 같은 개정으로 바뀝니다. 2026년 봉급표가 담긴 개정 규정은 2025년 12월 30일 국무회의에서 의결돼 2026년 1월 2일 공포됐습니다. 확정된 표는 국가법령정보센터(law.go.kr)의 공무원보수규정 별표와 인사혁신처(mpm.go.kr) 봉급표에서 볼 수 있습니다.",
  },
  {
    question: "기간제 교사 봉급은 어떻게 되나요?",
    answer: `정규 교사와 같은 봉급표를 쓰고, 경력으로 정한 호봉이 계약 기간 동안 고정됩니다. 공무원연금 대신 국민연금과 고용보험에 가입하므로 9호봉 담임의 평달 세후는 약 ${fmt(NEW_TEACHER_CONTRACT.net)}원으로 정규 교사보다 ${fmt(CONTRACT_GAP)}원쯤 많습니다. 1월 정근수당은 1월 1일에, 설 명절휴가비는 설날에 계약이 이어지고 있어야 나옵니다.`,
  },
];

// 확정 FAQ — 수치는 모두 PAY_FULL_2027(원문)과 2026 원문에서 계산한다
const FAQ_CONFIRMED =
  CONFIRMED && RANGE
    ? [
        {
          question: "2027년 교사 봉급은 몇 % 올랐고, 확정됐나요?",
          answer: `확정됐습니다. 2027년 교원 봉급표(공무원보수규정 별표 11)가 공포됐고(${CONFIRMED.basis}), 공무원 총보수 인상률은 ${finalPct}%입니다. 2026년 표와 비교한 호봉별 인상률은 ${RANGE.text}입니다. 본인 호봉 금액은 이 페이지 아래 1~40호봉 전체표에서 확인하세요.`,
        },
        {
          question: "신규 교사(9호봉) 2027년 월급은 얼마인가요?",
          answer: `2027년 9호봉 봉급은 월 ${fmt(START.pay2027)}원으로 2026년보다 ${fmt(START.monthlyIncrease)}원(${raisePct(START.base2026, START.pay2027)}%) 올랐습니다. 담임을 맡아 교직수당, 담임수당, 급식비, 정근수당 가산금을 더하면 세전 약 ${fmt(NEW_TEACHER.grossMonthly)}원, 세후 약 ${fmt(NEW_TEACHER.net)}원입니다. 담임이 아니면 세후 약 ${fmt(NEW_TEACHER_PLAIN.net)}원입니다.`,
        },
        {
          question: "담임수당 같은 교원 수당도 함께 오르나요?",
          answer: `정액 수당에는 봉급 인상률이 자동으로 붙지 않습니다. 교직수당(월 ${TEACHING}원)·담임수당(월 ${HOMEROOM}원)·보직교사수당(월 ${HEAD_TEACHER}원)·정액급식비(월 ${MEAL}원)는 공무원수당규정에 금액이 따로 정해져 있습니다(금액은 2026년 기준). 명절휴가비(설·추석 각 월봉급의 60%)와 정근수당(월봉급의 10~50%)은 봉급에 비례해 함께 늘어납니다.`,
        },
        {
          question: "신규 기간제는 얼마인가요?",
          answer: `기간제 교사도 정규 교사와 같은 봉급표를 쓰고, 경력으로 정한 호봉이 계약 기간 동안 고정됩니다. 사범대를 갓 졸업한 9호봉이 담임을 맡으면 평달 세후가 약 ${fmt(NEW_TEACHER_CONTRACT.net)}원입니다. 공무원연금 대신 국민연금과 고용보험에 가입해 정규 교사보다 ${fmt(CONTRACT_GAP)}원쯤 많습니다. 1월 정근수당은 1월 1일에, 설 명절휴가비는 설날에 계약이 이어지고 있어야 나옵니다.`,
        },
      ]
    : null;

const FAQ_ITEMS = FAQ_CONFIRMED ?? FAQ_FORECAST;

const SCHEDULE = [
  {
    step: "1",
    title: "공무원보수위원회 권고 — 완료",
    desc: `2026년 7월 23일 전체회의에서 2027년 보수 인상률 ${pctMin}~${pctMax}%를 권고했습니다. 정부·노동계 위원이 합의한 권고입니다.`,
    done: true,
  },
  {
    step: "2",
    title: `정부 예산안 ${pct}% — 9월 1일 국무회의`,
    desc: `2027년도 예산안에 공무원 보수 ${pct}% 인상이 담겼다고 보도됐습니다(2011년 5.1% 이후 최대). 호봉별 금액은 이 단계에서 정해지지 않습니다.`,
    done: true,
  },
  {
    step: "3",
    title: "국회 예산 의결 — 12월 2일 완료",
    desc: `총보수 ${pct}% 인상이 담긴 2027년 예산이 국회를 통과했습니다. 교원의 호봉별 금액은 공무원보수규정 별표 11로 정해집니다.`,
    done: true,
  },
  CONFIRMED
    ? {
        step: "4",
        title: "국무회의 의결·봉급표 공포 — 완료",
        desc: `2027년 교원 봉급표가 확정됐습니다(${CONFIRMED.basis}). 1~40호봉은 아래 전체표에 있습니다.`,
        done: true,
      }
    : {
        step: "4",
        title: APPROVED ? "국무회의 의결 완료 — 공포 전" : "국무회의 의결·봉급표 공포 — 연말~1월 초",
        desc: "개정 공무원보수규정이 공포되면 2027년 교원 봉급표가 확정됩니다. 2026년 표는 2025년 12월 30일 의결돼 2026년 1월 2일 공포됐습니다.",
        done: false,
      },
];

// 2026년 교원 봉급표 호봉별 인상률 (2025 → 2026, 인사혁신처 봉급표 원문 비교 — 테스트가 재계산)
const RAISE_2026_BY_STEP = [
  { range: "1~8호봉", rate: "6.6%" },
  { range: "9호봉", rate: "5.5%" },
  { range: "10~11호봉", rate: "5.4%" },
  { range: "12호봉", rate: "5.3%" },
  { range: "13~40호봉", rate: "3.5%" },
];

export default function TeacherPay2027Page() {
  return (
    <main className="min-h-screen bg-canvas pb-20 pt-28">
      <JsonLd
        data={[
          breadcrumbLd([
            { name: "홈", path: "/" },
            { name: "2027 교사 봉급표", path: "/teacher-pay-2027" },
          ]),
          faqLd(FAQ_ITEMS),
          articleLd({
            title: PAGE_TITLE,
            description: PAGE_DESCRIPTION,
            slug: "teacher-pay-2027",
            url: "/teacher-pay-2027",
            publishedDate: PUBLISHED,
            modifiedDate: MODIFIED,
          }),
          // datasetLd 는 확정표 입력 뒤에만 (예상치는 데이터셋이 아니다)
          ...(CONFIRMED
            ? [
                datasetLd({
                  name: "2027년 교육공무원(교원) 호봉표 데이터",
                  description:
                    "공무원보수규정 별표 11 기준 2027년 유·초·중등 교원 1~40호봉 전체 월 봉급액 데이터셋(공포된 봉급표 원문).",
                  url: "/teacher-pay-2027",
                  datePublished: CONFIRMED.checked,
                  dateModified: CONFIRMED.checked,
                  keywords: ["2027 교사 봉급표", "2027 교원 봉급표", "교사 호봉표 2027", "2027 교사 월급"],
                  citation: { name: SOURCE_LABEL, url: CONFIRMED.sourceUrl },
                  temporalCoverage: "2027",
                  license: CITATION_POLICY_URL,
                }),
              ]
            : []),
          speakableLd({ url: "/teacher-pay-2027", cssSelectors: [".faq-answer"] }),
        ]}
      />

      <div className="page-width">
        <div className="text-center mb-10">
          <p className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-electric-10 text-electric font-bold text-sm mb-6">
            <Calendar className="w-4 h-4" />
            {CONFIRMED ? `${finalPct}% 인상 · 공포 완료 · 확정표` : `${pct}% 인상 · ${APPROVED ? "의결" : "예산 통과"} · 예상표`}
          </p>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-navy mb-4">
            2027 교사 봉급표 <span className="text-electric">{CONFIRMED ? "확정" : "예상 월급"}</span>
          </h1>
          <PublishedMeta publishedDate={PUBLISHED} updatedDate={MODIFIED} className="mb-2" />
          {CONFIRMED ? (
            <p className="text-base sm:text-lg text-muted-blue leading-relaxed max-w-2xl mx-auto">
              {/* 머리글은 굵은 글씨·값 조각 없이 한 덩어리 — 웹 글꼴이 도착할 때의 화면 밀림(CLS)을 줄인다(2026-12-25) */}
              {`2027년 교원 봉급표가 확정됐습니다(공무원 보수 인상률 ${finalPct}%). 신규 교사 통상 시작인 ${START.label}은 월 ${fmt(START.pay2027)}원, 2026년보다 ${fmt(START.monthlyIncrease)}원 올랐습니다.`}
            </p>
          ) : (
            <p className="text-base sm:text-lg text-muted-blue leading-relaxed max-w-2xl mx-auto">
              {/* 머리글은 굵은 글씨·값 조각 없이 한 덩어리 — 웹 글꼴이 도착할 때의 화면 밀림(CLS)을 줄인다(2026-12-25) */}
              {`2027년 교사에게 적용되는 공무원 보수 인상률은 ${pct}%(${APPROVED ? "국무회의 의결" : "국회 통과 예산"})입니다. 봉급표는 공포로 확정됩니다. 2026년 봉급에 ${FACTOR}를 곱하면 신규 교사 통상 시작인 ${START.label}은 약 ${fmt(START.pay2027)}원, 수당·공제 전 예상치입니다.`}
            </p>
          )}
          {CONFIRMED ? (
            <p className="mt-6 inline-flex items-start gap-2 text-xs text-muted-blue px-4 py-2 bg-white rounded-xl border border-canvas-200 max-w-xl text-left">
              <FileText className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>
                공포된 <strong>2027년 교원 봉급표(별표 11)</strong> 금액입니다({CONFIRMED.basis}). 출처:{" "}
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
            {/* 대표 호봉 비교표 — 확정 뒤 전체표는 페이지 맨 끝 */}
            <section className="mt-10 mb-12 p-6 sm:p-8 bg-white rounded-3xl border border-canvas-200">
              <h2 className="text-xl font-black text-navy mb-2 flex items-center gap-2">
                <GraduationCap className="hidden sm:block w-5 h-5 text-electric" />
                2026 → 2027 교원 월 봉급 비교 (주요 호봉, {CONFIRMED ? "확정" : "예상"})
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
                caption="유·초·중등 교원 공통, 월 봉급(기본급), 단위: 원. 연차는 9호봉 임용·경력 가산이 없을 때의 대략값입니다."
                rows={ROWS}
                firstColumn="호봉"
                regionLabel={CONFIRMED ? "2027 교원 봉급 비교표 (가로 스크롤)" : "2027 교원 봉급 예상표 (가로 스크롤)"}
                confirmed={CONFIRMED !== null}
              />
              {CONFIRMED ? (
                <p className="text-xs text-faint-blue leading-6 mt-4">
                  ※ 2027년 1~40호봉 전체는{" "}
                  <Link href="/teacher-pay-2027#teacher-full-table" data-msy-module="pay-2027-next" className="text-electric font-bold hover:underline">
                    이 페이지 아래 전체표
                  </Link>
                  에 있습니다. 다른 직렬은{" "}
                  <Link href="/civil-servant-pay-2027" data-msy-module="pay-2027-next" className="text-electric font-bold hover:underline">
                    일반직
                  </Link>
                  ·
                  <Link href="/police-pay-2027" data-msy-module="pay-2027-next" className="text-electric font-bold hover:underline">
                    경찰
                  </Link>
                  ·
                  <Link href="/firefighter-pay-2027" data-msy-module="pay-2027-next" className="text-electric font-bold hover:underline">
                    소방
                  </Link>{" "}
                  2027 봉급표 페이지에서 볼 수 있습니다.
                </p>
              ) : (
                <p className="text-xs text-faint-blue leading-6 mt-4">
                  ※ 1~40호봉 확정 금액은{" "}
                  <Link href="/teacher-pay-2026#teacher-full-table" data-msy-module="pay-2027-next" className="text-electric font-bold hover:underline">
                    2026 교원 봉급표 전체
                  </Link>
                  에서 볼 수 있습니다. 다른 직렬 예상은{" "}
                  <Link href="/civil-servant-pay-2027" data-msy-module="pay-2027-next" className="text-electric font-bold hover:underline">
                    일반직
                  </Link>
                  ·
                  <Link href="/police-pay-2027" data-msy-module="pay-2027-next" className="text-electric font-bold hover:underline">
                    경찰
                  </Link>
                  ·
                  <Link href="/firefighter-pay-2027" data-msy-module="pay-2027-next" className="text-electric font-bold hover:underline">
                    소방
                  </Link>{" "}
                  2027 봉급표 페이지에 정리돼 있습니다.
                </p>
              )}
            </section>

            <CalcResultAd />

            {/* 확정 일정 · 2026 호봉별 인상률 · 수당 */}
            <section className="mt-10 mb-12">
              <h2 className="text-lg font-black text-navy mb-4">
                {CONFIRMED ? "2027 교원 봉급 확정 — 4단계 경과" : "2027 교원 봉급 확정까지 — 4단계 일정"}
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
                참고: 2026년 교원 봉급은 호봉마다 인상률이 달랐다
              </h2>
              <p className="text-sm leading-7 text-muted-blue">
                2026년 공무원 보수 공통 인상률은 3.5%였지만, 교원 봉급표는 저연차 구간이 더 많이 올랐습니다.
                인사혁신처가 공표한 2025년·2026년 봉급표를 호봉별로 비교한 결과입니다(소수 첫째 자리 반올림).
              </p>
              <ul className="mt-4 grid grid-cols-2 sm:grid-cols-5 gap-2">
                {RAISE_2026_BY_STEP.map((item) => (
                  <li key={item.range} className="p-3 bg-white rounded-xl border border-canvas-200 text-center">
                    <p className="text-xs font-bold text-faint-blue">{item.range}</p>
                    <p className="text-base font-black text-navy tabular-nums">+{item.rate}</p>
                  </li>
                ))}
              </ul>
              {CONFIRMED && RANGE ? (
                <p className="text-sm leading-7 text-muted-blue mt-4">
                  2027년 확정표를 같은 방법으로 2026년 표와 비교하면 호봉별 인상률은 {RANGE.text}입니다.{" "}
                  {START.label}은 {raisePct(START.base2026, START.pay2027)}%, 40호봉은{" "}
                  {raisePct(TOP.base2026, TOP.pay2027)}% 올랐습니다. 호봉별 금액은 아래 전체표에서 확인하세요.
                </p>
              ) : (
                <p className="text-sm leading-7 text-muted-blue mt-4">
                  위 예상표는 모든 호봉에 {FACTOR}를 똑같이 곱한 값입니다. 총보수 인상률과 각 호봉의 인상률은 다를 수
                  있고, 저연차 추가 인상이 더해지면 낮은 호봉의 확정액은 예상보다 클 수 있습니다. 최종 금액은 공포된
                  봉급표로 확인하세요.
                </p>
              )}

              <h2 className="text-lg font-black text-navy mt-10 mb-3">교원 수당은 봉급과 따로 정해진다</h2>
              <ul className="text-sm leading-7 text-muted-blue list-disc pl-5">
                <li>
                  <strong>정액 수당</strong> — 교직수당 월 {TEACHING}원, 담임수당 월 {HOMEROOM}원, 보직교사수당 월{" "}
                  {HEAD_TEACHER}원, 정액급식비 월 {MEAL}원(2026년 기준). 봉급 인상률이 자동으로 붙지 않습니다.
                </li>
                <li>
                  <strong>봉급 연동 수당</strong> — 명절휴가비(설·추석 각 월봉급의 60%)와 정근수당(1월·7월, 월봉급의
                  10~50%)은 봉급이 오르면 함께 늘어납니다. 예: {START.label} 명절휴가비 1회분은 2026년{" "}
                  {fmt(holidayBonus(START.base2026))}원 →{" "}
                  {CONFIRMED
                    ? `2027년 ${fmt(holidayBonus(START.pay2027))}원.`
                    : `2027년 약 ${fmt(holidayBonus(START.pay2027))}원(예상).`}
                </li>
                {ALLOWANCE_2027_CONFIRMED ? (
                  <li>
                    <strong>2027년 개정</strong> — 시간외근무수당 단가의 기준이 기준호봉 봉급액의 55%에서 60%로
                    올랐습니다. 위 정액 수당은 2026년과 같습니다.
                  </li>
                ) : (
                  <li>
                    <strong>개정안</strong> — 인사혁신처가 2026년 12월 22일 예고한{" "}
                    <a href={ALLOWANCE_DRAFT_NOTICE_URL} className="font-bold text-electric hover:underline" target="_blank" rel="noopener noreferrer">
                      수당규정 개정안
                    </a>
                    은 시간외근무수당 단가의 기준을 기준호봉 봉급액의 55%에서 60%로 올리는 내용을 담았습니다. 위 정액
                    수당을 바꾸는 내용은 없습니다. 최종 내용은 공포된 규정으로 확인하세요.
                  </li>
                )}
              </ul>
            </section>

            <InArticleAd />

            {/* CTA — mt-8: 위 광고 바깥 여백과 병합돼 광고 아래 32px(2026 봉급표 쪽과 같은 간격) */}
            <section className="mt-8 mb-12 grid grid-cols-1 md:grid-cols-3 gap-4">
              <Link
                href="/teacher-pay-2026#teacher-full-table"
                data-msy-module="pay-2027-next"
                className="block p-6 bg-electric rounded-3xl text-white hover:bg-blue-600 transition-colors"
              >
                <FileText className="w-8 h-8 opacity-70 mb-3" />
                <h3 className="text-lg font-black mb-2">2026 교원 봉급표 전체</h3>
                <p className="text-sm opacity-90">{CONFIRMED ? "2026년 1~40호봉 금액과 비교" : "2026년 1~40호봉 확정 금액"}</p>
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
                href="/job/elementary-teacher"
                data-msy-module="pay-2027-next"
                className="block p-6 bg-white border border-canvas-200 rounded-3xl text-navy hover:border-electric transition-colors"
              >
                <FileText className="w-8 h-8 text-electric mb-3" />
                <h3 className="text-lg font-black mb-2">초등교사 연봉 정보</h3>
                <p className="text-sm text-muted-blue">임용·커리어별 연봉 흐름</p>
              </Link>
            </section>

            <GuideMidAd />

            {/* FAQ */}
            <section className="mt-10 mb-12">
              <h2 className="text-xl font-black text-navy mb-6">2027 교사 봉급 자주 묻는 질문</h2>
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

            <RelatedCalculators currentPath="/teacher-pay-2027" />

            <div className="mt-8">
              <ShareButtons
                title={
                  CONFIRMED
                    ? `2027 교사 봉급표 확정 — ${finalPct}% 인상, 교원 호봉별 월급`
                    : `2027 교사 봉급표 예상 — ${pct}% 인상, 교원 호봉별 월급`
                }
                description={
                  CONFIRMED
                    ? `9호봉 월 ${fmt(START.pay2027)}원(2026년 대비 +${fmt(START.monthlyIncrease)}원). 공포된 2027년 봉급표 기준입니다.`
                    : `9호봉 약 ${fmt(START.pay2027)}원(예상). 2026년 봉급에 ${FACTOR}를 곱한 값이며 확정 봉급표가 아닙니다.`
                }
              />
            </div>
          </div>

          <aside className="hidden lg:block lg:sticky lg:top-24 space-y-6 self-start" aria-label="추천·광고">
            <SidebarAd />
            <PaySiblingLinks current="/teacher-pay-2027" />
            <CoupangBanner size="skyscraper" showDisclosure={false} />
          </aside>
        </div>

        {/* 2027 확정 전체표 — PAY_FULL_2027 입력 뒤에만. 모든 광고(사이드바 포함)·공유 버튼 아래 페이지 맨 끝 */}
        {CONFIRMED && (
          <section
            id="teacher-full-table"
            aria-labelledby="teacher-full-table-title"
            className="scroll-mt-24 mt-12 p-6 sm:p-8 bg-white rounded-3xl border border-canvas-200"
          >
            <h2 id="teacher-full-table-title" className="text-xl font-black text-navy mb-2">
              2027 교원 봉급표 전체 (1~40호봉)
            </h2>
            <p className="text-xs text-faint-blue leading-6 mb-5">
              단위: 원(월 봉급액) · 유치원·초·중·고 교원 공통 · 출처:{" "}
              <a
                href={CONFIRMED.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-electric font-bold hover:underline"
              >
                {SOURCE_LABEL}
              </a>
              (공무원보수규정 별표 11) · 확인일 {CONFIRMED.checked}
            </p>
            <div className="grid gap-6 md:grid-cols-2">
              <PayStepTable
                caption="1~20호봉"
                columns={["월 봉급액"]}
                rows={CONFIRMED.teacher.filter(([h]) => h <= 20)}
                regionLabel="2027 교원 봉급표 1~20호봉"
              />
              <PayStepTable
                caption="21~40호봉"
                columns={["월 봉급액"]}
                rows={CONFIRMED.teacher.filter(([h]) => h > 20)}
                regionLabel="2027 교원 봉급표 21~40호봉"
              />
            </div>
            <p className="text-xs text-faint-blue leading-6 mt-4">
              ※ 봉급표 금액은 수당을 뺀 기본급입니다.{" "}
              {CONFIRMED.longServiceAdd
                ? `40호봉 뒤에는 근속가봉 1회 ${fmt(CONFIRMED.longServiceAdd)}원을 최대 10번 더합니다(보수규정 제30조의2).`
                : "40호봉 뒤에는 근속가봉을 최대 10번 더합니다. 2026년에는 1회 81,000원이었습니다(보수규정 제30조의2)."}{" "}
              2026년 금액은{" "}
              <Link href="/teacher-pay-2026#teacher-full-table" data-msy-module="pay-2027-next" className="text-electric font-bold hover:underline">
                2026 교원 봉급표 전체
              </Link>
              에서 비교할 수 있습니다.
            </p>
          </section>
        )}

        {/* 세후 표·1월과 2월 입금액·신규 교사 첫 월급·기간제 교사 (2026-12-26) — 모든 광고 아래 페이지 맨 끝 */}
        <PaySections />

        {/* 계급별 월급 쪽으로 가는 표 (2026-12-26) — 모든 광고 아래 맨 끝 */}
        <RankPayLinks family="teacher" className="mt-12" />
      </div>
    </main>
  );
}
