// src/app/military-pay-2026/page.tsx
// 2026 군인 월급 허브 — "병장 월급"·"군인 월급" 에버그린 수요 (2026-08-30 승인 배치 ⑤).
// 데이터: src/lib/civilServantPay.ts (공무원보수규정 별표 13 원문, 3중 교차검증).
// 광고: civil-servant-pay-2026 표준 배치 복제 (운영자 승인 2026-08-30).
//
// ★ 2027 전환: 별표 13 이 공포된 날 `python scripts/law_pay_tables.py 2027` 이 militaryPayFull.ts 에 2027 칸을 만들면 title·description·
//   배지·H1·첫 문장·병 네 칸·간부 두 칸·FAQ·공유 문구와 마지막 광고 아래 글(OfficerPaySections)이 모두 2027년 금액으로 바뀐다
//   (militaryNetPay.ts MILITARY_YEAR). 광고 위의 글은 어느 폭에서도 줄이 늘지 않게 지금 글보다 짧게 적었다.
//   손으로 볼 것: 장병내일준비적금 매칭 한도 55만원이 2027년에도 같은지(국방부 자료), 병 봉급 네 값을 원문과 눈으로 대조.
// ★ 2027 초급간부 처우 섹션(Budget2027Section, #budget-2027 · 데이터 src/lib/militaryBudget2027.ts, RL-13 2026-11-15):
//   본문 컬럼 맨 끝(역링크 뒤, 마지막 광고 아래). 예산은 2026-12-02 국회 통과. 상태 줄과 병 봉급 줄은 2027 별표 13 이 들어오면
//   저절로 확정 문장이 된다. 각 행 status '정부안'→'확정'은 의결 결과 원문을 대조한 뒤 손으로 바꾼다.

import type { Metadata } from "next";
import Link from "@/components/AppLink";
import { Shield, Calendar, Calculator, FileText, ArrowRight, PiggyBank } from "lucide-react";
import { buildPageMetadata } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import PublishedMeta from "@/components/PublishedMeta";
import { breadcrumbLd, faqLd, articleLd, datasetLd, speakableLd } from "@/lib/structuredData";
import { CITATION_POLICY_URL } from "@/lib/citationPolicy";
import RelatedCalculators from "@/components/RelatedCalculators";
import { InArticleAd, HomeTopAd, GuideMidAd, SidebarAd } from "@/components/AdPlacement";
import CoupangBanner from "@/components/CoupangBanner";
import ShareButtons from "@/components/ShareButtons";
import { MILITARY_SAVINGS_2026 } from "@/lib/civilServantPay";
import { MILITARY_PAY_FULL } from "@/lib/militaryPayFull";
import { ENLISTED_PAY, MILITARY_2027_CONFIRMED, MILITARY_MEAL, MILITARY_YEAR, militaryPayOf, officerPay } from "@/lib/militaryNetPay";
import { RULES_IN_FORCE_2027, man } from "@/lib/publicPay2027";
import CitationCopyButton from "@/components/CitationCopyButton";
import MilitaryPayFullTable from "@/components/MilitaryPayFullTable";
import SavingsCalc from "./SavingsCalc";
import Budget2027Section from "./Budget2027Section";
import OfficerPaySections from "./OfficerPaySections";
import RankPayLinks from "@/components/RankPayLinks";

const fmt = (n: number) => n.toLocaleString("ko-KR");
/** 만원 표기 — 1,500,000 → 150, 1,558,500 → 155.85 */
const manwon = (n: number) => Number((n / 10000).toFixed(2)).toLocaleString("ko-KR");

