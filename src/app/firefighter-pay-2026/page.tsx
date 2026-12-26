// src/app/firefighter-pay-2026/page.tsx
// 2026 소방 봉급표 — "소방공무원 봉급표"·"소방사 월급" 수요 (2026-08-30 승인 배치 ⑤).
// 데이터: civilServantPay.ts POLICE_RANK_ROWS_2026 (별표 10 경찰·소방 통합표).
// 광고: civil-servant-pay-2026 표준 배치 복제 (운영자 승인 2026-08-30).
// ★ 갱신 체크포인트: 매년 12월 말 국무회의 의결 시 봉급표·수당 갱신.
// 네이버 저CTR 정렬 (2026-09-25, 감사 배치 B20): 네이버 노출 23,558·CTR 2.1%.
//   title·description(=og·twitter)·H1을 '소방공무원 봉급표 2026' 검색어 형태로 맞추고 리드 첫 문장이
//   소방사 1호봉·소방경 1호봉 월 봉급을 바로 답하게 제자리 교체(글자 수 이전 수준, 광고 위 블록
//   추가 없음 — payTableSnippets.test.ts 가드). 수치 재확인: 인사혁신처 2026 봉급표(2026-09-25).
//   H1 은 사이트 폰트 실측(뷰포트 300~1400px 1px 단위)으로 이전 H1 보다 어느 폭에서도 줄 수가 늘지
//   않는 '계급별 월급'으로 확정 — '소방사~소방경 월급'을 유지하면 768~897px·483~560px·320px 이하에서
//   한 줄 늘어 HomeTopAd 를 36~48px 밀어 기각(리뷰 2026-09-25).
// 소방사~소방정감 전 호봉 전체표 (RL-12, 2026-11-15 — 10월 917e628f7 재구현, 운영자 2026-11-13 질문 2 승인):
//   FAQ 뒤 본문 칼럼 마지막 광고(쿠팡 배너) 아래 기본 접힘 상자(#fire-full-table, open 금지). 광고 위 요약표·메타·리드·광고
//   컴포넌트 순서는 그대로. 데이터는 payTablesFull2026.ts(경찰과 같은 별표 10, 법제처 재대조 2026-11-15).
//   가드: src/lib/__tests__/payTablesFull2026.test.ts. ★ D+28 관찰은 경찰 페이지 머리 주석 참고(같은 표 두 페이지).

import type { Metadata } from "next";
import Link from "@/components/AppLink";
import { Flame, Calendar, Calculator, FileText, ArrowRight } from "lucide-react";
import { buildPageMetadata } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import PublishedMeta from "@/components/PublishedMeta";
import { breadcrumbLd, faqLd, articleLd, datasetLd, speakableLd } from "@/lib/structuredData";
import { CITATION_POLICY_URL } from "@/lib/citationPolicy";
import RelatedCalculators from "@/components/RelatedCalculators";
import {
  CIVIL_DISPATCH_DAILY_CAP_2026,
  CIVIL_DISPATCH_PER_CASE_2026,
  CIVIL_HAZARD_ALLOWANCE_2026,
  CIVIL_MEAL_ALLOWANCE_2026,
  CIVIL_POSITION_ALLOWANCE_2026,
  CIVIL_POSITION_ALLOWANCE_POLICE_FIRE_UPPER_2026,
  CIVIL_SPECIAL_DUTY_CROWD_DISASTER_2026,
  PAY_PAGE_ALLOWANCE_SOURCE_2026,
} from "@/lib/civilServantAllowances2026";
import { InArticleAd, HomeTopAd, CalcResultAd, GuideMidAd, SidebarAd } from "@/components/AdPlacement";
import CoupangBanner from "@/components/CoupangBanner";
import ShareButtons from "@/components/ShareButtons";
import PoliceFireRankTable from "@/components/PoliceFireRankTable";
import { HAZARD_ALLOWANCE_2026, POLICE_RANK_ROWS_2026 } from "@/lib/civilServantPay";
import CitationCopyButton from "@/components/CitationCopyButton";
import PayStepTable from "@/components/PayStepTable";
import {
  POLICE_FIRE_PAY_FULL_2026,
  POLICE_FIRE_RANKS_FULL,
  PAY_FULL_2026_CHECKED,
  pickPayColumns,
} from "@/lib/payTablesFull2026";
import { PAY_2027_CONFIRMED } from "@/lib/payTablesFull2027";
import { ALLOWANCE_DECREE_2027 } from "@/lib/civilServantAllowances2027";

