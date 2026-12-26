// src/app/teacher-pay-2026/page.tsx
// 2026 교사 호봉표 — "교사 호봉표"·"초등교사 월급" 에버그린 수요 (2026-08-30 승인 배치 ⑤).
// 데이터: src/lib/civilServantPay.ts (공무원보수규정 별표 11 발췌, 3중 교차검증).
// 광고: civil-servant-pay-2026 표준 배치 복제 (운영자 승인 2026-08-30).
// ★ 갱신 체크포인트: 매년 12월 말 국무회의 의결 시 봉급표·수당 갱신.
// 네이버 저CTR 정렬 (2026-09-25, 감사 배치 B20): 네이버 노출 40,005·CTR 1.2%.
//   title·description(=og·twitter)·H1을 '교사 호봉표 2026'·'교원 봉급표' 검색어 형태로 맞추고
//   리드 첫 문장이 9호봉·40호봉 월 봉급을 바로 답하게 제자리 교체(글자 수 이전 이하, 광고 위 블록
//   추가 없음 — payTableSnippets.test.ts 가드). 수치 재확인: 인사혁신처 2026 봉급표(2026-09-25).
//   H1 은 사이트 폰트 실측(뷰포트 300~1400px 1px 단위)으로 이전 H1 보다 어느 폭에서도 줄 수가 늘지
//   않는 '교원 봉급표'로 확정 — '교원 봉급표·월급'은 429~446px(아이폰 Pro Max 430)·676~704px 에서
//   한 줄 늘어 HomeTopAd 를 36~48px 밀어 기각(수정 2026-09-25).
//   시작 호봉은 표의 첫 행이 아니라 TEACHER_START_HOBONG 값으로 찾는다(표를 1~40호봉 전체로
//   늘려도 '신규 교사 통상 시작' 문구가 1호봉을 가리키지 않게).
// 1~40호봉 전체표 (B35, 운영자 승인 2026-11-01 #8): FAQ 뒤 마지막 본문 광고(쿠팡 배너) 아래에 기본 접힘 상자
//   '1~40호봉 전체 보기'로 붙였다. 광고 위 발췌표(TEACHER_PAY_ROWS_2026)·메타·리드·광고 컴포넌트 순서와 위치는
//   그대로. 전체표 데이터는 별도 상수 TEACHER_PAY_FULL_2026(payTablesFull2026.ts, 인사혁신처 원문 HTML 파싱 —
//   2026-11-01 인사혁신처 2026 봉급표와 40행 재대조 일치). 가드: src/lib/__tests__/teacherPayFullTable.test.ts

import type { Metadata } from "next";
import Link from "@/components/AppLink";
import { GraduationCap, Calendar, Calculator, FileText, ArrowRight } from "lucide-react";
import { buildPageMetadata } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import PublishedMeta from "@/components/PublishedMeta";
import { breadcrumbLd, faqLd, articleLd, datasetLd, speakableLd } from "@/lib/structuredData";
import { CITATION_POLICY_URL } from "@/lib/citationPolicy";
import RelatedCalculators from "@/components/RelatedCalculators";
import { InArticleAd, HomeTopAd, CalcResultAd, GuideMidAd, SidebarAd } from "@/components/AdPlacement";
import CoupangBanner from "@/components/CoupangBanner";
import ShareButtons from "@/components/ShareButtons";
import {
  TEACHER_PAY_ROWS_2026,
  TEACHER_ALLOWANCE_2026,
  TEACHER_START_HOBONG,
} from "@/lib/civilServantPay";
import { TEACHER_PAY_FULL_2026 } from "@/lib/payTablesFull2026";
import { PAY_2027_CONFIRMED } from "@/lib/payTablesFull2027";
import {
  CIVIL_FAMILY_ALLOWANCE_2026,
  CIVIL_HOLIDAY_BONUS_RATE_2026,
  CIVIL_JEONGGEUN_ADDON_2026,
  CIVIL_JEONGGEUN_ADDON_EXTRA_2026,
  CIVIL_JEONGGEUN_RATE_2026,
  CIVIL_MEAL_ALLOWANCE_2026,
  CIVIL_TEACHER_ALLOWANCE_2026,
  PAY_PAGE_ALLOWANCE_SOURCE_2026,
} from "@/lib/civilServantAllowances2026";
import CitationCopyButton from "@/components/CitationCopyButton";

