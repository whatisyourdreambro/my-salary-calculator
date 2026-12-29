// /calc/civil-servant-net-pay — 공무원 월급 실수령액 계산기 (2026-09-27 신설, 운영자 승인 — 202종 계산기 동결의 단일 예외)
// 정적 라우트(○) 전용 폴더 — /calc/[slug] 보다 우선하며 simpleCalculators 레지스트리(202종)에는 넣지 않는다.
// 광고 순서는 /calc/pension-hike-2027 과 같다: CALC_RESULT(Client 결과 직하) → IN_ARTICLE → GUIDE_MID → (layout) COUPANG → HOME_TOP.
// 본문·FAQ 의 금액은 전부 빌드 시 엔진(civilServantNetPay.ts)·정본 상수에서 계산한다 — 수기 숫자 금지.
// ★ 2027 봉급표가 공포되어 PAY_FULL_2027 에 들어오면 계산기의 바탕이 2027년으로 바뀐다(CIVIL_PAY_YEAR). 이 쪽의 배지·예시·
//   인상 문단·FAQ 와 맨 아래 글(src/components/calc-articles/civil-servant-net-pay.tsx)도 같은 값으로 저절로 바뀌고, 광고 위 글은
//   지금보다 길어지지 않는다. 손으로 고칠 것은 없다(시험: pay2027Rehearsal.test.ts).
// ★ 갱신 체크포인트: 개정 수당규정 공포(ALLOWANCE_DECREE_2027) · 4월 30일 기준소득월액 평균액 고시.

import type { Metadata } from "next";
import Link from "@/components/AppLink";
import { buildToolMetadata } from "@/lib/seo";
import { softwareApplicationLd, autoBreadcrumbLd, faqLd } from "@/lib/structuredData";
import JsonLd from "@/components/JsonLd";
import RelatedCalculators from "@/components/RelatedCalculators";
import { GuideMidAd, InArticleAd } from "@/components/AdPlacement";
import { Landmark, Info } from "lucide-react";
import CivilNetPayClient from "./Client";
import { CIVIL_DEFAULT_INPUT, CIVIL_PAY_YEAR, civilRulesOf, computeCivilNetPay, overtimeHourly, previewCivilNetPay2027 } from "@/lib/civilServantNetPay";
import {
  CIVIL_FAMILY_ALLOWANCE_2026,
  CIVIL_HAZARD_ALLOWANCE_2026,
  CIVIL_HOLIDAY_BONUS_RATE_2026,
  CIVIL_MEAL_ALLOWANCE_2026,
  CIVIL_MEAL_NONTAX_CAP_2026,
  CIVIL_PENSION_2026,
  CIVIL_POSITION_ALLOWANCE_2026,
  CIVIL_TEACHER_ALLOWANCE_2026,
} from "@/lib/civilServantAllowances2026";
import { RAISE_2027_BUDGET } from "@/lib/civilServantPay";
import { PAY_APPROVAL_2027 } from "@/lib/payTablesFull2027";
import { ALLOWANCE_2027_CONFIRMED, PAY_2027_DATE, payCase } from "@/lib/publicPay2027";
import { staticRouteLastModified } from "@/app/sitemap";

const PATH = "/calc/civil-servant-net-pay";
const NAME = "공무원 월급 실수령액 계산기";
const won = (n: number) => `${Math.round(n).toLocaleString("ko-KR")}원`;
const pct = (rate: number) => `${Math.round(rate * 1000) / 10}%`;

