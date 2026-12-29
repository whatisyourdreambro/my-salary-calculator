// src/app/salary-raise-2026/page.tsx
//
// '연봉 인상률 2027' — 평균·규모별·업종별 인상률을 공식 통계로 답하고, 내 인상률의 세후 월급을 바로 셈하는 쪽.
// 2026-12-26 다시 씀: 종전에는 계산기 소개와 근거 없는 상황별 인상률(3~6%, 7~12%, 10~20%, 20~40%)이었다.
//  - 숫자는 모두 src/data/payRaiseStats.ts 에서 온다. 세는 사람이 다른 통계는 한 표에 섞지 않는다.
//  - 첫 광고 위의 표는 종전 소개 글 자리에 들어간다. 광고 위의 높이는 어느 폭에서도 종전보다 커지면 안 된다(docs/ad-experiments.md).
//  - 나머지 표는 마지막 광고(MultiplexAd) 아래 RaiseTables.tsx 에 있다.
//  - 세후 금액은 홈 계산기와 같은 엔진·현행 요율(CURRENT_RATES_YEAR)이라 해가 바뀌면 함께 바뀐다.

import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import Link from "@/components/AppLink";
import {
  softwareApplicationLd,
  autoBreadcrumbLd,
  faqLd,
  howToLd,
} from "@/lib/structuredData";
import JsonLd from "@/components/JsonLd";
import RelatedCalculators from "@/components/RelatedCalculators";
import { InArticleAd, HomeTopAd, CalcResultAd, GuideMidAd, MultiplexAd } from "@/components/AdPlacement";
import CoupangBanner from "@/components/CoupangBanner";
import { AlertTriangle, ArrowRight } from "lucide-react";
import SalaryRaiseClient from "./Client";
import RaiseTables from "./RaiseTables";
import { fiveYearGain, netGain } from "./raiseMath";
import ShareButtons from "@/components/ShareButtons";
import { MINIMUM_WAGE_2027 } from "@/config/minimumWage";
import { CURRENT_RATES_YEAR } from "@/config/currentRates";
import {
  AGREED_RISE_2024,
  CPI,
  FIXED_2027,
  FORECAST_2027,
  INCRUIT_2026,
  JOB_PAY_2024_12,
  MOVE_BY_AGE,
  PAY_GROWTH,
} from "@/data/payRaiseStats";

const SITE_URL = "https://www.moneysalary.com";
const PAGE_PATH = "/salary-raise-2026";
const PAGE_TITLE = "연봉 인상률 2027";

const pct = (n: number) => `${n.toFixed(1)}%`;
const man = (won: number) => Math.round(won / 10_000).toLocaleString("ko-KR");
const [ALL, UNDER_300, OVER_300] = PAY_GROWTH;
const [MOVED] = MOVE_BY_AGE;

const PAGE_DESC = `2026년 1~9월 평균 월급은 ${pct(ALL.totalYtd)}, 기본급은 ${pct(ALL.baseYtd)} 올랐습니다. 직원 300명 미만은 ${pct(UNDER_300.totalYtd)}, 300명 이상은 ${pct(OVER_300.totalYtd)}입니다. 업종별 표와 2027년에 정해진 인상률, 세후 월급 계산기까지 한곳에서 봅니다.`;

const GAIN_5 = netGain(50_000_000, 5);
const GAIN_10 = netGain(50_000_000, 10);
const GAIN_HIGH = netGain(120_000_000, 10);
const FIVE_YEAR_GAP = Math.round((fiveYearGain(50_000_000, 5) - fiveYearGain(50_000_000, 3)) / 1_000_000) * 100;