const fmt = (n: number) => n.toLocaleString("ko-KR");

// 맨 아래 접힌 상자 전용 — 하위 5계급(소방사~소방경)·상위 5계급(소방령~소방정감) 두 표로 나눠 모바일 가로 스크롤을 줄인다
const FIRE_LABELS = POLICE_FIRE_RANKS_FULL.map((r) => r.fire);
const FULL_LOWER = pickPayColumns(POLICE_FIRE_PAY_FULL_2026, 0, 5);
const FULL_UPPER = pickPayColumns(POLICE_FIRE_PAY_FULL_2026, 5, 10);
// 공무원보수규정 [별표 10] 경찰공무원ㆍ소방공무원 및 의무경찰 등의 봉급표 — 법제처 국가법령정보센터 별표 링크(현행)
const LAW_ANNEX_10_URL = `https://www.law.go.kr/LSW/lsBylInfoPLinkR.do?lsNm=${encodeURIComponent("공무원보수규정")}&bylNo=0010&bylBrNo=00&bylCls=BE&bylEfYdYn=Y`;

// 리드·메타 공용 — 별표 10 1호봉 행: [호봉, 소방사, 소방교, 소방장, 소방위, 소방경]
const FIRST_STEP = POLICE_RANK_ROWS_2026[0];
const ENTRY_PAY = FIRST_STEP[1]; // 소방사 1호봉
const CAPTAIN_PAY = FIRST_STEP[5]; // 소방경 1호봉
const FIREFIGHTER_STEP_5_PAY = POLICE_RANK_ROWS_2026[4][1];
const SENIOR_FIREFIGHTER_STEP_4_PAY = POLICE_RANK_ROWS_2026[3][2];

// 이전(2026-08-30~09-24) title: "2026 소방공무원 봉급표 — 소방사~소방경 계급·호봉별 월급"
// 이전(B20 정렬, 2026-09-25 감사 배치) title: "2026 소방공무원 봉급표 — 소방사 213만원부터 계급별 월급"
// 2026-11 (CTR-4): title·description 에 검색어 '소방관 월급'을 넣음 — 접두 '2026 소방공무원 봉급표'·H1·리드는 그대로.
const PAGE_TITLE = `2026 소방공무원 봉급표 — 소방관 월급, 소방사 ${Math.floor(ENTRY_PAY / 10000)}만원부터`;
const PAGE_DESCRIPTION = `2026년 소방관 월급을 소방사부터 소방정감까지 계급과 호봉별로 확인하세요. 소방사 1호봉 기본급은 월 ${fmt(ENTRY_PAY)}원이며, 위험근무수당과 출동가산금의 지급 기준도 볼 수 있습니다.`;
const MODIFIED = "2026-12-25";

export const metadata: Metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: "/firefighter-pay-2026",
  ogType: "article",
  publishedTime: "2026-08-30",
  modifiedTime: MODIFIED,
  keywords: [
    "소방공무원 봉급표 2026",
    "2026 소방공무원 봉급표",
    "소방 봉급표 2026",
    "소방공무원 월급",
    "소방 월급",
    "소방사 월급",
    "소방사 초임",
    "소방관 월급",
    "소방 봉급표",
    "소방공무원 연봉",
  ],
});