// 빌드 시 계산 — 기본값(9급 1호봉·재직 2년 미만·본인만·시간외 정액분 10시간)
const A = computeCivilNetPay(CIVIL_DEFAULT_INPUT, { year: CIVIL_PAY_YEAR });
const A26 = computeCivilNetPay(CIVIL_DEFAULT_INPUT);
/** 2027년 예상 — 봉급표가 공포되면 null */
const A27 = previewCivilNetPay2027(CIVIL_DEFAULT_INPUT);
/** 9급 3호봉(근무 2년)의 2027년 정근수당·명절휴가비 — 공포 전에는 예상 봉급 */
const STEP3 = payCase({ name: "9급", hobong: 3, years: 2, hours: 10 }).annual;
/** 수당 표의 해 — 수당규정은 봉급표와 다른 날 공포될 수 있다 */
const ALLOWANCE_YEAR = ALLOWANCE_2027_CONFIRMED ? 2027 : 2026;
const HAZARD_SURCHARGE = civilRulesOf(ALLOWANCE_YEAR).hazardSurcharge;
/** 인사혁신처가 밝힌 9급 초임 연 보수(만원) — 우리 계산과 같은 수준일 때만 함께 적는다 */
const OFFICIAL_ENTRY_YEARLY = CIVIL_PAY_YEAR === 2026 ? 3428 : (PAY_APPROVAL_2027?.entryYearly ?? null);
const ENTRY_YEARLY = Math.round(A.annual.annualGross / 1e4);
const MATCHES_OFFICIAL = OFFICIAL_ENTRY_YEARLY !== null && Math.abs(OFFICIAL_ENTRY_YEARLY - ENTRY_YEARLY) <= 5;
const itemOf = (key: string) => A.items.find((item) => item.key === key)?.amount ?? 0;
const RAISE = pct(RAISE_2027_BUDGET);
const MAX_CONTRIBUTION = Math.round(CIVIL_PENSION_2026.cap * CIVIL_PENSION_2026.rate);

const ALLOWANCE_ROWS: ReadonlyArray<{ name: string; amount: string; basis: string }> = [
  { name: "정액급식비", amount: `월 ${won(CIVIL_MEAL_ALLOWANCE_2026)} (비과세)`, basis: "제18조" },
  {
    name: "직급보조비",
    amount: `9·8급 ${won(CIVIL_POSITION_ALLOWANCE_2026.general[0])} · 7급 ${won(CIVIL_POSITION_ALLOWANCE_2026.general[2])} · 6급 ${won(CIVIL_POSITION_ALLOWANCE_2026.general[3])} · 5급 ${won(CIVIL_POSITION_ALLOWANCE_2026.general[4])}`,
    basis: "제18조의6·별표 15",
  },
  {
    name: "가족수당",
    amount: `배우자 ${won(CIVIL_FAMILY_ALLOWANCE_2026.spouse)} · 첫째 ${won(CIVIL_FAMILY_ALLOWANCE_2026.firstChild)} · 둘째 ${won(CIVIL_FAMILY_ALLOWANCE_2026.secondChild)} · 셋째 이후 ${won(CIVIL_FAMILY_ALLOWANCE_2026.thirdPlusChild)} · 기타 1명 ${won(CIVIL_FAMILY_ALLOWANCE_2026.otherEach)}`,
    basis: "제10조·별표 5",
  },
  { name: "정근수당 가산금", amount: `재직 5년 미만 월 ${won(itemOf("jeonggeunAddon"))}부터`, basis: "별표 2 제2호" },
  { name: "명절휴가비", amount: `설·추석 각 월봉급액의 ${pct(CIVIL_HOLIDAY_BONUS_RATE_2026)}`, basis: "제18조의3" },
  {
    name: "교직수당 (교사)",
    amount: `${won(CIVIL_TEACHER_ALLOWANCE_2026.teaching)} + 담임 ${won(CIVIL_TEACHER_ALLOWANCE_2026.homeroom)} · 보직교사 ${won(CIVIL_TEACHER_ALLOWANCE_2026.headTeacher)}`,
    basis: "별표 11 다목",
  },
  {
    name: "위험근무수당 (경찰·소방)",
    amount: `갑종 ${won(CIVIL_HAZARD_ALLOWANCE_2026.gap)} + 가산금 ${won(HAZARD_SURCHARGE)}`,
    basis: "제13조·별표 8·9",
  },
  { name: "시간외근무수당", amount: `9급 1시간 ${won(overtimeHourly("general", 0, 1, ALLOWANCE_YEAR))} (정액분 월 10시간)`, basis: "제15조·별표 12" },
];