const FAQ_ITEMS = [
  {
    question: "연봉 인상률은 보통 얼마인가요?",
    // 반도체 2사 2026 임금협상은 보도 기준 값만 쓴다(collapsedFaqFacts1115.test.ts).
    // 삼성전자 평균 6.2%(기본 4.1%+성과 2.1%), 5/27 가결 — 주간경향 2026-05-21 weekly.khan.co.kr/article/202605211101011.
    // SK하이닉스 6.3%, 9/9 수정안이 기존 6.3% 유지·9/16 가결 — 디일렉 2026-09-16 thelec.kr/news/articleView.html?idxno=62350.
    answer:
      `고용노동부 조사로 2025년에는 ${pct(ALL.total2025)}, 2026년 1~9월에는 ${pct(ALL.totalYtd)} 올랐습니다. 상여금까지 든 평균 월급의 변화라서, 기본급과 고정 수당만 보면 ${pct(ALL.base2025)}와 ${pct(ALL.baseYtd)}입니다. 평가나 승진처럼 상황마다 몇 %가 오르는지 내는 공식 통계는 없습니다. 2026년 임금협상은 삼성전자 평균 6.2%(기본 4.1%+성과 2.1%), SK하이닉스 6.3%로 타결됐습니다(보도 기준).`,
  },
  {
    question: "중소기업 연봉 인상률은 얼마인가요?",
    answer:
      `매출액으로 나눈 중소기업 일자리의 평균 월급은 2024년 12월 ${JOB_PAY_2024_12.smallMid.monthManwon}만원으로 1년 전보다 ${pct(JOB_PAY_2024_12.smallMid.changePercent)} 올랐습니다(국가데이터처). 더 새로운 값은 직원 수로 나눈 것만 있습니다. 300명 미만 사업체는 2025년에 ${pct(UNDER_300.total2025)}, 2026년 1~9월에 ${pct(UNDER_300.totalYtd)} 올랐습니다. 직원 100~299명 사업체에서 노사가 정한 인상률은 2024년에 ${pct(AGREED_RISE_2024.from100To299)}였습니다.`,
  },
  {
    question: "대기업 연봉 인상률은 얼마인가요?",
    answer:
      `대기업 일자리의 평균 월급은 2024년 12월 ${JOB_PAY_2024_12.large.monthManwon}만원으로 1년 전보다 ${pct(JOB_PAY_2024_12.large.changePercent)} 올랐습니다. 중견기업도 매출액이 중소기업 기준을 넘으면 여기에 들어갑니다. 직원 300명 이상 사업체는 2025년에 ${pct(OVER_300.total2025)}, 2026년 1~9월에 ${pct(OVER_300.totalYtd)} 올랐습니다. 2026년에는 성과급이 크게 늘어서 그렇고, 기본급과 고정 수당은 ${pct(OVER_300.baseYtd)}만 올랐습니다.`,
  },
  {
    question: "2027년 연봉은 몇 % 오르나요?",
    answer:
      `정해진 평균은 없습니다. 확정된 것은 최저임금 ${pct(FIXED_2027.minimumWage)}와 공공기관 총인건비 한도 ${pct(FIXED_2027.publicInstitutions)}입니다. 공무원 보수는 ${pct(FIXED_2027.civilServants)} 인상이 국무회의에서 의결됐습니다. 평균 임금은 정부가 예산을 만들 때 ${pct(FORECAST_2027.government)}, 국회예산정책처가 ${pct(FORECAST_2027.assemblyBudgetOffice)} 오른다고 봤습니다. ${pct(FORECAST_2027.assemblyBudgetOffice)}는 반도체 회사의 성과급까지 넣은 전망입니다.`,
  },
  {
    question: "연봉 10% 오르면 월급은 얼마 느나요?",
    answer:
      `연봉 5,000만원에서 5% 오르면 세후 월급이 약 ${man(GAIN_5.monthly)}만원, 10% 오르면 약 ${man(GAIN_10.monthly)}만원 늘어납니다(${CURRENT_RATES_YEAR}년 요율, 비과세 식대 월 20만원, 본인 1인). 연봉이 높을수록 세율이 높은 구간에 걸려 손에 남는 비율이 줄어듭니다. 다른 연봉은 아래쪽의 세후 월급 표와 위 계산기에서 볼 수 있습니다.`,
  },
  {
    question: "평균 인상률이 7.5%라는 말은 맞나요?",
    answer:
      `연봉이 오른 사람만 모은 평균입니다. 인크루트가 2026년 2월에 직장인 ${INCRUIT_2026.sample.toLocaleString("ko-KR")}명에게 물은 결과이고, 연봉협상을 한 사람 가운데 ${pct(INCRUIT_2026.raised)}가 올랐다고 답했습니다. 같은 조사에서 ${pct(INCRUIT_2026.frozen)}는 동결, ${pct(INCRUIT_2026.cut)}는 삭감이었습니다. 동결된 사람까지 넣은 평균이 아니므로 공식 통계의 3%대와 바로 견주면 안 됩니다.`,
  },
  {
    question: "공공기관 직원 연봉도 3.9% 오르나요?",
    answer:
      "아닙니다. 3.9%는 기관이 2027년에 쓸 수 있는 인건비 전체를 얼마나 늘릴 수 있는지 정한 한도입니다. 한 사람의 인상률은 기관의 임금협약과 직급, 근속에 따라 다릅니다. 임금이 낮은 기관은 1.5%p까지, 통폐합 같은 기능개혁을 하는 기관은 2.0%p까지 더 올릴 수 있습니다.",
  },
  {
    question: "5년 누적 차이는 어떻게 계산되나요?",
    answer:
      "계산기에 넣은 인상률이 다섯 해 동안 이어진다고 보고, 해마다 늘어난 세후 연봉을 지금 연봉의 세후 금액과 견줘 더한 값입니다. 실제로는 해마다 인상률이 달라지므로 어림으로만 보세요. 첫해만 크게 오르는 이직을 넣으면 실제보다 크게 나옵니다.",
  },
];