const fmt = (n: number) => n.toLocaleString("ko-KR");

// 맨 아래 접힌 상자 전용 — 1~40호봉 전체표 2단(1~20 · 21~40호봉), sm 이상은 나란히·모바일은 위아래.
const FULL_TABLE_HALVES = [
  { caption: "1~20호봉", rows: TEACHER_PAY_FULL_2026.filter(([h]) => h <= 20) },
  { caption: "21~40호봉", rows: TEACHER_PAY_FULL_2026.filter(([h]) => h > 20) },
];
// 공무원보수규정 [별표 11] 유치원ㆍ초등학교ㆍ중학교ㆍ고등학교 교원 등의 봉급표 — 법제처 국가법령정보센터 별표 링크(현행)
const LAW_ANNEX_11_URL = `https://www.law.go.kr/LSW/lsBylInfoPLinkR.do?lsNm=${encodeURIComponent("공무원보수규정")}&bylNo=0011&bylBrNo=00&bylCls=BE&bylEfYdYn=Y`;

// 리드·메타 공용 — 신규 교사 통상 시작(9호봉)과 최상위(40호봉) 월 봉급.
// 시작 행은 호봉 값으로 찾는다(표 첫 행 = 시작 호봉이라는 가정 금지), 최상위는 호봉 최댓값 행.
function teacherRow(hobong: number) {
  const row = TEACHER_PAY_ROWS_2026.find(([h]) => h === hobong);
  if (!row) throw new Error(`[teacher-pay-2026] 교원 봉급표에 ${hobong}호봉 행이 없습니다`);
  return row;
}
const FIRST_ROW = teacherRow(TEACHER_START_HOBONG);
const LAST_ROW = TEACHER_PAY_ROWS_2026.reduce((top, row) => (row[0] > top[0] ? row : top));

// 이전(2026-08-30~09-24) title: "2026 교사 호봉표 — 초등·중등 교원 월급, 9호봉 249만원부터"
const PAGE_TITLE = `2026 교사 호봉표·교원 봉급표 — ${FIRST_ROW[0]}호봉 월 ${Math.floor(FIRST_ROW[1] / 10000)}만원부터`;
const PAGE_DESCRIPTION = `2026년 교사 호봉표(유·초·중등 교원 봉급표) 인사혁신처 공표 수치. 신규 교사 통상 ${FIRST_ROW[0]}호봉 월 ${fmt(FIRST_ROW[1])}원, ${LAST_ROW[0]}호봉 ${fmt(LAST_ROW[1])}원과 담임수당 ${TEACHER_ALLOWANCE_2026.homeroom / 10000}만원 등 수당, 실수령 계산 흐름을 정리했습니다.`;
const MODIFIED = "2026-12-25";

export const metadata: Metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: "/teacher-pay-2026",
  ogType: "article",
  publishedTime: "2026-08-30",
  modifiedTime: MODIFIED,
  keywords: [
    "교사 호봉표 2026",
    "2026 교사 호봉표",
    "교원 봉급표 2026",
    "교사 봉급표",
    "교사 월급",
    "초등교사 월급",
    "중등교사 월급",
    "교원 봉급표",
    "담임수당",
    "교사 연봉",
  ],
});