const FAQ_ITEMS = [
  {
    question: "9급 1호봉 실수령액은 얼마인가요?",
    answer: `재직 2년 미만·본인만·시간외근무 정액분 10시간 기준으로 일반 달 월 실수령액은 약 ${won(A.net)}입니다. 세전 월 지급액 ${won(A.grossMonthly)}(봉급 ${won(A.pay)} + 직급보조비 ${won(itemOf("position"))} + 정근수당 가산금 ${won(itemOf("jeonggeunAddon"))} + 시간외근무수당 ${won(A.overtime)} + 정액급식비 ${won(itemOf("meal"))})에서 공무원연금 기여금 ${won(A.contribution)}, 건강·장기요양보험 ${won(A.health + A.longTermCare)}, 소득세·지방소득세 ${won(A.incomeTax + A.localIncomeTax)}을 뺀 금액입니다.`,
  },
  {
    question: "공무원연금 기여금 9%와 상한은?",
    answer: `기여금은 기준소득월액의 9%입니다(공무원연금법 제67조). 기준소득월액은 공무원 전체 평균액의 160%를 넘을 수 없어 2026년 5월~2027년 4월 상한은 ${won(CIVIL_PENSION_2026.cap)}(평균액 ${won(CIVIL_PENSION_2026.avgBaseIncome)} × 160%), 월 기여금 최대는 ${won(MAX_CONTRIBUTION)}입니다. 납부상한은 가입 이력에 따라 33~36년으로 달라집니다. 재직 연수로 자동 판정하지 않으며 공무원연금공단에서 납부완료를 확인한 경우에만 계산기의 납부완료를 선택하세요. 기준소득월액은 전년도 과세소득을 바탕으로 매년 5월 새로 정해지므로 이 계산기는 ${CIVIL_PAY_YEAR}년 보수로 추정합니다.`,
  },
  {
    question: "정액급식비에도 세금이 붙나요?",
    answer: `아니요. 정액급식비는 월 ${won(CIVIL_MEAL_ALLOWANCE_2026)}(수당 규정 제18조)으로 소득세법상 식사대 비과세 한도(월 ${won(CIVIL_MEAL_NONTAX_CAP_2026)} 이하, 제12조제3호러목) 안이라 전액 비과세입니다. 직급보조비·가족수당·정근수당 가산금·시간외근무수당 등 나머지 수당은 과세됩니다.`,
  },
  {
    question: "명절휴가비·정근수당은 언제 얼마 나오나요?",
    answer: `정근수당은 1월과 7월 월급날에 근무연수에 따라 봉급의 10~50%가 나옵니다. 명절휴가비는 설과 추석에 봉급의 ${pct(CIVIL_HOLIDAY_BONUS_RATE_2026)}이고, 월급날이나 명절 앞뒤 15일 안에서 기관장이 정한 날에 나옵니다. 2027년 설은 2월 7일이라 1월 23일부터 2월 22일 사이입니다. 9급 3호봉(근무 2년)이면 ${PAY_2027_DATE ? "2027년 봉급으로" : "2027년 예상 봉급으로"} 정근수당 ${won(STEP3.jeonggeunEach)}, 명절휴가비 ${won(STEP3.holidayBonusEach)}입니다. 급수별 금액과 세후 입금액은 이 페이지 맨 아래 표에 있습니다.`,
  },
  {
    question: "2027년 공무원 월급은 언제 나오나요?",
    answer: `기관마다 다릅니다. 국방부는 10일, 학교와 교육청은 17일, 행정안전부·법무부 등 별표에 적힌 기관과 지방공무원은 20일, 그 밖의 기관은 25일이고 토요일이나 공휴일이면 그 전날입니다. 2027년 1월에는 8일(금), 15일(금), 20일(수), 25일(월)입니다. ${
      PAY_2027_DATE
        ? `2027년 봉급표는 ${PAY_2027_DATE} 공포됐고, 9급 1호봉 봉급은 월 ${won(A.pay)}입니다.`
        : `봉급은 총보수 ${RAISE} 인상이 담긴 2027년 예산이 2026년 12월 2일 국회를 통과했고, 급수·호봉별 금액은 공무원보수규정이 공포되면 확정됩니다.`
    }`,
  },
];