const HOW_TO_STEPS = [
  {
    name: "현재 연봉 입력",
    text: "세금 떼기 전 지금 연봉을 넣습니다. 기본급과 고정 수당을 더한 금액입니다.",
  },
  {
    name: "인상률 선택",
    text: "회사가 제시한 인상률(%)을 막대나 단추로 고릅니다. 정해지지 않았다면 3%와 5%를 차례로 넣어 견줍니다.",
  },
  {
    name: "세후 차이 확인",
    text: "세후 월급이 얼마나 늘어나는지, 늘어난 연봉 가운데 몇 %가 손에 남는지 봅니다.",
  },
  {
    name: "5년 누적 확인",
    text: "같은 인상률이 다섯 해 이어질 때 늘어나는 세후 금액을 봅니다.",
  },
];

export const metadata: Metadata = {
  // canonical/OG/twitter/robots/hreflang은 buildPageMetadata(src/lib/seo.ts) 정본으로 생성 —
  // 수기 canonical 드리프트 방지. 기존 출력값은 유지되고 헬퍼 자동 필드만 추가된다.
  ...buildPageMetadata({
    title: `${PAGE_TITLE}: 평균·중소기업·대기업·업종별 표`,
    description: PAGE_DESC,
    path: PAGE_PATH,
    ogImage: `${SITE_URL}/api/og?type=tool&name=${encodeURIComponent(PAGE_TITLE)}`,
  }),
  // 페이지 고유 키워드 — 헬퍼의 DEFAULT_KEYWORDS 병합 없이 그대로 쓴다(종전과 같은 방식).
  keywords: [
    "연봉 인상률",
    "연봉 인상률 2027",
    "평균 연봉 인상률",
    "연봉 인상률 평균",
    "중소기업 연봉 인상률",
    "대기업 연봉 인상률",
    "연봉 상승률",
    "임금 인상률 2027",
    "업종별 임금 인상률",
    "연봉협상 인상률",
    "연봉 5프로 인상",
    "연봉 10프로 인상",
    "연봉 인상 계산기",
    "인상 후 실수령",
  ].join(", "),
};