const FAQ_ITEMS = [
  {
    question: "2026년 소방사 첫 월급은 얼마인가요?",
    answer:
      "소방사 1호봉 월 봉급은 2,133,000원으로 순경·일반직 9급 1호봉과 같습니다(저연차 추가 인상 6.6% 반영). 여기에 정액급식비(월 16만원)·직급보조비·위험근무수당(월 8만원)·화재진화 출동가산금과 교대근무 초과근무수당이 더해지므로 실제 세전 보수는 봉급표보다 큽니다.",
  },
  {
    question: "소방 봉급표는 경찰과 같나요?",
    answer:
      "네. 공무원보수규정 별표 10은 '경찰공무원·소방공무원' 단일 통합 봉급표입니다. 소방사=순경, 소방교=경장, 소방장=경사, 소방위=경위, 소방경=경감으로 1:1 대응하며 금액이 같습니다. 차이는 직렬별 수당(화재진화·구조구급 출동 수당 등)에서 생깁니다.",
  },
  {
    question: "봉급표 금액이 실수령액인가요?",
    answer:
      "아닙니다. 봉급표는 기본급만 표시합니다. 실제 보수는 봉급 + 정액급식비·직급보조비·위험근무수당·출동가산금·초과근무수당·명절휴가비(설·추석 각 월봉급의 60%)를 더한 뒤 공무원연금 기여금·건강보험·소득세를 공제한 금액입니다. 24시간 교대근무 특성상 초과근무수당 비중이 커서 실수령 편차가 큽니다.",
  },
  {
    question: "소방공무원 위험근무수당은 얼마인가요?",
    answer:
      "2026년 위험근무수당은 월 80,000원으로 전년 7만원에서 인상됐고, 화재진화·구조구급 출동가산금의 일 상한도 3만원에서 4만원으로 올랐습니다(2026년 공무원수당규정 개정).",
  },
  {
    question: "소방사 5호봉이 소방교로 승진하면 월 기본급은 얼마인가요?",
    answer:
      `승진일에 먼저 승급할 사유가 없다면 소방사 5호봉(월 ${fmt(FIREFIGHTER_STEP_5_PAY)}원)에서 소방교 4호봉(월 ${fmt(SENIOR_FIREFIGHTER_STEP_4_PAY)}원)이 되어 월 기본급이 ${fmt(SENIOR_FIREFIGHTER_STEP_4_PAY - FIREFIGHTER_STEP_5_PAY)}원 오릅니다. 공무원보수규정 제11조와 별표 28에 따라, 승진 전 호봉에 반영되지 않은 기간이 승진일 기준 12개월 이상이면 먼저 승급한 뒤 새 호봉을 정합니다.`,
    source: { label: "공무원보수규정 제11조", href: "https://www.law.go.kr/lsLinkCommonInfo.do?lsJoLnkSeq=1020964141" },
  },
];