export const metadata: Metadata = buildToolMetadata({
  name: NAME,
  tagline: "9급·교사·경찰·소방 호봉별 세후 월급",
  title: "공무원 실수령액 계산기 2027 — 정근수당·명절휴가비",
  description:
    "급수와 호봉으로 공무원 월급 실수령액을 계산합니다. 2027년 1월 정근수당과 설 명절휴가비가 붙은 달의 세후 입금액, 기관별 월급날, 휴직이나 중간 임용 때 정근수당까지 표로 정리했습니다.",
  path: PATH,
  keywords: [
    "공무원 실수령액",
    "공무원 월급 실수령액",
    "9급 공무원 실수령액",
    "공무원 월급 계산기",
    "교사 실수령액",
    "경찰 월급 실수령액",
    "소방관 실수령액",
    "공무원연금 기여금",
    "공무원 정근수당",
    "공무원 월급날",
    "명절휴가비 지급일",
  ],
});

export default function CivilServantNetPayPage() {
  return (
    <>
      <JsonLd
        data={[
          softwareApplicationLd({
            name: NAME,
            description: `${CIVIL_PAY_YEAR} 봉급표와 수당 규정으로 9급~5급·교사·경찰·소방·병사의 세후 월급을 계산합니다.`,
            url: PATH,
            featureList: [
              "호봉별 봉급 + 정액급식비·직급보조비·가족수당·정근수당 가산금",
              "공무원연금 기여금 9%·건강보험·장기요양·소득세 공제",
              "교사 교직수당·담임, 경찰·소방 위험근무수당, 시간외근무수당",
              "정근수당이 붙은 1월, 명절휴가비가 붙은 2월 월급 계산",
              A27 ? "2027 인상률 미리보기" : "2026년 월급과 비교",
            ],
            dateModified: staticRouteLastModified("/calc/civil-servant-net-pay"),
          }),
          autoBreadcrumbLd(PATH, { leafName: NAME }),
          faqLd(FAQ_ITEMS),
        ]}
      />
      <main className="min-h-screen pb-32 pt-24 px-4 font-sans bg-canvas dark:bg-canvas-950">
        <div className="max-w-3xl mx-auto">
          <header data-ms-enter="each" className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-black uppercase tracking-widest mb-5 bg-electric-10 text-electric border border-electric-30">
              <Landmark size={12} /> {CIVIL_PAY_YEAR === ALLOWANCE_YEAR ? `${CIVIL_PAY_YEAR} 봉급표·수당 규정 반영` : `${CIVIL_PAY_YEAR} 봉급표 반영`}
            </div>
            <h1 className="text-4xl sm:text-5xl font-black tracking-tight mb-3 text-navy dark:text-canvas-50" style={{ letterSpacing: "-0.04em" }}>
              공무원 월급 실수령액 계산기
            </h1>
            <p className="text-lg font-medium text-muted-blue dark:text-canvas-300">
              직종·호봉만 고르면 <strong className="text-electric">세후 월급</strong>이 바로 나옵니다
            </p>
          </header>

          <CivilNetPayClient />

          <article className="prose prose-sm sm:prose-base dark:prose-invert max-w-none mb-10 mt-10">
            <h2 className="text-2xl font-black text-navy dark:text-canvas-50 mt-8 mb-4">공무원 월급 실수령액, 이렇게 계산합니다</h2>
            <p className="text-muted-blue dark:text-canvas-300 leading-relaxed">
              공무원 월급은 <strong>봉급표의 봉급</strong>에 매달 나오는 수당(정액급식비·직급보조비·가족수당·정근수당 가산금·시간외근무수당, 교사는
              교직수당, 경찰·소방은 위험근무수당)을 더한 금액입니다. 여기서 <strong>공무원연금 기여금</strong>, 건강보험·장기요양보험료, 소득세와
              지방소득세를 빼면 통장에 들어오는 실수령액이 됩니다. 공무원은 고용보험 대상이 아니고 국민연금 대신 공무원연금에 가입합니다.
            </p>

            <h2 className="text-2xl font-black text-navy dark:text-canvas-50 mt-8 mb-4">{ALLOWANCE_YEAR} 주요 수당 금액 (법령 기준)</h2>
            <div className="not-prose overflow-x-auto">
              <table className="ms-tight-table w-full min-w-[480px] text-sm">
                <thead>
                  <tr className="border-b border-canvas-200 dark:border-canvas-700 text-left text-xs text-faint-blue">
                    <th scope="col" className="py-2 pr-3 font-bold">수당</th>
                    <th scope="col" className="py-2 pr-3 font-bold">월 금액</th>
                    <th scope="col" className="py-2 font-bold">조문 (공무원수당 등에 관한 규정)</th>
                  </tr>
                </thead>
                <tbody>
                  {ALLOWANCE_ROWS.map((row) => (
                    <tr key={row.name} className="border-b border-canvas-100 dark:border-canvas-800 align-top">
                      <td className="py-2 pr-3 font-bold text-navy dark:text-canvas-50 whitespace-nowrap">{row.name}</td>
                      <td className="py-2 pr-3 text-muted-blue dark:text-canvas-300">{row.amount}</td>
                      <td className="py-2 text-xs text-muted-blue dark:text-canvas-300 whitespace-nowrap">{row.basis}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h2 className="text-2xl font-black text-navy dark:text-canvas-50 mt-8 mb-4">공제 항목 — 기여금 9%·건강보험·소득세</h2>
            <ul className="space-y-2 text-muted-blue dark:text-canvas-300">
              <li>
                <strong>공무원연금 기여금</strong>: 기준소득월액의 9%. 상한 {won(CIVIL_PENSION_2026.cap)}(공무원 전체 평균 {won(CIVIL_PENSION_2026.avgBaseIncome)}의
                160%)이라 월 최대 {won(MAX_CONTRIBUTION)}입니다. 납부상한은 가입 이력에 따라 33~36년이며,
                공단에서 납부완료를 확인한 경우에만 기여금을 0원으로 계산합니다. 정근수당용 재직 연수와는 별개입니다.
              </li>
              <li>
                <strong>건강보험·장기요양보험</strong>: 보수월액에 직장가입자 요율을 곱합니다. 이 계산기는 기준소득월액 추정값을 보수월액으로 씁니다.
              </li>
              <li>
                <strong>소득세·지방소득세</strong>: 비과세(정액급식비)를 뺀 과세 월급여로 근로소득 간이세액표를 적용하고, 지방소득세는 소득세의 10%입니다.
              </li>
            </ul>

            <h2 className="text-2xl font-black text-navy dark:text-canvas-50 mt-8 mb-4">예시: 9급 1호봉 신규 실수령액</h2>
            <p className="text-muted-blue dark:text-canvas-300 leading-relaxed">
              재직 2년 미만·부양가족 없음·시간외근무 정액분 10시간 기준입니다.
            </p>
            <ul className="space-y-1 text-muted-blue dark:text-canvas-300">
              <li>
                세전 월 지급액 {won(A.grossMonthly)} = 봉급 {won(A.pay)} + 수당 {won(A.allowanceTotal)}
              </li>
              <li>
                공제 {won(A.deductions)} = 기여금 {won(A.contribution)} + 건강 {won(A.health)} + 장기요양 {won(A.longTermCare)} + 소득세 {won(A.incomeTax)} +
                지방소득세 {won(A.localIncomeTax)}
              </li>
              <li>
                <strong>월 실수령액 {won(A.net)}</strong>
              </li>
              <li>
                명절휴가비·정근수당을 더한 연간 세전 {won(A.annual.annualGross)}
                {MATCHES_OFFICIAL && ` — 인사혁신처가 밝힌 9급 초임 연 보수(약 ${OFFICIAL_ENTRY_YEARLY.toLocaleString("ko-KR")}만원)와 같은 수준입니다.`}
              </li>
            </ul>

            <h2 className="text-2xl font-black text-navy dark:text-canvas-50 mt-8 mb-4">{A27 ? `2027 인상률 ${RAISE} 적용 예상액` : "2027년에 오른 금액"}</h2>
            <p className="text-muted-blue dark:text-canvas-300 leading-relaxed">
              {A27
                ? `2027년 예산의 보수 인상률 ${RAISE}를 단순 적용하면 9급 1호봉 봉급은 ${won(A27.pay)}, 같은 조건 실수령액은 약 ${won(A27.net)}입니다. 저연차 추가 인상은 뺐고, 확정 봉급표는 국무회의 의결 뒤 나옵니다. 급수·호봉별 전망은 `
                : `9급 1호봉 봉급은 2026년보다 ${won(A.pay - A26.pay)} 오른 ${won(A.pay)}, 같은 조건 실수령액은 약 ${won(A.net)}입니다. 급수·호봉별 봉급은 `}
              <Link href="/civil-servant-pay-2027" className="text-electric font-bold hover:underline">
                2027 공무원 봉급표
              </Link>
              {A27 ? ", 확정 봉급표는 " : ", 2026년 금액은 "}
              <Link href="/civil-servant-pay-2026" className="text-electric font-bold hover:underline">
                2026 공무원 봉급표
              </Link>
              에서 확인하세요.
            </p>
          </article>

          {/* 본문-FAQ 사이 광고 */}
          <InArticleAd />

          <section className="mb-10">
            <h2 className="text-2xl font-black text-navy dark:text-canvas-50 mb-5">자주 묻는 질문</h2>
            <div className="space-y-3">
              {FAQ_ITEMS.map((item, idx) => (
                <details key={idx} className="rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-800 p-5 group">
                  <summary className="cursor-pointer font-bold text-navy dark:text-canvas-50 flex items-center justify-between">
                    {item.question}<span className="text-electric group-open:rotate-180 transition-transform">▾</span>
                  </summary>
                  <p className="mt-3 text-muted-blue dark:text-canvas-300 leading-relaxed text-sm">{item.answer}</p>
                </details>
              ))}
            </div>
          </section>

          {/* FAQ 직하 광고 */}
          <GuideMidAd />

          <div className="rounded-2xl p-5 mb-8 flex gap-3 bg-electric-5 border border-electric-20">
            <Info size={18} className="text-electric flex-shrink-0 mt-1" />
            <p className="text-xs text-muted-blue dark:text-canvas-300 leading-relaxed">
              계산값은 추정치입니다. 기준소득월액은 실제로 전년도 과세소득으로 매년 5월 정해지고 건강보험료도 매년 4월 전년도 보수로
              정산되므로 급여명세서와 차이가 날 수 있습니다. 성과상여금·연가보상비·특수지근무수당 등은 기본 계산에 없습니다(고급 설정의 기타 수당으로
              입력). 4급 이상·경정(소방령) 이상·군 간부는 연봉제이거나 봉급표 체계가 달라 제외했습니다 — 각 봉급표 페이지를 참고하세요.
            </p>
          </div>

          <RelatedCalculators currentPath="/calc/civil-servant-net-pay" />
        </div>
      </main>
    </>
  );
}