const FAQ_ITEMS = [
  {
    question: "신규 교사 첫 월급은 얼마인가요?",
    answer:
      `교대·사범대(4년제) 졸업 후 임용되면 통상 9호봉으로 시작합니다(2급 정교사 기산호봉 8호봉 + 사범계 가산 1호봉). 2026년 9호봉 월 봉급은 2,495,600원이며, 여기에 정액급식비(월 16만원)·교직수당(월 ${CIVIL_TEACHER_ALLOWANCE_2026.teaching / 10000}만원)·담임수당(맡을 경우 월 20만원) 등이 더해진 뒤 소득세·기여금이 공제됩니다. 군 경력이나 기간제 경력이 있으면 호봉이 가산됩니다.`,
  },
  {
    question: "호봉표 금액이 실수령액인가요?",
    answer:
      "아닙니다. 호봉표는 수당을 뺀 기본급(봉급)입니다. 실제 보수는 봉급 + 교직수당·정액급식비·담임수당·보직수당·명절휴가비(설·추석 각 월봉급의 60%)·정근수당 등을 합산한 뒤, 공무원연금 기여금·건강보험·소득세를 공제한 금액입니다. 초임 교사도 수당을 합치면 세전 월 300만원 안팎이 일반적입니다.",
  },
  {
    question: "담임을 맡으면 얼마나 더 받나요?",
    answer:
      "담임수당은 월 200,000원, 보직교사(부장)수당은 월 150,000원입니다(2024년 인상 이후 2026년 유지). 담임과 보직을 겸하면 두 수당을 모두 받습니다.",
  },
  {
    question: "교사 호봉은 어떻게 오르나요?",
    answer:
      "매년 1호봉씩 자동 승급하며(정기승급), 대학원 학위 취득 등으로 가산될 수 있습니다. 2026년 표 기준 9호봉에서 10년 차인 18~19호봉이 되면 월 봉급이 약 324만원, 30호봉(약 21년 차)이면 482만원 수준입니다. 봉급 외 수당과 성과상여금이 별도로 붙습니다.",
  },
  {
    question: "유치원·초등·중등 교사의 봉급표가 서로 다른가요?",
    answer:
      "아닙니다. 유치원·초등학교·중학교·고등학교 교원은 모두 공무원보수규정 별표 11의 동일한 봉급표를 적용받습니다. 차이는 시작 호봉(학력·경력 기산)과 수당에서 생깁니다.",
  },
];

// 공유 설명(광고 아래) — 30호봉(약 21년 차) 행
const ROW_30 = teacherRow(30);

// 2026 교원 수당 한눈에 (RL-12 T14b, 10월 b2cdf929d·9277c4d4e PT-07 재구현) — 본문 칼럼 맨 끝(마지막 광고 아래) 표.
// 숫자는 전부 정본 상수 civilServantAllowances2026.ts(공무원수당 등에 관한 규정, 법제처 현행 본문 2026-11-15 재대조)에서 가져온다.
const JEONGGEUN_MIN_PCT = CIVIL_JEONGGEUN_RATE_2026[0].pct;
const JEONGGEUN_MAX_PCT = CIVIL_JEONGGEUN_RATE_2026[CIVIL_JEONGGEUN_RATE_2026.length - 1].pct;
const ADDON_MIN = CIVIL_JEONGGEUN_ADDON_2026[0].amount;
const ADDON_MAX = CIVIL_JEONGGEUN_ADDON_2026[CIVIL_JEONGGEUN_ADDON_2026.length - 1].amount;
const TEACHER_ALLOWANCE_ROWS: { name: string; amount: string; note: string }[] = [
  { name: "교직수당", amount: `월 ${fmt(CIVIL_TEACHER_ALLOWANCE_2026.teaching)}원`, note: "모든 교사 정액 (별표 11 특수업무수당)" },
  { name: "담임수당", amount: `월 ${fmt(CIVIL_TEACHER_ALLOWANCE_2026.homeroom)}원`, note: "학급 담임을 맡을 때 (교직수당 가산금)" },
  // 겸임: 별표 11 다목 교직수당 '그 사유가 둘 이상에 해당할 때에는 각각의 해당 가산금을 함께 지급할 수 있다' (2026-11-15 확인)
  { name: "보직교사수당", amount: `월 ${fmt(CIVIL_TEACHER_ALLOWANCE_2026.headTeacher)}원`, note: "부장 등 보직교사, 담임과 함께 받을 수 있음" },
  { name: "정액급식비", amount: `월 ${fmt(CIVIL_MEAL_ALLOWANCE_2026)}원`, note: "공무원 공통" },
  { name: "정근수당", amount: `월봉급액의 ${JEONGGEUN_MIN_PCT}~${JEONGGEUN_MAX_PCT}%`, note: "1월·7월, 근무연수별 (2년 미만 최저)" },
  {
    name: "정근수당 가산금",
    amount: `월 ${fmt(ADDON_MIN)}~${fmt(ADDON_MAX)}원`,
    note: `근무연수별 (20년 이상은 월 ${CIVIL_JEONGGEUN_ADDON_EXTRA_2026.from20 / 10000}만~${CIVIL_JEONGGEUN_ADDON_EXTRA_2026.from25 / 10000}만원 추가 가산)`,
  },
  { name: "명절휴가비", amount: `월봉급액의 ${Math.round(CIVIL_HOLIDAY_BONUS_RATE_2026 * 100)}%`, note: "설·추석 각각" },
  {
    name: "가족수당",
    amount: `배우자 월 ${fmt(CIVIL_FAMILY_ALLOWANCE_2026.spouse)}원`,
    note: `자녀 첫째 ${fmt(CIVIL_FAMILY_ALLOWANCE_2026.firstChild)}원·둘째 ${fmt(CIVIL_FAMILY_ALLOWANCE_2026.secondChild)}원·셋째 이후 ${fmt(CIVIL_FAMILY_ALLOWANCE_2026.thirdPlusChild)}원 (별표 5)`,
  },
  { name: "직급보조비", amount: "해당 없음", note: "별표 15 지급 직위에 교사는 없음 (장학사·교감부터)" },
];