// 2026 소방 수당 한눈에 (RL-12 T14b, 10월 b2cdf929d PT-08 재구현) — 본문 칼럼 맨 끝(마지막 광고 아래) 표. 숫자는 전부 정본 상수.
// 경찰 페이지와 같은 틀을 복제하지 않도록 소방은 '현장 출동 수당 → 계급별 직급보조비' 순서, 화재·구조 중심 문장으로 쓴다.
const FIRE_DUTY_ROWS: { name: string; amount: string; note: string }[] = [
  {
    name: "화재진화·구조구급 출동가산금",
    amount: `1일 상한 ${fmt(CIVIL_DISPATCH_DAILY_CAP_2026)}원`,
    // 별표 11 바목 11) (4)(나)·(다): 구조·구급은 1일 누적 3회 초과 출동 1회당, 화재진화는 출동일수마다 4,000원, 합계 1일 40,000원 한도
    note: `구조·구급은 하루 3회를 넘는 출동 1회당, 화재진화는 출동한 날마다 ${fmt(CIVIL_DISPATCH_PER_CASE_2026)}원 — 2026년 상한 3만원에서 4만원으로 인상`,
  },
  {
    name: "위험근무수당",
    amount: `월 ${fmt(CIVIL_HAZARD_ALLOWANCE_2026.gap + CIVIL_HAZARD_ALLOWANCE_2026.surcharge)}원`,
    note: `갑종 월 ${fmt(CIVIL_HAZARD_ALLOWANCE_2026.gap)}원 + 현장 가산금 ${fmt(CIVIL_HAZARD_ALLOWANCE_2026.surcharge)}원(별표 9 비고 해당 직무). 직무에 따라 을종 월 ${fmt(CIVIL_HAZARD_ALLOWANCE_2026.eul)}원·병종 월 ${fmt(CIVIL_HAZARD_ALLOWANCE_2026.byeong)}원`,
  },
  {
    name: "특수업무수당",
    amount: `월 ${fmt(CIVIL_SPECIAL_DUTY_CROWD_DISASTER_2026)}원 이하`,
    note: "2026년 신설 — 재난 때 긴급구조통제단 운영을 상시 맡는 소방청 소속 공무원",
  },
  { name: "정액급식비", amount: `월 ${fmt(CIVIL_MEAL_ALLOWANCE_2026)}원`, note: "공무원 공통" },
];
const FIRE_POSITION_ROWS: { name: string; amount: string }[] = [
  { name: "소방사·소방교", amount: `월 ${fmt(CIVIL_POSITION_ALLOWANCE_2026.policeFire[0])}원` },
  { name: "소방장", amount: `월 ${fmt(CIVIL_POSITION_ALLOWANCE_2026.policeFire[2])}원` },
  { name: "소방위·소방경", amount: `월 ${fmt(CIVIL_POSITION_ALLOWANCE_2026.policeFire[3])}원` },
  { name: "소방령", amount: `월 ${fmt(CIVIL_POSITION_ALLOWANCE_POLICE_FIRE_UPPER_2026[0])}원` },
  { name: "소방정", amount: `월 ${fmt(CIVIL_POSITION_ALLOWANCE_POLICE_FIRE_UPPER_2026[1])}원` },
  { name: "소방준감", amount: `월 ${fmt(CIVIL_POSITION_ALLOWANCE_POLICE_FIRE_UPPER_2026[2])}원` },
  { name: "소방감", amount: `월 ${fmt(CIVIL_POSITION_ALLOWANCE_POLICE_FIRE_UPPER_2026[3])}원` },
  { name: "소방정감", amount: `월 ${fmt(CIVIL_POSITION_ALLOWANCE_POLICE_FIRE_UPPER_2026[4])}원` },
];