const SCENARIOS = [
  {
    title: `노사가 정한 인상률 ${pct(AGREED_RISE_2024.all)}`,
    desc: "2024년, 직원 100명 이상 사업체, 임금총액 기준. 2025년 최종 값은 아직 없습니다.",
    color: "#A8B9D6",
  },
  {
    title: `물가 ${pct(CPI.janNov2026)}`,
    desc: "2026년 1~11월. 이보다 적게 오르면 실제로는 줄어든 셈입니다.",
    color: "#0145F2",
  },
  {
    title: `이직한 사람의 ${pct(MOVED[1])}`,
    desc: `2024년에 옮긴 뒤 월급이 올랐습니다. ${pct(MOVED[2])}는 줄었습니다.`,
    color: "#7C83FF",
  },
  {
    title: `2027년 최저임금 ${pct(FIXED_2027.minimumWage)}`,
    desc: `시간급 ${MINIMUM_WAGE_2027.hourly.toLocaleString("ko-KR")}원, 월 ${MINIMUM_WAGE_2027.monthly.toLocaleString("ko-KR")}원(주 40시간).`,
    color: "#10B981",
  },
];

const CHECKLIST = [
  "같은 업종, 비슷한 크기의 인상률 확인 (이 쪽 아래 표)",
  "취업규칙·단체협약에 적힌 인상이나 승급이 있는지 확인",
  "내 성과를 금액·건수·기간으로 정리",
  "성과급을 뺀 기본급 인상률로 견주기",
  "목표 인상률의 세후 월급 확인 (위 계산기)",
  "비율(%)과 금액(원)을 함께 말하기",
  "기본급이 막히면 휴가·재택·교육비도 말하기",
  "합의한 금액과 적용 시작 달을 메일로 남기기",
];

