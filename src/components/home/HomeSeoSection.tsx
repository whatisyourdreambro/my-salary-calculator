// 홈페이지 하단 SEO 콘텐츠 섹션 — 서버 렌더링.
// 기존 홈은 계산기 위젯 위주라 크롤러가 읽을 본문 텍스트가 거의 없었다.
// 여기서 "실수령액 계산 방법" 설명 + FAQ + 인기 연봉 구간 내부링크를 정적 HTML로 제공한다.
import Link from "@/components/AppLink";
import { ArrowRight } from "lucide-react";
import { HOME_FAQ_ITEMS, POPULAR_SALARY_LINKS } from "@/lib/homeContent";
import { SALARY_CALCULATION_METHOD_HREF, SALARY_MODEL_2026 } from "@/lib/salaryModelContent";
import { JOB_COUNT, companyCountKo } from "@/config/site";
// 본문의 연도·요율은 현행 요율 포인터 — 1/1 전환 시 계산과 함께 바뀐다 (2026-09-25 N3)
import { CURRENT_RATES_YEAR, CURRENT_RATE_LABELS } from "@/config/currentRates";
import { pickPropertyTaxPeriodKey, type PropertyTaxPeriodKey } from "@/lib/propertyTaxPeriod";
import { SEASON_TOP_BY_KEY } from "@/config/seasonLinks";
import { SEASON_KEY } from "@/config/seasonKey.generated";
import type { SeasonKey } from "@/lib/seasonKey";
import { pairHref } from "@/lib/pairHref";
import "../pay/looks.css";

// 목적별 계산기 칩의 보유세 라벨 — 납부기간 게이트(propertyTaxPeriod.ts, 지방세법 제115조·종부세 12/1~15)로
// 빌드 시점(KST)에 고른다 (MI-05, 2026-09-29). 종전 '9월 재산세 2기분 납부 (9/16~30)' 고정 칩은 10/1 부터
// 지난 기한을 광고했다. 11/25·12/16 이후 첫 '승인 후 게시' 빌드에서 바뀐다(자동 재빌드 없음). OFFSEASON 문구는 푸터 라벨과 같다.
export const HOME_PROPERTY_TAX_CHIP_LABELS: Readonly<Record<PropertyTaxPeriodKey, string>> = {
  JULY: "7월 재산세 1기분 납부 (7/16~31)",
  SEPT: "9월 재산세 2기분 납부 (9/16~30)",
  COMPREHENSIVE: "12월 종부세 납부 (12/1~15)",
  OFFSEASON: "재산세·보유세 계산기",
};

/** 빌드 시점 보유세 칩 (정적 프리렌더라 모듈 평가 시각 = 빌드 시각) */
export function homePropertyTaxChip(now: Date = new Date()): { label: string; href: string } {
  return { label: HOME_PROPERTY_TAX_CHIP_LABELS[pickPropertyTaxPeriodKey(now)], href: "/property-holding-tax-2026" };
}

/** 시즌 1순위 허브 칩 (MI-05) — 빌드 시점 시즌 키의 상단 1순위(OCT·DEC·JAN = 연말정산 2027 허브 계열).
 *  홈 SSR HTML 에 연말정산 시즌 허브 링크가 없었다(SeasonalBanner 는 ssr:false). */
export function homeSeasonHubChips(key = SEASON_KEY): { label: string; href: string }[] {
  const top = SEASON_TOP_BY_KEY[key]?.[0];
  return top?.header ? [{ label: top.header.name, href: top.href }] : [];
}

/** 12~1월 피크 시즌 칩 (2026-11-15 SEASONA, 감사 components ideas[4]) — 빌드 시점 시즌 키가 DEC·JAN 일 때만 더한다.
 *  이 칩 목록은 홈 마지막 광고(HomeClient 끝 MultiplexAd) 아래라 광고 위치와 무관하다. OCT·SEP 빌드(지금)는 빈 배열이라
 *  다음 게시의 홈 HTML 은 그대로이고, 12/1 이후 첫 '승인 후 게시' 빌드부터 보인다. 라벨은 수치 없이 쪽 이름만(봉급표 확정 여부와 무관),
 *  글자는 기본 한국어·라틴 서브셋 안(homeSeasonChips.test). 목적지는 모두 사이트맵의 기존 정적 URL. */