// 별표 13 의 금액 — 2027년 표가 들어오면 2027년
const { amended } = MILITARY_PAY_FULL[MILITARY_YEAR]!;
const [AMENDED_YEAR, AMENDED_MONTH, AMENDED_DAY] = amended.split("-").map(Number);
const SERGEANT = militaryPayOf("하사", 1, MILITARY_YEAR);
const SECOND_LIEUTENANT = militaryPayOf("소위", 1, MILITARY_YEAR);
/** 병장 봉급에 적금 매칭 한도를 더한 월 금액 — 2026년 205만원 */
const WITH_SAVINGS = ENLISTED_PAY.병장 + MILITARY_SAVINGS_2026.monthlyCap;
const before2026 = MILITARY_PAY_FULL[2026]!.extra;
/** 2027년 병 봉급이 2026년과 같은가 */
const SAME_AS_2026 = MILITARY_2027_CONFIRMED && (["이등병", "일등병", "상등병", "병장"] as const).every((name) => MILITARY_PAY_FULL[2027]!.extra[name] === before2026[name]);
const netPayOf = (rank: "하사" | "소위") =>
  man(officerPay({ rank, hobong: 1, years: 0, hours: 10 }, { year: MILITARY_YEAR, rules: MILITARY_2027_CONFIRMED ? RULES_IN_FORCE_2027 : undefined }).net);

const PAGE_TITLE = MILITARY_2027_CONFIRMED ? "2027 군인 월급표 — 병장부터 대령까지, 간부 세후" : "2027 군인 월급(확정 전) — 병장·하사 봉급과 월급날";
const PAGE_DESCRIPTION = MILITARY_2027_CONFIRMED
  ? `2027년 군인 봉급표가 확정됐습니다. 병장 월 ${fmt(ENLISTED_PAY.병장)}원, 하사 1호봉 ${fmt(SERGEANT)}원. 이병부터 대령까지 모든 호봉과 간부 세후, 1월 8일 월급날과 정근수당을 한 페이지에 담았습니다.`
  : "2027년 병장·하사·소위 월급은 공무원보수규정 별표 13이 공포되면 확정됩니다. 그때까지 볼 2026년 전체 봉급표와 간부 세후, 1월 8일 월급날과 정근수당, 초급간부 5.9% 인상 읽는 법을 정리했습니다.";

export const metadata: Metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: "/military-pay-2026",
  ogType: "article",
  publishedTime: "2026-08-30",
  modifiedTime: "2026-12-26",
  keywords: [
    "2027 군인 월급",
    "군인 월급날",
    "군인 월급 2026",
    "병장 월급",
    "이병 월급",
    "군대 월급",
    "장병내일준비적금",
    "하사 월급",
    "소위 월급",
    "군인 봉급표",
  ],
});