export default function SalaryRaisePage() {
  return (
    <>
      <JsonLd
        data={[
          softwareApplicationLd({
            name: "연봉 인상률 계산기",
            description: "지금 연봉과 인상률을 넣으면 인상 뒤 세후 연봉과 월급, 늘어난 금액 가운데 손에 남는 비율, 5년 누적 차이를 셈합니다.",
            url: PAGE_PATH,
          }),
          autoBreadcrumbLd(PAGE_PATH, {
            leafName: PAGE_TITLE,
          }),
          faqLd(FAQ_ITEMS),
          howToLd({
            name: "연봉 인상률로 세후 월급 셈하는 방법",
            description: "지금 연봉과 인상률을 넣고 세후 월급의 차이와 5년 누적 차이를 보는 네 단계.",
            steps: HOW_TO_STEPS,
            totalTime: "PT2M",
          }),
        ]}
      />

      <main className="min-h-screen pb-32 pt-24 px-4 font-sans bg-canvas dark:bg-canvas-950">
        <div className="max-w-2xl mx-auto">
          <header data-ms-enter="each" className="text-center mb-2">
            <h1
              className="text-4xl sm:text-5xl font-black tracking-tight mb-2 md:mb-3 text-navy dark:text-canvas-50"
              style={{ letterSpacing: "-0.04em" }}
            >
              {PAGE_TITLE}
            </h1>
            <p className="text-sm font-medium text-muted-blue dark:text-canvas-300 leading-[1.375rem]">
              고용노동부 조사로 2026년 1~9월 평균 월급은 1년 전보다{" "}
              <strong className="text-electric">{pct(ALL.totalYtd)}</strong> 올랐습니다. 기본급과 고정 수당은{" "}
              <strong className="text-electric">{pct(ALL.baseYtd)}</strong>입니다.
            </p>
            {/* 줄 높이를 줄여 종전 소개 글 자리에 넣은 표. 줄을 더하면 아래 광고가 내려간다 */}
            <table className="mx-auto mt-2 md:mt-4 w-full max-w-md tabular-nums text-navy dark:text-canvas-50 [&_:is(td,th)]:whitespace-nowrap [&_:is(td,th)]:bg-transparent [&_:is(td,th)]:px-1 [&_:is(td,th)]:py-0.5 [&_:is(td,th)]:text-[0.8125rem] [&_:is(td,th)]:leading-[1.125rem]">
              <caption className="sr-only">
                직원 수별 평균 월급 인상률(고용노동부 사업체노동력조사)
              </caption>
              <thead>
                <tr>
                  <th scope="col" className="text-left font-bold text-muted-blue dark:text-canvas-300">직원 수</th>
                  <th scope="col" className="text-right font-bold text-muted-blue dark:text-canvas-300">2025년</th>
                  <th scope="col" className="text-right font-bold text-muted-blue dark:text-canvas-300">2026년 1~9월</th>
                  <th scope="col" className="text-right font-bold text-muted-blue dark:text-canvas-300">그중 기본급</th>
                </tr>
              </thead>
              <tbody>
                {PAY_GROWTH.map((r) => (
                  <tr key={r.size}>
                    <th scope="row" className="text-left font-bold">{r.size}</th>
                    <td className="text-right">{pct(r.total2025)}</td>
                    <td className="text-right font-black text-electric">{pct(r.totalYtd)}</td>
                    <td className="text-right">{pct(r.baseYtd)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </header>

          <HomeTopAd />

          <SalaryRaiseClient />

          <InArticleAd />

          {/* 견줄 때 함께 볼 공식 숫자 네 개 */}
          <section className="mb-10">
            <h2 className="text-2xl font-black text-navy dark:text-canvas-50 mb-5">
              인상률을 견줄 때 함께 볼 숫자
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SCENARIOS.map((s) => (
                <div
                  key={s.title}
                  className="rounded-2xl bg-white dark:bg-canvas-900 p-5 transition-all hover:-translate-y-0.5 hover:shadow-md"
                  style={{ borderLeft: `4px solid ${s.color}` }}
                >
                  <p
                    className="font-black mb-2 text-navy dark:text-canvas-50"
                  >
                    {s.title}
                  </p>
                  <p className="text-xs text-muted-blue leading-relaxed">
                    {s.desc}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <CalcResultAd />

          {/* 협상 체크리스트 */}
          <section className="mb-10">
            <h2 className="text-2xl font-black text-navy dark:text-canvas-50 mb-5">
              연봉협상 전에 확인할 8가지
            </h2>
            <div className="rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-800 p-6">
              <ol className="space-y-3 text-sm">
                {CHECKLIST.map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <div className="flex-shrink-0 w-6 h-6 rounded-md bg-electric-10 flex items-center justify-center font-black text-electric text-xs">
                      {i + 1}
                    </div>
                    <span className="text-muted-blue dark:text-canvas-300 leading-relaxed pt-0.5">
                      {item}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <article className="prose prose-sm sm:prose-base dark:prose-invert max-w-none mb-10">
            <h2 className="text-2xl font-black text-navy dark:text-canvas-50 mt-8 mb-4">
              오른 연봉이 모두 통장에 들어오지는 않습니다
            </h2>
            <p className="text-muted-blue dark:text-canvas-300 leading-relaxed">
              연봉 5,000만원이 10% 오르면 500만원 가운데 약 {man(GAIN_10.yearly)}만원({Math.round(GAIN_10.keptPercent)}%)이
              손에 남습니다. 1억 2,000만원이 10% 오르면 1,200만원 가운데 약 {man(GAIN_HIGH.yearly)}만원(
              {Math.round(GAIN_HIGH.keptPercent)}%)입니다. 소득이 많을수록 세율이 높은 구간에 걸리기 때문입니다. 위 계산기의
              &quot;실수령 유지율&quot;이 이 비율입니다.
            </p>

            <h2 className="text-2xl font-black text-navy dark:text-canvas-50 mt-10 mb-4">
              3%와 5%, 다섯 해 뒤의 차이
            </h2>
            <p className="text-muted-blue dark:text-canvas-300 leading-relaxed">
              연봉 5,000만원이 해마다 3% 오를 때와 5% 오를 때를 견주면, 다섯 해 동안 손에 쥐는 세후 금액이
              약 {FIVE_YEAR_GAP.toLocaleString("ko-KR")}만원 차이 납니다. 올해 기본급은 내년 인상률과 성과급, 퇴직금을
              셈하는 바탕이 되기도 합니다.
            </p>

            <h2 className="text-2xl font-black text-navy dark:text-canvas-50 mt-10 mb-4">
              이직하면 더 오를까
            </h2>
            <p className="text-muted-blue dark:text-canvas-300 leading-relaxed">
              이직할 때 연봉이 평균 몇 % 오르는지 내는 공식 통계는 없습니다. 월급이 오른 사람의 절반쯤은 한 달
              50만원 미만 올랐습니다. 나이와 옮기기 전 월급에 따라 결과가 어떻게 달랐는지는{" "}
              <Link href="/guides/job-change-salary-jump-2026" className="font-bold text-electric hover:underline">
                이직 연봉 인상률 글
              </Link>
              에 표로 정리했습니다.
            </p>

            <h2 className="text-2xl font-black text-navy dark:text-canvas-50 mt-10 mb-4">
              협상할 때 숫자로 말하는 법
            </h2>
            <ul className="space-y-2 text-muted-blue dark:text-canvas-300 leading-relaxed">
              <li>
                <strong>비교할 숫자</strong>: &quot;우리 업종의 월급은 2025년에 (3.4%) 올랐습니다.&quot; 업종마다 다른
                값은 아래 표에 있습니다.
              </li>
              <li>
                <strong>내 성과</strong>: &quot;제가 맡은 뒤 처리 시간이 (20%) 줄었습니다.&quot;처럼 달라진 결과를
                말합니다.
              </li>
              <li>
                <strong>원하는 금액</strong>: &quot;12%&quot;보다 &quot;연 600만원, 한 달 50만원&quot;이 서로 헷갈리지
                않습니다.
              </li>
              <li>
                <strong>막혔을 때</strong>: 다시 논의할 날짜와 그때까지의 목표를 정해 메일로 남깁니다.
              </li>
            </ul>
          </article>

          <GuideMidAd />

          {/* 경고 */}
          <div className="rounded-2xl p-5 mb-8 flex gap-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800">
            <AlertTriangle
              size={20}
              className="text-amber-600 dark:text-amber-400 flex-shrink-0 mt-1"
              aria-hidden
            />
            <div>
              <p className="font-black text-amber-900 dark:text-amber-200 mb-1">
                참고용 계산입니다
              </p>
              <p className="text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
                세후 금액은 {CURRENT_RATES_YEAR}년 4대보험 요율과 간이세액표로 셈했습니다(비과세 식대 월
                20만원, 본인 1인). 부양가족, 연말정산 공제, 회사의 비과세 항목에 따라 다릅니다. 5년 누적은
                같은 인상률이 이어진다고 본 값입니다.
              </p>
            </div>
          </div>

          {/* 관련 페이지 */}
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-10">
            <Link
              href="/guides/salary-negotiation-real-scripts-2026"
              className="block p-5 bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-800 rounded-2xl hover:border-electric transition-colors group"
            >
              <p className="text-xs font-black uppercase tracking-widest text-electric mb-2">
                결렬됐다면
              </p>
              <p className="font-bold text-navy dark:text-canvas-50 text-sm mb-1">
                연봉협상 결렬
              </p>
              <p className="text-xs text-muted-blue mb-3">
                작년 연봉과 실업급여, 다시 말하는 법
              </p>
              <span className="text-xs font-bold text-electric inline-flex items-center gap-1">
                자세히 보기{" "}
                <ArrowRight
                  className="w-3 h-3 group-hover:translate-x-0.5 transition-transform"
                  aria-hidden
                />
              </span>
            </Link>
            <Link
              href="/guides/salary-negotiation-secret"
              className="block p-5 bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-800 rounded-2xl hover:border-electric transition-colors group"
            >
              <p className="text-xs font-black uppercase tracking-widest text-electric mb-2">
                그대로거나 깎였다면
              </p>
              <p className="font-bold text-navy dark:text-canvas-50 text-sm mb-1">
                연봉 동결·삭감
              </p>
              <p className="text-xs text-muted-blue mb-3">
                되는 경우와 안 되는 경우
              </p>
              <span className="text-xs font-bold text-electric inline-flex items-center gap-1">
                자세히 보기{" "}
                <ArrowRight
                  className="w-3 h-3 group-hover:translate-x-0.5 transition-transform"
                  aria-hidden
                />
              </span>
            </Link>
            <Link
              href="/guides/work-contract-check-7-2026"
              className="block p-5 bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-800 rounded-2xl hover:border-electric transition-colors group"
            >
              <p className="text-xs font-black uppercase tracking-widest text-electric mb-2">
                계약서를 받았다면
              </p>
              <p className="font-bold text-navy dark:text-canvas-50 text-sm mb-1">
                연봉 계약서
              </p>
              <p className="text-xs text-muted-blue mb-3">
                근로계약서와의 차이, 서명 전 확인
              </p>
              <span className="text-xs font-bold text-electric inline-flex items-center gap-1">
                자세히 보기{" "}
                <ArrowRight
                  className="w-3 h-3 group-hover:translate-x-0.5 transition-transform"
                  aria-hidden
                />
              </span>
            </Link>
            <Link
              href="/calc/offer-compare"
              className="block p-5 bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-800 rounded-2xl hover:border-electric transition-colors group"
            >
              <p className="text-xs font-black uppercase tracking-widest text-electric mb-2">
                옮긴다면
              </p>
              <p className="font-bold text-navy dark:text-canvas-50 text-sm mb-1">
                이직 오퍼 비교 계산기
              </p>
              <p className="text-xs text-muted-blue mb-3">
                제안받은 연봉들의 세후 차이
              </p>
              <span className="text-xs font-bold text-electric inline-flex items-center gap-1">
                계산하기{" "}
                <ArrowRight
                  className="w-3 h-3 group-hover:translate-x-0.5 transition-transform"
                  aria-hidden
                />
              </span>
            </Link>
          </section>

          <CoupangBanner
            responsive={{ mobile: "mobile-banner", desktop: "leaderboard" }}
          />

          {/* FAQ */}
          <section className="mb-10 mt-10">
            <h2 className="text-2xl font-black text-navy dark:text-canvas-50 mb-5">
              자주 묻는 질문
            </h2>
            <div className="space-y-3">
              {FAQ_ITEMS.map((item, idx) => (
                <details
                  key={idx}
                  className="rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-800 p-5 group transition-shadow hover:shadow-md"
                >
                  <summary className="cursor-pointer font-bold text-navy dark:text-canvas-50 flex items-center justify-between gap-3">
                    <span>{item.question}</span>
                    <span className="text-electric group-open:rotate-180 transition-transform flex-shrink-0" aria-hidden>
                      ▾
                    </span>
                  </summary>
                  <p className="mt-3 text-muted-blue dark:text-canvas-300 leading-relaxed text-sm">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </section>

          <div className="mt-8 mb-8">
            <ShareButtons
              title={PAGE_TITLE}
              description="평균·규모별·업종별 인상률과 세후 월급 계산기"
            />
          </div>

          <RelatedCalculators currentPath={PAGE_PATH} />

          {/* 본문 끝 관련콘텐츠형 광고 — 관련 링크 직후, 전면 최적화 (운영자 지시 2026-09-02) */}
          <div className="mt-10">
            <MultiplexAd />
          </div>

          {/* 표와 출처 — 마지막 광고 아래. 광고 위로 옮기지 말 것 */}
          <RaiseTables />
        </div>
      </main>
    </>
  );
}
