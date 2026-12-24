// src/app/civil-servant-pay-2027/page.tsx
// 2027 공무원 봉급 전망 시즌 페이지 — 예산안 발표(8월 말)~확정(12월 말) 검색 선점
//
// 현재 상태(2026-12-25): 2027년 예산(총보수 3.9% 인상)은 2026-12-02 국회 통과. 공무원보수규정·수당규정 개정안은
//   2026-12-22 예고(인사혁신처 공고 제2026-670호·제2026-671호, 의견 12-23 까지) — 봉급표 별표는 공고에 붙지 않았다.
//   표는 RAISE_2027_BUDGET 3.9% 단순 적용 예상치다.
// ★ 남은 갱신: 개정 공무원보수규정이 공포되면(law.go.kr 별표 3) 이 페이지를 확정표 체제로 바꾸고
//   datasetLd 추가 + 2026 페이지와 상호 링크 갱신. 화면 문구는 공포 전후 어느 날에도 맞도록 날짜 없이 적었다.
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
import { breadcrumbLd, faqLd, articleLd, speakableLd } from "@/lib/structuredData";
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
import {
  GENERAL_PAY_ROWS_2026,
  RAISE_2027_RECOMMENDED,
  RAISE_2027_BUDGET,
  forecast2027,
} from "@/lib/civilServantPay";
import { CIVIL_HOLIDAY_BONUS_RATE_2026 } from "@/lib/civilServantAllowances2026";
import { jeonggeunPct } from "@/lib/civilServantNetPay";
import { GENERAL_GRADES_FULL, GENERAL_PAY_FULL_2026 } from "@/lib/payTablesFull2026";

const fmt = (n: number) => n.toLocaleString("ko-KR");
const pctMin = (RAISE_2027_RECOMMENDED.min * 100).toFixed(1);
const pctMax = (RAISE_2027_RECOMMENDED.max * 100).toFixed(1);
const pct = (RAISE_2027_BUDGET * 100).toFixed(1);

// 9급 1호봉 예상치 (메타·FAQ·리드문 공용) — 3.9% 단순 적용, 저연차 추가 인상 미반영
const g9h1 = forecast2027(GENERAL_PAY_ROWS_2026[0][1]);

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
  const pay = GENERAL_PAY_FULL_2026.find(([step]) => step === hobong)?.[GENERAL_GRADES_FULL.indexOf(grade) + 1];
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

// 이전(2026-09-09~09-24) title: "2027 공무원 봉급표 예상 — 예산안 3.9%·9급 1호봉·확정 일정"
const PAGE_TITLE = `2027년 공무원 봉급표 예상 — 예산 인상률 ${pct}%·호봉별 월급`;
const PAGE_DESCRIPTION = `2027년 공무원 보수 인상률은 국회 통과 예산 기준 ${pct}%, 봉급표는 보수규정 공포로 확정됩니다. 9급~5급 호봉별 예상 월급, 9급 1호봉 약 ${fmt(g9h1)}원(저연차 추가 인상 전)을 확인하세요.`;
// 마지막 실질 수정 9/25(B20 리드·FAQ·자료 확인일). 9/27 계산기 역링크·10/19 링크 상자는 날짜를 올리지 않는다
// (B36, 운영자 승인 8 — sitemap 은 10/19 링크 검토일 유지, PAGE_VISIBLE_REVISION_DATES).
const MODIFIED = "2026-09-25";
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