export default function FirefighterPay2026Page() {
  return (
    <main className="min-h-screen bg-canvas pb-20 pt-28">
      <JsonLd
        data={[
          breadcrumbLd([
            { name: "홈", path: "/" },
            { name: "소방 봉급표 2026", path: "/firefighter-pay-2026" },
          ]),
          faqLd(FAQ_ITEMS),
          articleLd({
            title: PAGE_TITLE,
            description: PAGE_DESCRIPTION,
            slug: "firefighter-pay-2026",
            url: "/firefighter-pay-2026",
            publishedDate: "2026-08-30",
            modifiedDate: MODIFIED,
          }),
          datasetLd({
            name: "2026년 소방공무원 봉급표 데이터 (소방사~소방정감 전 호봉)",
            description:
              "공무원보수규정 별표 10 기준 2026년 소방공무원 계급별(소방사~소방정감)·호봉별 전체 월 봉급액 데이터셋(인사혁신처 2026 봉급표 원문, 1~5호봉 요약표 포함).",
            url: "/firefighter-pay-2026",
            datePublished: "2026-08-30",
            dateModified: "2026-11-15",
            keywords: ["소방공무원 봉급표", "소방사 월급", "소방관 월급", "소방 봉급표"],
            // 사이트 인용 정책 URL — 페이지 인용 복사 상자('출처 표기 시 자유 인용')와 같은 정책 (G3, 2026-11-01)
            license: CITATION_POLICY_URL,
          }),
          speakableLd({ url: "/firefighter-pay-2026", cssSelectors: [".faq-answer"] }),
        ]}
      />

      <div className="page-width">
        <div className="text-center mb-10">
          <p className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-electric-10 text-electric font-bold text-sm mb-6">
            <Calendar className="w-4 h-4" />
            공무원보수규정 별표 10 · 2026-01-01 시행
          </p>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-navy mb-4">
            2026 소방공무원 봉급표 <span className="text-electric">계급별 월급</span>
          </h1>
          <PublishedMeta publishedDate="2026-08-30" updatedDate={MODIFIED} className="mb-2" />
          {/* 첫 답변(광고 위) — 제자리 교체만, 글자 수는 이전 리드 수준 유지 (B20 2026-09-25) */}
          <p className="text-base sm:text-lg text-muted-blue leading-relaxed max-w-2xl mx-auto">
            <strong>소방사 1호봉 월 봉급은 {fmt(ENTRY_PAY)}원</strong>(저연차 6.6% 인상 반영)으로
            순경·9급과 같습니다. 소방경 1호봉은 {fmt(CAPTAIN_PAY)}원이며 위험근무수당 등 수당은 별도입니다.
          </p>
          <p className="mt-6 inline-block text-xs text-canvas-700 px-4 py-2 bg-canvas-100 rounded-xl border border-canvas-200">
            📚 공식 출처:{" "}
            <a
              href="https://www.mpm.go.kr/mpm/info/resultPay/bizSalary/2026/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-electric font-bold hover:underline"
            >
              인사혁신처 2026년 공무원 봉급표
            </a>{" "}
            · 법제처 공무원수당규정
          </p>
        </div>

        <HomeTopAd />

        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-10 xl:gap-14">
          <div className="min-w-0 max-w-3xl mx-auto lg:mx-0 w-full">
            {/* 봉급표 */}
            <section className="mt-10 mb-12 p-6 sm:p-8 bg-white rounded-3xl border border-canvas-200">
              <h2 className="text-xl font-black text-navy mb-2 flex items-center gap-2">
                <Flame className="w-5 h-5 text-electric" />
                2026 소방공무원 봉급표 (소방사~소방경, 1~5호봉)
              </h2>
              <p className="text-xs text-faint-blue mb-5">
                단위: 원(월 봉급액) · 출처: 공무원보수규정 별표 10 (경찰·소방 통합표)
              </p>
              <PoliceFireRankTable variant="fire" />
              <p className="text-xs text-faint-blue mt-4">
                <a href="#fire-pay-steps" className="text-electric font-bold underline">
                  소방사~소방정감 전 호봉표 보기
                </a>{" · "}
                <Link href="/police-pay-2026" className="text-electric font-bold hover:underline">
                  경찰 계급별 봉급표
                </Link>
              </p>
            </section>

            <CalcResultAd />

            {/* 수당 해설 */}
            <section className="mt-10 mb-12 prose prose-slate">
              <h2 className="text-lg font-black text-navy mb-3">봉급 위에 얹히는 소방 수당</h2>
              <ul className="text-sm leading-7 text-muted-blue list-disc pl-5">
                <li>
                  <strong>위험근무수당</strong> — 월 {HAZARD_ALLOWANCE_2026.toLocaleString("ko-KR")}원 (2026년 7만→8만원 인상)
                </li>
                <li>
                  <strong>화재진화·구조구급 출동가산금</strong> — 일 상한 4만원 (2026년 3만→4만원 인상)
                </li>
                <li>
                  <strong>정액급식비</strong> 월 16만원 · <strong>직급보조비</strong> ·{" "}
                  <strong>명절휴가비</strong> 설·추석 각 월봉급의 60%
                </li>
                <li>
                  <strong>초과근무수당</strong> — 24시간 교대근무 특성상 실수령 편차의 핵심
                </li>
              </ul>
              <p className="text-sm leading-7 text-muted-blue mt-4">
                수당까지 합친 소방사 초임의 세전 보수는 일반직 9급 초임(연 3,428만원)보다 높은
                편입니다. 세후 실수령은{" "}
                <Link href="/calc/civil-servant-net-pay#fire" data-msy-module="pay-full-next" className="text-electric font-bold hover:underline">
                  소방공무원 실수령액 계산기
                </Link>
                에서, 소방관 커리어별 연봉 흐름은{" "}
                <Link href="/job/firefighter" data-msy-module="pay-full-next" className="text-electric font-bold hover:underline">
                  소방공무원 연봉 페이지
                </Link>
                에서 확인하세요.
              </p>
            </section>

            <InArticleAd />

            {/* CTA — mt-8: 위 광고 바깥 여백(24px)과 병합돼 광고 아래 32px(2026-10-05 운영자 승인 #5, 광고 아래만) */}
            <section className="mt-8 mb-12 grid grid-cols-1 md:grid-cols-3 gap-4">
              <Link
                href="/civil-servant-pay-2026"
                className="block p-6 bg-electric rounded-3xl text-white hover:bg-blue-600 transition-colors"
              >
                <Calculator className="w-8 h-8 opacity-70 mb-3" />
                <h3 className="text-lg font-black mb-2">공무원 봉급표 2026</h3>
                <p className="text-sm opacity-90">일반직 9~5급 호봉별 월급</p>
              </Link>
              <Link
                href="/job/firefighter"
                data-msy-module="pay-full-next"
                className="block p-6 bg-white border border-canvas-200 rounded-3xl text-navy hover:border-electric transition-colors"
              >
                <FileText className="w-8 h-8 text-electric mb-3" />
                <h3 className="text-lg font-black mb-2">소방공무원 연봉 정보</h3>
                <p className="text-sm text-muted-blue">계급·연차별 연봉 흐름</p>
              </Link>
              <Link
                href="/police-pay-2026"
                className="block p-6 bg-white border border-canvas-200 rounded-3xl text-navy hover:border-electric transition-colors"
              >
                <FileText className="w-8 h-8 text-electric mb-3" />
                <h3 className="text-lg font-black mb-2">경찰 봉급표 2026</h3>
                <p className="text-sm text-muted-blue">순경~경감 동일표</p>
              </Link>
            </section>

            <GuideMidAd />

            {/* FAQ */}
            <section className="mt-10 mb-12">
              <h2 className="text-xl font-black text-navy mb-6">소방 월급 자주 묻는 질문</h2>
              <div className="space-y-3">
                {FAQ_ITEMS.map((item) => (
                  <details
                    key={item.question}
                    className="group p-5 bg-white rounded-2xl border border-canvas-200"
                  >
                    <summary className="flex items-center justify-between cursor-pointer text-sm font-bold text-navy">
                      {item.question}
                      <ArrowRight className="w-4 h-4 text-electric transition-transform group-open:rotate-90" />
                    </summary>
                    <p className="faq-answer mt-3 text-sm text-muted-blue leading-relaxed">
                      {item.answer}
                    </p>
                    {item.source && (
                      <a href={item.source.href} className="mt-2 inline-block text-sm text-electric underline">
                        {item.source.label}
                      </a>
                    )}
                  </details>
                ))}
              </div>
            </section>

            <CoupangBanner responsive={{ mobile: "mobile-banner", desktop: "leaderboard" }} />

            {/* 소방사~소방정감 전 호봉 전체표 — FAQ 뒤 마지막 본문 광고(위 쿠팡 배너) 아래, 기본 접힘(open 금지)
                (RL-12, 운영자 승인 2026-11-13 질문 2). 광고 위·광고 사이에는 넣지 않는다.
                데이터: POLICE_FIRE_PAY_FULL_2026 (payTablesFull2026.ts). 출처: 공무원보수규정 [별표 10] · 인사혁신처 2026년 공무원 봉급표 */}
            <details
              id="fire-full-table"
              className="group scroll-mt-24 mt-10 mb-12 bg-white rounded-3xl border border-canvas-200"
            >
              <summary className="flex items-center justify-between gap-3 cursor-pointer p-5 sm:px-8 sm:py-6 text-base font-black text-navy">
                소방사~소방정감 전 호봉 보기
                <ArrowRight className="w-4 h-4 shrink-0 text-electric transition-transform group-open:rotate-90" />
              </summary>
              <div id="fire-pay-steps" tabIndex={-1} className="scroll-mt-24 px-5 pb-6 sm:px-8 sm:pb-8">
                <p className="text-xs text-faint-blue leading-6 mb-5">
                  2026 소방공무원 봉급표 전체 · 경찰공무원 공통 · 단위: 원(월 봉급액) · &lsquo;–&rsquo;는 해당 계급에 없는 호봉
                </p>
                <div className="space-y-8">
                  <PayStepTable
                    caption="소방사~소방경 (1~32호봉)"
                    columns={FIRE_LABELS.slice(0, 5)}
                    rows={FULL_LOWER}
                    regionLabel="소방 봉급표 소방사~소방경 전체 (가로 스크롤)"
                    minWidthClass="min-w-[520px]"
                  />
                  <PayStepTable
                    caption="소방령~소방정감 (1~30호봉)"
                    columns={FIRE_LABELS.slice(5, 10)}
                    rows={FULL_UPPER}
                    regionLabel="소방 봉급표 소방령~소방정감 전체 (가로 스크롤)"
                    minWidthClass="min-w-[520px]"
                  />
                </div>
                <p className="text-xs text-faint-blue leading-6 mt-4">
                  ※ 봉급표 금액은 위험근무수당·출동가산금·초과근무수당 등 수당을 뺀 기본급입니다. 출처:{" "}
                  <a
                    href={LAW_ANNEX_10_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-electric font-bold hover:underline"
                  >
                    공무원보수규정 [별표 10]
                  </a>{" "}
                  · 인사혁신처 2026년 공무원 봉급표(확인일 {PAY_FULL_2026_CHECKED}). 같은 표를 경찰 계급으로 보려면{" "}
                  <Link href="/police-pay-2026#police-full-table" data-msy-module="pay-full-next" className="text-electric font-bold hover:underline">
                    경찰 봉급표 전체
                  </Link>
                  , 2027년 금액은{" "}
                  <Link href="/firefighter-pay-2027" data-msy-module="pay-full-next" className="text-electric font-bold hover:underline">
                    {PAY_2027_CONFIRMED ? "2027 소방공무원 봉급표" : "2027 소방공무원 봉급표 예상"}
                  </Link>
                  에서 확인하세요.
                </p>
              </div>
            </details>

            <RelatedCalculators currentPath="/firefighter-pay-2026" />

            {/* 인용 복사 — R2 B4 (운영자 승인 2026-08-31): 데이터 변수 기반 빌드타임 생성 */}
            <div className="mt-8">
              <CitationCopyButton
                quote={`2026년 소방사 1호봉 월 봉급은 ${POLICE_RANK_ROWS_2026[0][1].toLocaleString("ko-KR")}원으로 일반직 9급 1호봉과 같으며, 여기에 위험근무수당 월 ${HAZARD_ALLOWANCE_2026.toLocaleString("ko-KR")}원 등 직렬 수당이 더해진다 — 공무원보수규정 별표 10 기준.`}
                path="/firefighter-pay-2026"
                quoteId="firefighter-first-step-pay"
                sourceLabel="소방관 봉급표"
              />
            </div>

            <div className="mt-8">
              <ShareButtons
                title="2026 소방공무원 봉급표 — 소방사~소방경 월급"
                description="소방사 1호봉 213만원부터, 위험근무수당·출동가산금 구조 총정리"
              />
            </div>
            {/* 세후 월급 계산기 역링크 — 광고 아래 마지막 줄 (2026-09-27) */}
            <p className="mt-8 text-sm text-muted-blue dark:text-canvas-300">
              위험근무수당·공무원연금 기여금을 반영한 소방관 세후 월급은{" "}
              <Link href="/calc/civil-servant-net-pay#fire" className="font-bold text-electric hover:underline">
                소방관 실수령액 계산기
              </Link>
              에서 호봉별로 바로 계산할 수 있습니다.
            </p>

            {/* 2026 소방 수당 한눈에 (RL-12 T14b, 운영자 승인 2026-11-13 질문 2) — 본문 칼럼 맨 끝, 마지막 광고 아래·사이드바 앞 */}
            <section id="fire-allowances" className="mt-10 mb-12 p-6 sm:p-8 bg-white rounded-3xl border border-canvas-200">
              <h2 className="text-xl font-black text-navy mb-2">2026 소방 수당 한눈에 — 출동 수당과 계급별 직급보조비</h2>
              <p className="text-sm leading-7 text-muted-blue mb-5">
                화재진압·구조·구급 현장에 24시간 교대로 나서는 소방공무원 보수에는 봉급 외에 출동가산금과
                위험근무수당 같은 현장 수당이 붙고, 계급에 따라 직급보조비가 달라집니다.
              </p>
              <div className="overflow-x-auto">
                <table className="ms-tight-table w-full text-sm min-w-[280px]">
                  <thead>
                    <tr className="border-b-2 border-canvas-200 text-navy">
                      <th scope="col" className="py-3 px-2 text-left font-black">수당</th>
                      <th scope="col" className="py-3 px-2 text-right font-black">금액</th>
                      <th scope="col" className="py-3 px-2 text-left font-black pl-6">대상·비고</th>
                    </tr>
                  </thead>
                  <tbody>
                    {FIRE_DUTY_ROWS.map((row) => (
                      <tr key={row.name} className="border-b border-canvas-100">
                        <td className="py-2.5 px-2 font-bold text-navy">{row.name}</td>
                        <td className="py-2.5 px-2 text-right text-muted-blue tabular-nums">{row.amount}</td>
                        <td className="py-2.5 px-2 pl-6 text-xs text-faint-blue">{row.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <h3 className="text-lg font-black text-navy mt-8 mb-3">계급별 직급보조비</h3>
              <div className="overflow-x-auto">
                <table className="ms-tight-table w-full text-sm min-w-[280px]">
                  <thead>
                    <tr className="border-b-2 border-canvas-200 text-navy">
                      <th scope="col" className="py-3 px-2 text-left font-black">계급</th>
                      <th scope="col" className="py-3 px-2 text-right font-black">직급보조비</th>
                    </tr>
                  </thead>
                  <tbody>
                    {FIRE_POSITION_ROWS.map((row) => (
                      <tr key={row.name} className="border-b border-canvas-100">
                        <td className="py-2.5 px-2 font-bold text-navy">{row.name}</td>
                        <td className="py-2.5 px-2 text-right text-muted-blue tabular-nums">{row.amount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {/* 인사혁신처 공고 제2026-671호 첨부 개정안: 별표 9 비고 가산금 20,000→30,000원, 별표 11 제3호 바목 11) 80,000→120,000원 */}
              {ALLOWANCE_DECREE_2027 ? (
                <p className="text-sm leading-7 text-muted-blue mt-6">
                  {`2027년 1월 1일 이후 지급분부터 인명구조·화재진화수당은 월 8만원에서 12만원으로, 위험근무수당 가산금은 월 2만원에서 3만원으로 올랐습니다(${ALLOWANCE_DECREE_2027.basis}). 위 표는 2026년 금액입니다.`}
                </p>
              ) : (
                <p className="text-sm leading-7 text-muted-blue mt-6">
                  인사혁신처가 2026년 12월 22일 예고한{" "}
                  <a
                    href="https://www.mpm.go.kr/mpm/lawStat/infoLaw/lawMaking/?boardId=bbs_0000000000000040&mode=view&cntId=1318"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-electric hover:underline"
                  >
                    수당규정 개정안
                  </a>
                  에는 2027년 1월 1일 이후 지급분부터 인명구조·화재진화수당을 월 8만원에서 12만원으로, 위험근무수당 가산금을
                  월 2만원에서 3만원으로 올리는 내용이 담겼습니다. 최종 금액은 공포된 규정으로 확인하세요. 위 표는 2026년 금액입니다.
                </p>
              )}
              <p className="text-xs text-faint-blue mt-4">
                출처: {PAY_PAGE_ALLOWANCE_SOURCE_2026.regulation}({PAY_PAGE_ALLOWANCE_SOURCE_2026.decree},{" "}
                {PAY_PAGE_ALLOWANCE_SOURCE_2026.effectiveOn} 시행) 별표 8·9·11·15 · 인사혁신처 2025-12-30 수당 개정 발표 · 확인일{" "}
                {PAY_PAGE_ALLOWANCE_SOURCE_2026.checkedOn}
              </p>
            </section>
          </div>

          <aside
            className="hidden lg:block lg:sticky lg:top-24 space-y-6 self-start"
            aria-label="추천·광고"
          >
            <SidebarAd />
            <CoupangBanner size="skyscraper" showDisclosure={false} />
          </aside>
        </div>
      </div>
    </main>
  );
}