export default function TeacherPay2026Page() {
  return (
    <main className="min-h-screen bg-canvas pb-20 pt-28">
      <JsonLd
        data={[
          breadcrumbLd([
            { name: "홈", path: "/" },
            { name: "교사 호봉표 2026", path: "/teacher-pay-2026" },
          ]),
          faqLd(FAQ_ITEMS),
          articleLd({
            title: PAGE_TITLE,
            description: PAGE_DESCRIPTION,
            slug: "teacher-pay-2026",
            url: "/teacher-pay-2026",
            publishedDate: "2026-08-30",
            modifiedDate: MODIFIED,
          }),
          datasetLd({
            name: "2026년 교육공무원(교원) 호봉표 데이터",
            description:
              "공무원보수규정 별표 11 기준 2026년 유·초·중등 교원 호봉별 월 봉급액 데이터셋(주요 호봉 발췌표 + 1~40호봉 전체표).",
            url: "/teacher-pay-2026",
            datePublished: "2026-08-30",
            dateModified: MODIFIED,
            keywords: ["교사 호봉표", "교원 봉급표", "초등교사 월급", "교사 월급"],
            // 사이트 인용 정책 URL — 페이지 인용 복사 상자('출처 표기 시 자유 인용')와 같은 정책 (G3, 2026-11-01)
            license: CITATION_POLICY_URL,
          }),
          speakableLd({ url: "/teacher-pay-2026", cssSelectors: [".faq-answer"] }),
        ]}
      />

      <div className="page-width">
        <div className="text-center mb-10">
          <p className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-electric-10 text-electric font-bold text-sm mb-6">
            <Calendar className="w-4 h-4" />
            공무원보수규정 별표 11 · 2026-01-01 시행
          </p>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-navy mb-4">
            2026 교사 호봉표 <span className="text-electric">교원 봉급표</span>
          </h1>
          <PublishedMeta publishedDate="2026-08-30" updatedDate={MODIFIED} className="mb-2" />
          {/* 첫 답변(광고 위) — 제자리 교체만, 글자 수는 이전 리드 이하 유지 (B20 2026-09-25) */}
          <p className="text-base sm:text-lg text-muted-blue leading-relaxed max-w-2xl mx-auto">
            2026년 교사 봉급은 신규 교사 통상 시작인 <strong>{FIRST_ROW[0]}호봉 월 {fmt(FIRST_ROW[1])}원</strong>,
            {" "}{LAST_ROW[0]}호봉 {fmt(LAST_ROW[1])}원입니다. 유·초·중등 공통이며 담임수당 등 수당은 별도입니다.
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
            {/* 호봉표 */}
            <section className="mt-10 mb-12 p-6 sm:p-8 bg-white rounded-3xl border border-canvas-200">
              <h2 className="text-xl font-black text-navy mb-2 flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-electric" />
                2026 교원 호봉표 (주요 호봉 발췌)
              </h2>
              <p className="text-xs text-faint-blue mb-5">
                단위: 원(월 봉급액) · 유치원·초·중·고 교원 공통 · 출처: 공무원보수규정 별표 11
              </p>
              <div className="overflow-x-auto">
                <table className="ms-tight-table w-full text-sm sm:min-w-[320px]">
                  <thead>
                    <tr className="border-b-2 border-canvas-200 text-navy">
                      <th scope="col" className="py-3 px-2 text-left font-black">호봉</th>
                      <th scope="col" className="py-3 px-2 text-right font-black">월 봉급액</th>
                      <th scope="col" className="py-3 px-2 text-left font-black pl-6">참고</th>
                    </tr>
                  </thead>
                  <tbody>
                    {TEACHER_PAY_ROWS_2026.map(([hobong, pay]) => (
                      <tr key={hobong} className="border-b border-canvas-100">
                        <td className="py-2.5 px-2 font-bold text-navy">{hobong}호봉</td>
                        <td className="py-2.5 px-2 text-right text-muted-blue tabular-nums">{fmt(pay)}</td>
                        <td className="py-2.5 px-2 pl-6 text-xs text-faint-blue">
                          {hobong === 9 ? "신규 임용 통상 시작" : hobong === 18 ? "약 10년 차" : hobong === 30 ? "약 21년 차" : ""}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-faint-blue mt-4">
                ※ 저연차(9~11호봉) 구간은 저연차 추가 인상 반영으로 호봉 간 격차가 압축돼
                있습니다. 군 경력·기간제 경력은 호봉에 가산됩니다.
              </p>
            </section>

            <CalcResultAd />

            {/* 수당 해설 */}
            <section className="mt-10 mb-12 prose prose-slate">
              <h2 className="text-lg font-black text-navy mb-3">봉급 위에 얹히는 교원 수당</h2>
              <ul className="text-sm leading-7 text-muted-blue list-disc pl-5">
                <li>
                  <strong>담임수당</strong> — 월 {fmt(TEACHER_ALLOWANCE_2026.homeroom)}원
                </li>
                <li>
                  <strong>보직교사수당</strong> — 월 {fmt(TEACHER_ALLOWANCE_2026.headTeacher)}원 (담임과 중복 수령 가능)
                </li>
                <li>
                  <strong>정액급식비</strong> — 월 160,000원 · <strong>명절휴가비</strong> — 설·추석 각 월봉급의 60%
                </li>
                <li>
                  <strong>교직수당·정근수당</strong> 등 — 매월 정액·연수별 지급
                </li>
              </ul>
              <p className="text-sm leading-7 text-muted-blue mt-4">
                9호봉 신규 교사가 담임을 맡으면 봉급 2,495,600원 + 담임수당 20만원 + 정액급식비
                16만원만으로도 세전 285만원을 넘습니다. 세후 실수령이 궁금하다면{" "}
                <Link href="/calc/civil-servant-net-pay#teacher" data-msy-module="pay-full-next" className="text-electric font-bold hover:underline">
                  교사 실수령액 계산기
                </Link>
                에서 공제 내역을 확인하세요. 초등교사 커리어별 연봉 흐름은{" "}
                <Link href="/job/elementary-teacher" data-msy-module="pay-full-next" className="text-electric font-bold hover:underline">
                  초등교사 연봉 페이지
                </Link>
                , 중·고교는{" "}
                <Link href="/job/secondary-teacher" className="text-electric font-bold hover:underline">
                  중등교사 연봉 페이지
                </Link>
                에 정리돼 있습니다.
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
                href="/job/elementary-teacher"
                data-msy-module="pay-full-next"
                className="block p-6 bg-white border border-canvas-200 rounded-3xl text-navy hover:border-electric transition-colors"
              >
                <FileText className="w-8 h-8 text-electric mb-3" />
                <h3 className="text-lg font-black mb-2">초등교사 연봉 정보</h3>
                <p className="text-sm text-muted-blue">임용·커리어별 연봉 흐름</p>
              </Link>
              <Link
                href="/calc/civil-servant-net-pay#teacher"
                className="block p-6 bg-white border border-canvas-200 rounded-3xl text-navy hover:border-electric transition-colors"
              >
                <FileText className="w-8 h-8 text-electric mb-3" />
                <h3 className="text-lg font-black mb-2">교사 실수령액</h3>
                <p className="text-sm text-muted-blue">세후 월급 계산</p>
              </Link>
            </section>

            <GuideMidAd />

            {/* FAQ */}
            <section className="mt-10 mb-12">
              <h2 className="text-xl font-black text-navy mb-6">교사 월급 자주 묻는 질문</h2>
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

            <CoupangBanner responsive={{ mobile: "mobile-banner", desktop: "leaderboard" }} />

            {/* 1~40호봉 전체표 — FAQ 뒤 마지막 본문 광고(위 쿠팡 배너) 아래, 기본 접힘(open 금지) (B35, 운영자 승인 2026-11-01).
                광고 위·광고 사이에는 넣지 않는다. 데이터: TEACHER_PAY_FULL_2026 (payTablesFull2026.ts).
                출처: 공무원보수규정 [별표 11] https://www.law.go.kr/LSW/lsBylInfoPLinkR.do?lsNm=공무원보수규정&bylNo=0011&bylBrNo=00&bylCls=BE&bylEfYdYn=Y
                · 인사혁신처 2026년 공무원 봉급표 https://www.mpm.go.kr/mpm/info/resultPay/bizSalary/2026/ (2026-11-01 40행 대조) */}
            <details
              id="teacher-full-table"
              className="group scroll-mt-24 mt-10 mb-12 bg-white rounded-3xl border border-canvas-200"
            >
              <summary className="flex items-center justify-between gap-3 cursor-pointer p-5 sm:px-8 sm:py-6 text-base font-black text-navy">
                1~40호봉 전체 보기
                <ArrowRight className="w-4 h-4 shrink-0 text-electric transition-transform group-open:rotate-90" />
              </summary>
              <div className="px-5 pb-6 sm:px-8 sm:pb-8">
                <p className="text-xs text-faint-blue leading-6 mb-5">
                  2026 교원 봉급표 전체 · 유치원·초·중·고 교원 공통 · 단위: 원(월 봉급액)
                </p>
                <div className="grid gap-6 sm:grid-cols-2">
                  {FULL_TABLE_HALVES.map(({ caption, rows }) => (
                    <table key={caption} className="ms-tight-table w-full text-sm tabular-nums">
                      <caption className="mb-2 text-left text-xs font-bold text-muted-blue">{caption}</caption>
                      <thead>
                        <tr className="border-b-2 border-canvas-200 text-navy">
                          <th scope="col" className="py-2.5 px-2 text-left font-black">호봉</th>
                          <th scope="col" className="py-2.5 px-2 text-right font-black">월 봉급액</th>
                        </tr>
                      </thead>
                      <tbody>
                        {rows.map(([hobong, pay]) => (
                          <tr key={hobong} className="border-b border-canvas-100">
                            <th scope="row" className="py-2 px-2 text-left font-bold text-navy whitespace-nowrap">
                              {hobong}호봉
                              {hobong === TEACHER_START_HOBONG && (
                                <span className="ml-1.5 text-[11px] font-bold text-electric">통상 시작</span>
                              )}
                            </th>
                            <td className="py-2 px-2 text-right text-muted-blue whitespace-nowrap">{fmt(pay)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ))}
                </div>
                <p className="text-xs text-faint-blue leading-6 mt-4">
                  ※ 봉급표 금액은 수당을 뺀 기본급입니다. 4년제 교대·사범대를 졸업한 신규 교사는 통상{" "}
                  {TEACHER_START_HOBONG}호봉에서 시작해 매년 1호봉씩 오르고, 군 경력·기간제 경력은 호봉에 가산됩니다.
                  출처:{" "}
                  <a
                    href={LAW_ANNEX_11_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-electric font-bold hover:underline"
                  >
                    공무원보수규정 [별표 11]
                  </a>{" "}
                  · 인사혁신처 2026년 공무원 봉급표. 일반직 9급~1급 전 호봉은{" "}
                  <Link href="/civil-servant-pay-2026#general-full-table" data-msy-module="pay-full-next" className="text-electric font-bold hover:underline">
                    2026 공무원 봉급표 전체
                  </Link>
                  에서, 2027년 금액은{" "}
                  <Link href="/teacher-pay-2027" data-msy-module="pay-full-next" className="text-electric font-bold hover:underline">
                    {PAY_2027_CONFIRMED ? "2027 교사 봉급표" : "2027 교사 봉급표 예상"}
                  </Link>
                  에서 볼 수 있습니다.
                </p>
              </div>
            </details>

            <RelatedCalculators currentPath="/teacher-pay-2026" />

            {/* 인용 복사 — R2 B4 (운영자 승인 2026-08-31): 데이터 변수 기반 빌드타임 생성 */}
            <div className="mt-8">
              <CitationCopyButton
                quote={`2026년 교사(유·초·중등 교원) 월 봉급은 신규 교사 통상 시작인 ${FIRST_ROW[0]}호봉 ${FIRST_ROW[1].toLocaleString("ko-KR")}원, 최고 ${LAST_ROW[0]}호봉 ${LAST_ROW[1].toLocaleString("ko-KR")}원이며, 담임수당은 월 ${TEACHER_ALLOWANCE_2026.homeroom.toLocaleString("ko-KR")}원이다 — 봉급: 공무원보수규정 별표 11, 담임수당: 공무원수당 등에 관한 규정 별표 11 기준.`}
                path="/teacher-pay-2026"
                quoteId="teacher-pay-range"
                sourceLabel="교사 호봉표"
              />
            </div>

            <div className="mt-8">
              <ShareButtons
                title="2026 교사 호봉표 — 유·초·중등 교원 월급"
                description={`신규 ${FIRST_ROW[0]}호봉 ${Math.floor(FIRST_ROW[1] / 10000)}만원·${ROW_30[0]}호봉 ${Math.floor(ROW_30[1] / 10000)}만원, 담임·보직수당 구조 총정리`}
              />
            </div>
            {/* 세후 월급 계산기 역링크 — 광고 아래 마지막 줄 (2026-09-27) */}
            <p className="mt-8 text-sm text-muted-blue dark:text-canvas-300">
              교직수당·담임 가산금과 공무원연금 기여금을 반영한 교사 세후 월급은{" "}
              <Link href="/calc/civil-servant-net-pay#teacher" className="font-bold text-electric hover:underline">
                교사 실수령액 계산기
              </Link>
              에서 호봉별로 바로 계산할 수 있습니다.{" "}
              {PAY_2027_CONFIRMED ? (
                <>
                  2027년 교사 봉급표는 공포돼 확정됐습니다. 1~40호봉 금액은{" "}
                  <Link href="/teacher-pay-2027" className="font-bold text-electric hover:underline">
                    2027 교사 봉급표
                  </Link>
                </>
              ) : (
                <>
                  2027년 예산은 공무원 총보수 3.9% 인상으로 2026년 12월 2일 국회를 통과했으며, 2027년 교사 봉급은 개정된
                  공무원보수규정이 공포되면 확정됩니다. 일반직 기준 금액은{" "}
                  <Link href="/civil-servant-pay-2027" className="font-bold text-electric hover:underline">
                    2027 공무원 봉급표
                  </Link>
                </>
              )}
              에 있습니다.
            </p>

            {/* 2026 교원 수당 한눈에 (RL-12 T14b, 운영자 승인 2026-11-13 질문 2) — 본문 칼럼 맨 끝, 마지막 광고 아래·사이드바 앞 */}
            <section id="teacher-allowances" className="mt-10 mb-12 p-6 sm:p-8 bg-white rounded-3xl border border-canvas-200">
              <h2 className="text-xl font-black text-navy mb-2">2026 교원 수당 한눈에</h2>
              <p className="text-xs text-faint-blue mb-5">
                호봉표(기본급) 위에 더해지는 주요 수당 · 유치원·초·중·고 교원 공통
              </p>
              <div className="overflow-x-auto">
                <table className="ms-tight-table w-full text-sm sm:min-w-[320px]">
                  <thead>
                    <tr className="border-b-2 border-canvas-200 text-navy">
                      <th scope="col" className="py-3 px-2 text-left font-black">수당</th>
                      <th scope="col" className="py-3 px-2 text-right font-black">금액</th>
                      <th scope="col" className="py-3 px-2 text-left font-black pl-6">대상·지급</th>
                    </tr>
                  </thead>
                  <tbody>
                    {TEACHER_ALLOWANCE_ROWS.map((row) => (
                      <tr key={row.name} className="border-b border-canvas-100">
                        <td className="py-2.5 px-2 font-bold text-navy">{row.name}</td>
                        <td className="py-2.5 px-2 text-right text-muted-blue tabular-nums">{row.amount}</td>
                        <td className="py-2.5 px-2 pl-6 text-xs text-faint-blue">{row.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-faint-blue mt-4">
                출처: {PAY_PAGE_ALLOWANCE_SOURCE_2026.regulation}({PAY_PAGE_ALLOWANCE_SOURCE_2026.decree},{" "}
                {PAY_PAGE_ALLOWANCE_SOURCE_2026.effectiveOn} 시행) 별표 2·5·11·15 · 확인일 {PAY_PAGE_ALLOWANCE_SOURCE_2026.checkedOn}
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