const FAQ_ITEMS = [
  {
    question: "2027년 공무원 인상률은 몇 %이고, 확정됐나요?",
    answer:
      `2027년 예산(총보수 ${pct}% 인상)은 2026년 12월 2일 국회를 통과했습니다. 직급·호봉별 봉급표는 국무회의 의결과 공포로 확정됩니다. 총보수 인상률과 각 호봉의 인상률은 다를 수 있고, 이 페이지의 금액은 2026년 봉급에 ${pct}%를 똑같이 적용한 예상치입니다. 최종 금액은 공포된 공무원보수규정의 봉급표로 확인하세요.`,
  },
  {
    question: "3.9%면 9급 1호봉 월급은 얼마가 되나요?",
    answer:
      `2026년 9급 1호봉 봉급 2,133,000원에 ${pct}%를 단순 적용하면 약 ${fmt(g9h1)}원입니다(천원 단위 반올림, 확정 봉급표 아님). 다만 정부는 7~9급 초임(1호봉)에 공통 인상 외 추가 인상을 예고했고, 9급 1호봉 보수(봉급+수당)를 2027년까지 월 300만원 수준으로 올리는 것이 국정과제라 저연차 실제 인상폭은 이보다 클 전망입니다. 2026년에도 공통 3.5%에 3.1%가 추가돼 저연차는 6.6% 올랐습니다. 세전 보수에는 정액급식비·직급보조비·명절휴가비 등 수당이 더해지고, 실제 통장 입금액은 세금·공무원연금 등의 공제를 반영해야 합니다.`,
  },
  {
    question: "공무원보수위원회 권고안에는 인상률 외에 뭐가 있나요?",
    answer:
      "보수위는 인상률과 함께 ① 5급 이하 초과근무수당 지급률 55%→60% 상향 ② 직급보조비 인상(6급 3만5천원, 7급 2만5천원, 8·9급 2만원 인상)을 권고했습니다. 예산에 인상률은 권고 상한으로 반영됐습니다. 인사혁신처가 2026년 12월 22일 예고한 수당규정 개정안에는 5~7급 시간외근무수당 감액조정률 55%→60%, 업무대행수당 월 20만원→30만원 인상이 담겼습니다. 최종 내용은 공포된 규정으로 확인하세요. (출처: 공무원보수위원회 2026-07-23 의결 보도, 인사혁신처 공고 제2026-671호)",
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
      `본 예상표는 2026년 확정 봉급표에 예산 인상률 ${pct}%를 단순 적용한 계산입니다. 정부가 예고한 7~9급 초임 추가 인상처럼 급수·호봉마다 다른 조정이 있으면 확정 봉급표와 차이가 납니다. 참고용으로만 쓰고 최종 금액은 공포된 봉급표로 확인하세요.`,
  },
];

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
          // datasetLd는 확정표 발표 후에만 추가 (전망 시뮬레이션은 데이터셋 부적합)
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
            {pct}% 인상 · 예산 통과 · 예상표
          </p>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-navy mb-4">
            2027년 공무원 봉급표 <span className="text-electric">인상률 {pct}%</span>
          </h1>
          <PublishedMeta publishedDate="2026-08-16" updatedDate={MODIFIED} className="mb-2" />
          {/* 첫 답변(광고 위) — 제자리 교체만, 글자 수는 이전 리드 이하 유지 (B20 2026-09-25) */}
          <p className="text-base sm:text-lg text-muted-blue leading-relaxed max-w-2xl mx-auto">
            <strong>2027년 공무원 보수 인상률은 국회 통과 예산 기준 {pct}%</strong>입니다.
            봉급표는 공포로 확정됩니다. 2026년 봉급에 적용하면 9급 1호봉 기본 봉급은
            약 {fmt(g9h1)}원이며, 수당·공제 전 예상치입니다.
          </p>
          <p className="mt-3 text-xs text-muted-blue leading-6">
            자료 확인일: 2026-12-25 · 기준 봉급: <a href="https://www.mpm.go.kr/mpm/info/resultPay/bizSalary/2026/" className="text-electric underline" target="_blank" rel="noopener noreferrer">인사혁신처 2026년 봉급표</a>
            {" · "}인상률 근거: <a href={PAY_DRAFT_NOTICE_URL} className="text-electric underline" target="_blank" rel="noopener noreferrer">인사혁신처 공고</a>
          </p>
          <p className="mt-6 inline-flex items-start gap-2 text-xs text-amber-800 px-4 py-2 bg-amber-50 rounded-xl border border-amber-200 max-w-xl text-left">
            <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>
              아래 표는 <strong>예산 인상률 {pct}%를 단순 적용한 예상치</strong>이며 확정
              봉급표가 아닙니다. 저연차 추가 인상·수당 변경은 미반영입니다.
              최종 금액은 공포된 공무원보수규정 봉급표로 확인하세요.
            </span>
          </p>
        </div>

        <HomeTopAd />

        {/* 급수·호봉 선택기 — 9/9 에 첫 광고(HomeTopAd) 위로 들어갔던 위젯을 광고 바로 아래로 내렸다
            (2026-10-05 운영자 승인 #6, A06·ADS-06). 광고 위로 되돌리지 말 것. 섹션 테두리·안쪽 여백·제목 아래에 select 가 있어
            광고 아래 첫 탭 대상은 32px 보다 멀다. */}
        <CivilPayForecastSelector />

        {/* 확정 일정 타임라인 */}
        <section className="mt-10 mb-12 max-w-3xl mx-auto">
          <h2 className="text-lg font-black text-navy mb-4">
            2027 봉급 확정까지 — 4단계 일정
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
              {
                step: "4",
                title: "국무회의 의결·봉급표 공포 — 연말~1월 초",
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
            <TrendingUp className="w-5 h-5 text-electric" />
            2027 예상 봉급표 (9급~5급, 1~10호봉) — 예산 인상률 {pct}% 적용
          </h2>
          <p className="text-xs text-amber-700 mb-5">
            ⚠ 예상치(2026 확정 봉급 × (1 + {pct}%), 천원 단위 반올림) — 확정 봉급표 아님 ·
            저연차 추가 인상·수당 미반영
          </p>
          <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="급수별 예상 기본급 전체표 (가로 스크롤)">
            <table className="w-full text-sm min-w-[640px]">
              <caption className="mb-3 text-left text-xs text-muted-blue">월 기본급, 단위: 원. 2026년 확정 봉급을 바탕으로 계산한 2027년 예상액입니다.</caption>
              <thead>
                <tr className="border-b-2 border-canvas-200 text-navy">
                  <th scope="col" className="py-3 px-2 text-left font-black">호봉</th>
                  <th scope="col" className="py-3 px-2 text-right font-black">9급 (예상)</th>
                  <th scope="col" className="py-3 px-2 text-right font-black">8급 (예상)</th>
                  <th scope="col" className="py-3 px-2 text-right font-black">7급 (예상)</th>
                  <th scope="col" className="py-3 px-2 text-right font-black">6급 (예상)</th>
                  <th scope="col" className="py-3 px-2 text-right font-black">5급 (예상)</th>
                </tr>
              </thead>
              <tbody>
                {GENERAL_PAY_ROWS_2026.map(([hobong, g9, g8, g7, g6, g5]) => {
                  const cells = [g9, g8, g7, g6, g5].map((v) => forecast2027(v));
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
            에서 확인하세요. 봉급 외에 정액급식비(월 16만원)·직급보조비·명절휴가비(설·추석
            각 월봉급의 60%) 등 수당이 더해집니다.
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
            수용한, 표결 없는 첫 합의 권고였습니다(뉴시스·이투데이, 2026-07). 정부는 9월 1일
            국무회의를 통과한 2027년도 예산안에서 이 권고의 <strong>상한 {pct}%</strong>를
            그대로 채택했고(머니투데이·아시아경제, 2026-09-01), 이 예산은 12월 2일 국회를
            통과했습니다.
          </p>
          <p className="text-sm leading-7 text-muted-blue mt-4">
            저연차 처우 개선도 이어집니다. 정부는 7~9급 초임(1호봉)에 공통 인상 외{" "}
            <strong>추가 인상</strong>을 예고했으며, 9급 1호봉 보수(봉급+수당)를 2027년까지{" "}
            <strong>월 300만원 수준</strong>으로 올리는 것이 국정과제입니다. 2026년에도 공통
            3.5%에 3.1%를 얹어 저연차는 6.6% 올랐습니다. 보수위가 함께 권고한 ① 5급 이하{" "}
            <strong>초과근무수당 지급률 55% → 60%</strong> ② <strong>직급보조비 인상</strong>
            (6급 +3만5천원, 7급 +2만5천원, 8·9급 +2만원)의 최종 반영 여부는 공포된 수당규정으로
            확인하세요.
          </p>

          <h2 className="text-lg font-black text-navy mt-8 mb-3">
            참고 기준: 2026년은 3.5% (저연차 6.6%)
          </h2>
          <p className="text-sm leading-7 text-muted-blue">
            2026년 보수는 전체 3.5% 인상으로 2017년 이후 최고였고, 7~9급 저연차 구간은
            추가 가산으로 최대 6.6% 인상됐습니다. 9급 1호봉 월 봉급은 2,133,000원, 수당 포함
            초임 보수는 연 3,428만원입니다. 2027년 예산의 {pct}%는 16년 만의 최대
            인상률입니다. 저연차 추가 인상이 반영되면 최종 봉급은 위 단순 예상표와 달라질 수
            있습니다.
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
                <summary className="flex items-center justify-between cursor-pointer text-sm font-bold text-navy">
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
            title={`2027 공무원 봉급표 예상 — ${pct}% 인상·9급~5급 비교`}
            description={`2026 확정 봉급에 ${pct}%를 적용한 기본 봉급 예상액입니다. 수당·공제·저연차 추가 인상은 미반영이며, 최종 금액은 공포된 봉급표로 확인하세요.`}
          />
        </div>

        {/* 본문 끝 관련콘텐츠형 광고 — 직렬별 링크·공유 직후, 전면 최적화 (운영자 지시 2026-09-02) */}
        <div className="mt-10 max-w-3xl mx-auto">
          <MultiplexAd />
        </div>
        {/* 정근수당·명절휴가비 예시 — 마지막 광고(MultiplexAd) 아래. 2026 봉급표와 수당규정 정본에서 렌더 때 계산한다.
            2027 봉급표가 공포되면 EXTRA_PAY_ROWS 의 봉급을 2027 표로 바꾼다. */}
        <section aria-labelledby="civil-extra-pay-title" className="mt-10 max-w-3xl mx-auto p-6 sm:p-8 bg-white rounded-3xl border border-canvas-200">
          <h2 id="civil-extra-pay-title" className="text-xl font-black text-navy mb-2">
            정근수당·명절휴가비 예시 — 2026년 봉급 기준
          </h2>
          <p className="text-sm leading-7 text-muted-blue mb-5">
            정근수당은 1월과 7월 보수지급일에, 명절휴가비는 설날과 추석에 월급과 따로 나옵니다.
            2027년 설날은 2월 7일입니다. 아래는 2026년 봉급표로 계산한 세전 1회분입니다.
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
            정근수당은 근무연수에 따라 월 봉급의 10~50%이고, 정근수당 가산금은 넣지 않았습니다. 2027년 1월 정근수당과
            설 명절휴가비는 2027년 봉급으로 계산하므로 실제 금액은 이 표와 다릅니다. 출처: 공무원수당 등에 관한 규정
            별표 2·제18조의3, 인사혁신처 2026년 봉급표.
          </p>
          <p className="mt-4 text-sm leading-7 text-muted-blue">
            인사혁신처가 2026년 12월 22일 예고한{" "}
            <a href={PAY_DRAFT_NOTICE_URL} className="font-bold text-electric hover:underline" target="_blank" rel="noopener noreferrer">
              공무원보수규정 개정안
            </a>
            은 총보수 {pct}% 인상을,{" "}
            <a href={ALLOWANCE_DRAFT_NOTICE_URL} className="font-bold text-electric hover:underline" target="_blank" rel="noopener noreferrer">
              수당규정 개정안
            </a>
            은 5~7급 시간외근무수당 단가 인상(감액조정률 55%→60%)과 업무대행수당 월 20만원→30만원 인상을 담았습니다.
            최종 내용은 공포된 규정으로 확인하세요.
          </p>
        </section>

        {/* 세후 월급 계산기 역링크 — 광고 아래 마지막 줄 (2026-09-27) */}
        <p data-msy-module="pay-net-calc" className="mt-8 max-w-3xl mx-auto text-sm text-muted-blue dark:text-canvas-300">
          2026년 확정 봉급 기준 세후 월급은{" "}
          <Link href="/calc/civil-servant-net-pay#general" className="font-bold text-electric hover:underline">
            공무원 월급 실수령액 계산기
          </Link>
          에서 호봉별로 바로 계산할 수 있습니다.
        </p>
      </div>
      <TopicNextSteps path="/civil-servant-pay-2027" />
    </main>
  );
}