export const HOME_SEASON_EXTRA_CHIPS: Readonly<Partial<Record<SeasonKey, readonly { label: string; href: string }[]>>> = {
  DEC: [
    { label: "연말 보너스 세금 계산기", href: "/calc/year-end-bonus-tax" },
    { label: "회사별 성과급 계산기", href: "/calc/bonus-calculators" },
    { label: "2027 공무원 봉급표", href: "/civil-servant-pay-2027" },
  ],
  JAN: [
    { label: "13월의 월급 시뮬레이터", href: "/calc/january-bonus" },
    { label: "자동차세 연납 계산기", href: "/auto-tax-2026" }, // 1월 연납 신고·납부 기간(1/16~31)
    { label: "회사별 성과급 계산기", href: "/calc/bonus-calculators" },
    { label: "2027 공무원 봉급표", href: "/civil-servant-pay-2027" },
  ],
};

export function homeSeasonExtraChips(key: SeasonKey = SEASON_KEY): { label: string; href: string }[] {
  return [...(HOME_SEASON_EXTRA_CHIPS[key] ?? [])];
}

export default function HomeSeoSection() {
  return (
    <section className="ms-section border-t border-border bg-background">
      <div className="page-width max-w-3xl">
        {/* 인기 연봉 구간 바로가기 — /salary/[amount] 동적 페이지 내부링크 */}
        <div className="mb-16">
          <h2 className="text-2xl font-semibold text-foreground tracking-tight sm:text-3xl mb-2">
            연봉 구간별 실수령액 보기
          </h2>
          {/* 마지막 광고 바로 아래의 첫 글 — 회사 쪽으로 이어지는 링크 셋(2027-01-01). 종전에는 회사 링크가 이 아래 2,700px 뒤에 처음 나왔다.
              링크 이름은 줄 사이에서 나뉘지 않고, 줄 간격을 넓혀 손가락으로 골라 누르기 쉽다 */}
          <p className="text-muted-foreground text-[15px] font-medium leading-8 mb-6">
            {CURRENT_RATES_YEAR}년 예상 월 실수령액입니다. 회사 연봉이 궁금하다면{" "}
            <Link href="/salary-db/ranking" className="whitespace-nowrap text-link underline underline-offset-4">대기업 연봉 순위 100곳</Link>,{" "}
            <Link href={pairHref("samsung-electronics-vs-sk-hynix")} className="whitespace-nowrap text-link underline underline-offset-4">삼성전자와 SK하이닉스 비교</Link>,{" "}
            <Link href="/insights/bonus-payout-history-2026" className="whitespace-nowrap text-link underline underline-offset-4">성과급 지급일 표</Link>를 보세요.
          </p>
          <div className="flex flex-wrap gap-2.5">
            {POPULAR_SALARY_LINKS.map(({ label, amount }) => (
              <Link
                key={amount}
                href={`/salary/${amount}`}
                className="ms-button ms-button-secondary pay-text-sm !font-medium"
              >
                {label}
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>

        {/* 실수령액 계산 방법 설명 — 본문 텍스트 (E-E-A-T·키워드) */}
        <article className="mb-16">
          <h2 className="text-2xl font-semibold text-foreground tracking-tight sm:text-3xl mb-4">
            {CURRENT_RATES_YEAR}년 연봉 실수령액, 이렇게 계산됩니다
          </h2>
          <p className="text-[15.5px] leading-[1.8] text-muted-foreground font-medium mb-4">
            회사와 계약한 <strong className="text-foreground">세전 연봉</strong>은 통장에
            그대로 들어오지 않습니다. 매달 급여에서 4대보험료와 소득세·지방소득세가
            원천징수된 뒤 남는 금액이 바로 <strong className="text-foreground">실수령액</strong>
            입니다. 머니샐러리 연봉 계산기는 {CURRENT_RATES_YEAR}년 계산 기준과 입력 조건으로
            보험료와 세금의 예상 공제액을 계산합니다.
          </p>
          <p className="text-[15.5px] leading-[1.8] text-muted-foreground font-medium mb-4">
            이 모델의 근로자 부담 보험료는{" "}
            <strong className="text-foreground">국민연금 {CURRENT_RATE_LABELS.pension}</strong>,{" "}
            <strong className="text-foreground">건강보험 {CURRENT_RATE_LABELS.health}</strong>(여기에 건강보험료의
            {" "}{CURRENT_RATE_LABELS.ltcRatio}가 장기요양보험으로 추가),{" "}
            <strong className="text-foreground">고용보험 {CURRENT_RATE_LABELS.employment}</strong>입니다.
            보험료는 비과세를 뺀 보수와 항목별 조건으로 계산하며, 국민연금에는 기준소득월액 상·하한이 적용됩니다.
            여기에 부양가족 수와 비과세액에 따라 달라지는{" "}
            <strong className="text-foreground">근로소득세</strong>와 그 10%인{" "}
            <strong className="text-foreground">지방소득세</strong>가 더해집니다.
          </p>
          <p className="text-[15.5px] leading-[1.8] text-muted-foreground font-medium">
            같은 연봉이라도 부양가족 수, 비과세 수당 포함 여부와 보험료 산정 조건에 따라
            예상 실수령액이 달라집니다. 본인의 조건을 입력한 뒤 공제 내역을 확인하세요.
            계산 결과는 참고용이며 실제 입금액은 급여명세서와 비교해야 합니다.
            {" "}{SALARY_MODEL_2026.incomeTaxMethod} {SALARY_MODEL_2026.limitation}{" "}
            <Link href={SALARY_CALCULATION_METHOD_HREF} className="text-link underline underline-offset-4">계산 방식과 적용 조건</Link>을 확인하세요.
          </p>
        </article>

        {/* 목적별 계산기 — /calc·허브 SSR 내부링크 (GSC 발견됨-미색인 해소, 2026-07-06) */}
        <div className="mb-16">
          <h2 className="text-2xl font-semibold text-foreground tracking-tight sm:text-3xl mb-2">
            목적별 계산기
          </h2>
          <p className="text-muted-foreground text-[15px] font-medium mb-6">
            연봉 외에도 세금·대출·보험·생활비를 목적에 맞게 계산하세요.
          </p>
          <div className="flex flex-wrap gap-2.5">
            {[
              // 수익 #1 페이지 — 홈 SSR HTML의 유일한 상시 링크 (PageRank + 동선)
              {
                label: "삼성전자 성과급(OPI·TAI) 계산기",
                href: "/calc/samsung-bonus",
              },
              // 7월 시즌 SSR 링크 (2026-07-16) — PI 발표 임박 + 최저임금 의결 + 재산세 납부기간
              {
                label: "SK하이닉스 성과급(PS·PI) 계산기",
                href: "/calc/sk-hynix-bonus",
              },
              { label: "2027 최저임금 10,700원 확정", href: "/minimum-wage-2027" },
              // 보유세 납부기간 칩 — 빌드 시점 게이트 (MI-05)
              homePropertyTaxChip(),
              // 시즌 1순위 허브 칩 (MI-05) — 아래 href 중복 제거로 고정 칩과 겹치면 빠진다
              ...homeSeasonHubChips(),
              // 12~1월 피크 시즌 칩 (SEASONA) — DEC·JAN 빌드에서만, 아래 href 중복 제거 그대로
              ...homeSeasonExtraChips(),
              // 현행 요율 연도의 표가 먼저, 2027 표는 연도 전환 전에만 따로 보인다(전환 뒤에는 아래 href 중복 제거로 하나)
              { label: `연봉 실수령액표 ${CURRENT_RATES_YEAR}`, href: `/table/${CURRENT_RATES_YEAR}/annual` },
              { label: "연봉 실수령액표 2027", href: "/table/2027/annual" },
              { label: "퇴직금 간편 계산", href: "/calc/severance-pay-quick" },
              { label: "실업급여 계산기", href: "/calc/unemployment-benefit" },
              { label: "시간외 수당", href: "/calc/overtime-pay-quick" },
              { label: "연차수당", href: "/calc/annual-leave-pay-quick" },
              { label: "중소 vs 대기업 실수령 비교", href: "/company/simulator" },
              { label: "내 연봉 가능 대출액", href: "/calc/loan-affordability" },
              { label: "대출 갈아타기 절감액", href: "/calc/loan-refinance-savings" },
              { label: "복리 계산기", href: "/calc/compound-interest-quick" },
              { label: "연평균 수익률(CAGR)", href: "/calc/cagr-quick" },
              { label: "증여세 간편 계산", href: "/calc/gift-tax-quick" },
              { label: "자동차보험 견적", href: "/calc/auto-insurance-quick" },
              { label: "직원 인건비", href: "/calc/employee-cost-quick" },
              { label: "결혼 평균 비용", href: "/calc/wedding-cost-quick" },
              { label: "보험 점검 허브", href: "/hub/insurance" },
              { label: "사장님·프리랜서 허브", href: "/hub/business" },
              { label: "생활·건강·가족 허브", href: "/hub/daily-life" },
              { label: "계산기 전체 보기", href: "/calc" },
            ]
              .filter((chip, i, all) => all.findIndex((c) => c.href === chip.href) === i)
              .map(({ label, href }) => (
              <Link
                key={href}
                href={href}
                className="ms-button ms-button-secondary pay-text-sm !font-medium"
              >
                {label}
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>

        {/* 연봉 데이터 탐색 — 트래픽 엔진 허브 4종 SSR 내부링크 (2026-08-07)
            /job·/industry·/region 인덱스는 헤더 메가메뉴(조건부 렌더)에서만 노출돼
            SSR HTML 기준 준고아였다. PageRank 최상위인 홈에서 직접 연결한다. */}
        <div className="mb-16">
          <h2 className="text-2xl font-semibold text-foreground tracking-tight sm:text-3xl mb-2">
            연봉 데이터 탐색
          </h2>
          <p className="text-muted-foreground text-[15px] font-medium mb-6">
            {companyCountKo} 회사·{JOB_COUNT}개 직업·업종·지역별 연봉 데이터를 살펴보세요.
          </p>
          <div className="flex flex-wrap gap-2.5 mb-5">
            {[
              { label: "회사별 연봉 DB", href: "/salary-db" },
              { label: "직업별 연봉", href: "/job" },
              { label: "업종별 연봉", href: "/industry" },
              { label: "지역별 연봉", href: "/region" },
            ].map(({ label, href }) => (
              <Link
                key={href}
                href={href}
                className="ms-button ms-button-secondary pay-text-sm !font-medium"
              >
                {label}
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            ))}
          </div>
          <h3 className="text-[15px] font-bold text-foreground mb-3">업종별 연봉 탐색</h3>
          <div className="flex flex-wrap gap-2.5 mb-5">
            {[
              { label: "반도체·전자 연봉", href: "/industry/semiconductor" },
              { label: "금융·은행 연봉", href: "/industry/finance-banking" },
              { label: "IT·소프트웨어 연봉", href: "/industry/it-software" },
              { label: "게임 업계 연봉", href: "/industry/game" },
              { label: "공기업 연봉", href: "/industry/public-enterprise" },
              { label: "대기업 평균 연봉", href: "/industry/large-conglomerate" },
            ].map(({ label, href }) => (
              <Link
                key={href}
                href={href}
                className="ms-button ms-button-secondary pay-text-sm !font-medium"
              >
                {label}
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            ))}
          </div>
          <h3 className="text-[15px] font-bold text-foreground mb-3">회사별 연봉 탐색</h3>
          <div className="flex flex-wrap gap-2.5">
            {[
              // Footer 인기 회사 목록(GSC TOP 검색 키워드)과 동일한 실존 id 사용
              { label: "삼성전자 연봉", href: "/salary-db/samsung-electronics" },
              { label: "SK하이닉스 연봉", href: "/salary-db/sk-hynix" },
              { label: "HMM 연봉", href: "/salary-db/hmm" },
              { label: "LG에너지솔루션 연봉", href: "/salary-db/lgensol" },
              { label: "네이버 연봉", href: "/salary-db/naver" },
              { label: "카카오 연봉", href: "/salary-db/kakao" },
            ].map(({ label, href }) => (
              <Link
                key={href}
                href={href}
                className="ms-button ms-button-secondary pay-text-sm !font-medium"
              >
                {label}
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>

        {/* FAQ — JSON-LD(faqLd)와 동일 콘텐츠를 화면에도 노출 */}
        <div>
          <h2 className="text-2xl font-semibold text-foreground tracking-tight sm:text-3xl mb-6">
            자주 묻는 질문
          </h2>
          <div className="space-y-3">
            {HOME_FAQ_ITEMS.map((item) => (
              <details
                key={item.question}
                className="group rounded-xl border border-border bg-card p-5 pay-summary-webkit-details"
              >
                <summary className="flex min-h-11 items-center justify-between gap-4 rounded-md cursor-pointer font-semibold text-foreground text-base">
                  {item.question}
                  <ArrowRight className="w-4 h-4 text-muted-foreground transition-transform group-open:rotate-90 motion-reduce:transition-none" />
                </summary>
                <p className="mt-3 text-[14.5px] leading-[1.75] text-muted-foreground font-medium">
                  {item.answer}
                </p>
                {item.linkHref && (
                  <Link href={item.linkHref} className="mt-2 inline-block text-[14.5px] text-link underline underline-offset-4">
                    {item.linkLabel}
                  </Link>
                )}
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