const FAQ_ITEMS = [
  MILITARY_2027_CONFIRMED
    ? {
        question: "2027년 병장 월급은 얼마인가요?",
        answer: `2027년 병장 월 봉급은 ${fmt(ENLISTED_PAY.병장)}원입니다(이병 ${manwon(ENLISTED_PAY.이병)}만·일병 ${manwon(ENLISTED_PAY.일병)}만·상병 ${manwon(ENLISTED_PAY.상병)}만원${SAME_AS_2026 ? ", 2026년과 같음" : ""}). 여기에 장병내일준비적금에 월 최대 55만원을 납입하면 정부가 납입 원금의 100%를 매칭해 전역할 때 한꺼번에 주므로, 둘을 더하면 월 ${manwon(WITH_SAVINGS)}만원 구조입니다. 매칭 지원금은 월급으로 받는 것이 아니라 전역할 때 받습니다.`,
      }
    : {
    question: "2026년 병장 월급은 얼마인가요?",
    answer:
      "2026년 병장 월 봉급은 1,500,000원입니다(이병 75만·일병 90만·상병 120만원, 2025년과 동일). 여기에 장병내일준비적금에 월 최대 55만원을 납입하면 정부가 납입 원금의 100%를 매칭해 전역 시 일괄 지급하므로, 보도에서 말하는 '병장 205만원'은 봉급 150만원 + 적금 매칭 최대 55만원을 합한 개념입니다. 매칭 지원금은 월급으로 받는 것이 아니라 전역할 때 받습니다.",
  },
  {
    question: "장병내일준비적금은 어떤 구조인가요?",
    answer:
      "복무 중 월 최대 55만원(은행별 한도 30만원이라 2개 은행에 분산 가입)을 납입하면, 2024년 이후 납입분에 대해 정부가 원금의 100%를 매칭 지원금으로 얹어 전역 시 일괄 지급합니다. 예를 들어 18개월간 매월 55만원을 넣으면 원금 990만원 + 매칭 990만원 = 1,980만원(+은행 이자)입니다. 이자소득 비과세 혜택은 2029년 12월 31일 가입분까지 적용됩니다(조세특례제한법 제91조의19, 2026년 12월 22일 공포된 개정으로 3년 연장).",
  },
  {
    question: "하사·소위 첫 월급은 얼마인가요?",
    answer: `${MILITARY_YEAR}년 봉급은 하사 1호봉 ${fmt(SERGEANT)}원, 소위 1호봉 ${fmt(SECOND_LIEUTENANT)}원입니다. 직급보조비, 급식비, 시간외근무 10시간을 더하고 기여금과 보험료, 세금을 빼면 평달에 하사 약 ${netPayOf("하사")}만원, 소위 약 ${netPayOf("소위")}만원이 들어옵니다. 관사에 살지 않으면 주택수당 16만원이 더 나옵니다.${MILITARY_2027_CONFIRMED ? "" : " 2027년 금액은 공무원보수규정 별표 13이 공포되면 확정됩니다."}`,
  },
  {
    question: "병사 월급에서 세금이나 4대보험을 떼나요?",
    answer:
      "의무복무 병사의 봉급은 소득세 비과세이고 4대보험료 공제도 없어 표의 금액을 그대로 받습니다. 다만 장병내일준비적금 납입액 등 본인이 신청한 항목은 급여에서 빠져나갈 수 있습니다. 간부(하사·소위 이상)는 일반 공무원처럼 소득세·기여금 공제가 적용됩니다.",
  },
  {
    question: "병사 월급은 언제 나오나요?",
    answer: `매달 10일입니다. 토요일이나 공휴일이면 그 전날 나오므로 2027년 1월 월급은 1월 8일(금)에, 2월 월급은 2월 10일(수)에 들어옵니다. ${
      MILITARY_2027_CONFIRMED
        ? `2027년 봉급은 이병 ${fmt(ENLISTED_PAY.이병)}원, 일병 ${fmt(ENLISTED_PAY.일병)}원, 상병 ${fmt(ENLISTED_PAY.상병)}원, 병장 ${fmt(ENLISTED_PAY.병장)}원입니다.`
        : "계급별 금액은 공무원보수규정 별표 13으로 정해지며, 2027년 금액은 이 규정이 공포되면 확정됩니다. 2026년 병 봉급은 2025년과 같았습니다."
    }`,
  },
];

export default function MilitaryPay2026Page() {
  return (
    <main className="min-h-screen bg-canvas pb-20 pt-28">
      <JsonLd
        data={[
          breadcrumbLd([
            { name: "홈", path: "/" },
            { name: "군인 월급 2026", path: "/military-pay-2026" },
          ]),
          faqLd(FAQ_ITEMS),
          articleLd({
            title: PAGE_TITLE,
            description: PAGE_DESCRIPTION,
            slug: "military-pay-2026",
            url: "/military-pay-2026",
            publishedDate: "2026-08-30",
            modifiedDate: "2026-12-26",
          }),
          datasetLd({
            name: `${MILITARY_YEAR}년 군인 봉급표 데이터 (병·간부 전 호봉)`,
            description: `공무원보수규정 별표 13 기준 ${MILITARY_YEAR}년 병(이병~병장) 봉급과 하사~소장 계급별 전 호봉 봉급 데이터셋.`,
            url: "/military-pay-2026",
            datePublished: "2026-08-30",
            dateModified: MILITARY_2027_CONFIRMED ? amended : "2026-12-26",
            keywords: ["군인 월급", "병장 월급", "군인 봉급표", "하사 월급"],
            // 사이트 인용 정책 URL — 페이지 인용 복사 상자('출처 표기 시 자유 인용')와 같은 정책 (G3, 2026-11-01)
            license: CITATION_POLICY_URL,
          }),
          speakableLd({ url: "/military-pay-2026", cssSelectors: [".faq-answer"] }),
        ]}
      />

      <div className="page-width">
        {/* 헤더 */}
        <div className="text-center mb-10">
          <p className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-electric-10 text-electric font-bold text-sm mb-6">
            <Calendar className="w-4 h-4" />
            {/* 날짜를 점으로 적어 2026년 글('2026-01-01 시행')보다 좁다 — 좁은 화면에서 줄이 늘지 않게 */}
            {MILITARY_2027_CONFIRMED
              ? `공무원보수규정 별표 13 · ${AMENDED_YEAR}.${AMENDED_MONTH}.${AMENDED_DAY} 공포`
              : "공무원보수규정 별표 13 · 2026-01-01 시행"}
          </p>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-navy mb-4">
            {MILITARY_YEAR} 군인 월급 <span className="text-electric">병사·간부 봉급표</span>
          </h1>
          <PublishedMeta publishedDate="2026-08-30" updatedDate="2026-12-26" className="mb-2" />
          <p className="text-base sm:text-lg text-muted-blue leading-relaxed max-w-2xl mx-auto">
            {`병장 월 봉급 ${manwon(ENLISTED_PAY.병장)}만원에 장병내일준비적금 매칭(월 최대 55만원, 전역 시 일괄)을 더하면 월 ${manwon(WITH_SAVINGS)}만원 구조입니다. 병사 봉급표와 간부 세후 월급, 1월 월급날을 한 페이지에 정리했습니다.`}
          </p>
          <p className="mt-6 inline-block text-xs text-canvas-700 px-4 py-2 bg-canvas-100 rounded-xl border border-canvas-200">
            📚 공식 출처:{" "}
            <a
              href={MILITARY_2027_CONFIRMED ? "https://www.law.go.kr/법령별표서식/(공무원보수규정,별표13)" : "https://www.mpm.go.kr/mpm/info/resultPay/bizSalary/2026/"}
              target="_blank"
              rel="noopener noreferrer"
              className="text-electric font-bold hover:underline"
            >
              {MILITARY_2027_CONFIRMED ? "보수규정 별표 13" : "인사혁신처 2026년 공무원 봉급표"}
            </a>{" "}
            · 국방부 장병내일준비적금 안내 (기준일 2026-08-30)
          </p>
        </div>

        <HomeTopAd />

        {/* 데스크톱 2컬럼 — civil-servant-pay-2026 정본 패턴 (표준 배치 복제) */}
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-10 xl:gap-14">
          <div className="min-w-0 max-w-3xl mx-auto lg:mx-0 w-full">
            {/* 병 봉급표 */}
            <section className="mt-10 mb-12 p-6 sm:p-8 bg-white rounded-3xl border border-canvas-200">
              <h2 className="text-xl font-black text-navy mb-2 flex items-center gap-2">
                <Shield className="w-5 h-5 text-electric" />
                {MILITARY_YEAR} 병사 월급표 (이병~병장)
              </h2>
              <p className="text-xs text-faint-blue mb-5">
                단위: 원(월 봉급액) · 출처: 공무원보수규정 별표 13
                {MILITARY_2027_CONFIRMED ? (SAME_AS_2026 ? " — 2026년과 같음" : "") : " — 2025년과 동일(동결)"}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {Object.entries(ENLISTED_PAY).map(([rank, pay]) => (
                  <div key={rank} className="px-2 py-4 sm:px-4 bg-canvas rounded-2xl text-center">
                    <p className="text-sm font-bold text-faint-blue mb-1">{rank}</p>
                    <p className="text-lg font-black text-navy tabular-nums whitespace-nowrap">{fmt(pay)}원</p>
                  </div>
                ))}
              </div>
              <p className="text-xs text-faint-blue mt-4">
                ※ 병 봉급은 소득세 비과세·4대보험 공제 없음 — 표의 금액을 그대로 수령합니다.
                {MILITARY_2027_CONFIRMED && !SAME_AS_2026
                  ? ` 병장은 장병내일준비적금 매칭 최대 55만원(전역 시 일괄 수령)을 합하면 월 ${manwon(WITH_SAVINGS)}만원 구조입니다.`
                  : " “병장 205만원” 보도는 봉급 150만원 + 장병내일준비적금 매칭 최대 55만원(전역 시 일괄 수령)을 합한 구조입니다."}
              </p>
            </section>

            {/* 적금 계산기 */}
            <section className="mb-12">
              <h2 className="text-xl font-black text-navy mb-2 flex items-center gap-2">
                <PiggyBank className="w-5 h-5 text-electric" />
                장병내일준비적금 — 전역 시 얼마 받나?
              </h2>
              <p className="text-sm text-muted-blue leading-relaxed mb-5">
                월 최대 {fmt(MILITARY_SAVINGS_2026.monthlyCap)}원 납입 시 정부가{" "}
                <strong className="text-navy">납입 원금의 100%</strong>를 매칭해 전역 시 일괄
                지급합니다. 복무 기간과 월 납입액을 넣어보세요.
              </p>
              <SavingsCalc />
            </section>

            {/* 간부 초임 */}
            <section className="mb-12 p-6 sm:p-8 bg-white rounded-3xl border border-canvas-200">
              <h2 className="text-xl font-black text-navy mb-2">부사관·장교 첫 월급 ({MILITARY_YEAR})</h2>
              <p className="text-xs text-faint-blue mb-5">단위: 원(월 봉급액) · 별표 13</p>
              <div className="grid grid-cols-2 gap-3">
                {([["하사 1호봉", SERGEANT], ["소위 1호봉", SECOND_LIEUTENANT]] as const).map(([rank, pay]) => (
                  <div key={rank} className="px-2 py-4 sm:px-4 bg-canvas rounded-2xl text-center">
                    <p className="text-sm font-bold text-faint-blue mb-1">{rank}</p>
                    <p className="text-lg font-black text-navy tabular-nums whitespace-nowrap">{fmt(pay)}원</p>
                  </div>
                ))}
              </div>
              <p className="text-xs text-faint-blue mt-4">
                {`※ 간부는 봉급 외 급식비(월 ${MILITARY_MEAL[MILITARY_YEAR] / 10_000}만원)·직급보조비·특수근무 수당이 더해지고, 일반 공무원처럼 소득세·기여금이 공제됩니다. 하사부터 소장까지 모든 호봉은 `}
                <a href="#all-ranks" className="text-electric font-bold hover:underline">
                  아래 봉급표 전체
                </a>
                에서 확인하세요.
              </p>
            </section>

            <InArticleAd />

            {/* 해설 */}
            <section className="mt-10 mb-12 prose prose-slate">
              <h2 className="text-lg font-black text-navy mb-3">
                병사 월급, 어떻게 확인하고 어떻게 굴리나
              </h2>
              <p className="text-sm leading-7 text-muted-blue">
                병 봉급은 공무원보수규정 별표 13으로 정해지는 법정 금액입니다.{" "}
                {MILITARY_2027_CONFIRMED
                  ? `2027년 병장 봉급에 장병내일준비적금 매칭(월 한도 55만원의 100%)을 합치면 월 ${manwon(WITH_SAVINGS)}만원 구조입니다.`
                  : "2026년 병 봉급은 동결됐지만, 장병내일준비적금 매칭(월 한도 55만원의 100%)을 합치면 병장 기준 월 205만원 구조가 유지됩니다."}{" "}
                적금은 은행별 한도가 월 30만원이라{" "}
                <strong>2개 은행에 나눠 가입해야 55만원을 채울 수 있고</strong>, 이자소득
                비과세는 2029-12-31 가입분까지입니다.
              </p>
              <p className="text-sm leading-7 text-muted-blue mt-4">
                전역 후 첫 직장 월급이 궁금하다면{" "}
                <Link href="/table/2026/monthly" className="text-electric font-bold hover:underline">
                  2026 월급 실수령액 표
                </Link>
                에서, 공무원 시험을 준비 중이라면{" "}
                <Link href="/civil-servant-pay-2026" className="text-electric font-bold hover:underline">
                  2026 공무원 봉급표
                </Link>
                ·
                <Link href="/police-pay-2026" className="text-electric font-bold hover:underline">
                  경찰 봉급표
                </Link>
                ·
                <Link href="/firefighter-pay-2026" className="text-electric font-bold hover:underline">
                  소방 봉급표
                </Link>
                를 이어서 확인하세요.
              </p>
            </section>

            {/* CTA 카드 */}
            <section className="mb-12 grid grid-cols-1 md:grid-cols-3 gap-4">
              <Link
                href="/civil-servant-pay-2026"
                className="block p-6 bg-electric rounded-3xl text-white hover:bg-blue-600 transition-colors"
              >
                <Calculator className="w-8 h-8 opacity-70 mb-3" />
                <h3 className="text-lg font-black mb-2">공무원 봉급표 2026</h3>
                <p className="text-sm opacity-90">9~5급 호봉별 월급·수당 구조</p>
              </Link>
              <Link
                href="/job/soldier"
                className="block p-6 bg-white border border-canvas-200 rounded-3xl text-navy hover:border-electric transition-colors"
              >
                <FileText className="w-8 h-8 text-electric mb-3" />
                <h3 className="text-lg font-black mb-2">직업군인 연봉 정보</h3>
                <p className="text-sm text-muted-blue">부사관·장교 커리어별 연봉</p>
              </Link>
              <Link
                href="/savings-interest-2026"
                className="block p-6 bg-white border border-canvas-200 rounded-3xl text-navy hover:border-electric transition-colors"
              >
                <FileText className="w-8 h-8 text-electric mb-3" />
                <h3 className="text-lg font-black mb-2">적금 이자 계산기</h3>
                <p className="text-sm text-muted-blue">전역 후 목돈 굴리기</p>
              </Link>
            </section>

            <GuideMidAd />

            {/* FAQ */}
            <section className="mt-10 mb-12">
              <h2 className="text-xl font-black text-navy mb-6">군인 월급 자주 묻는 질문</h2>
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

            <RelatedCalculators currentPath="/military-pay-2026" />

            {/* 인용 복사 — R2 B4 (운영자 승인 2026-08-31): 데이터 변수 기반 빌드타임 생성 */}
            <div className="mt-8">
              <CitationCopyButton
                quote={`${MILITARY_YEAR}년 병장 월 봉급은 ${fmt(ENLISTED_PAY.병장)}원이며, 장병내일준비적금 정부 매칭(월 최대 ${fmt(MILITARY_SAVINGS_2026.monthlyCap)}원, 전역 시 일괄 수령)을 더하면 월 ${fmt(WITH_SAVINGS)}원 구조다 — 공무원보수규정 별표 13 기준.`}
                path="/military-pay-2026"
                quoteId="military-sergeant-pay"
                sourceLabel="군인 월급 봉급표"
              />
            </div>

            <div className="mt-8">
              <ShareButtons
                title={`${MILITARY_YEAR} 군인 월급 — 병장 ${manwon(ENLISTED_PAY.병장)}만원·적금 매칭 총정리`}
                description="병사 봉급표와 장병내일준비적금 전역 시 수령액 계산까지"
              />
            </div>
            {/* 세후 월급 계산기 역링크 — 광고 아래 마지막 줄 (2026-09-27) */}
            <p className="mt-8 text-sm text-muted-blue dark:text-canvas-300">
              병사 월급(비과세·공제 없음)과 공무원 직종별 세후 월급 비교는{" "}
              <Link href="/calc/civil-servant-net-pay#soldier" className="font-bold text-electric hover:underline">
                공무원 월급 실수령액 계산기
              </Link>
              에서 호봉별로 바로 계산할 수 있습니다.
            </p>

            <MilitaryPayFullTable />

            {/* 간부 세후·월급날·인상률·수당 개정 (2026-12-26) — 마지막 광고 아래. 금액은 별표 13 에서 셈한다 */}
            <OfficerPaySections />

            <Budget2027Section />

            {/* 계급별 월급 쪽으로 가는 표 (2026-12-26) — 모든 광고 아래 맨 끝 */}
            <RankPayLinks family="military" className="mt-12" />
          </div>

          {/* Desktop sticky sidebar — civil-servant 동일 조합 */}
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
