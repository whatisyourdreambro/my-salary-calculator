// /public-institutions — 공기업·공공기관 연봉 순위 (서버 컴포넌트)
//
// 광고(운영자 허락 2027-01-01 '순위 쪽에 광고 넣기'): 짝이 되는 대기업 순위(/salary-db/ranking)와 같은 네 종류, 같은 차례다.
//   머리의 답(첫 문장·공기업 다섯 곳) → HomeTop → 순위표와 읽는 법 → InArticle → 유형별 평균·계산기 → CalcResult → 원문·비교할 때 볼 것 → GuideMid → 질문답·자료·공유
// ★ 지킬 것(y27PublicPayAds.test.ts): 광고끼리 잇지 않는다 · 단추·고르는 칸·링크에서 떨어뜨린다(실측은 docs/ad-experiments.md 2027-01-01 절) ·
//   광고를 감싼 칸(aside)에는 움직임도 고정(sticky)도 걸지 않는다 · 새 글과 링크는 마지막 광고(GuideMid) 아래에 둔다.
// 바깥 태그가 aside 인 이유: 이 쪽의 section·div 순번을 밀지 않는다(자동광고가 배운 CSS 경로 보존).
// 제목 아래에 더한 안내 두 줄이 text-sm 이 아니라 text-[0.875rem](같은 크기)인 이유: 자동광고는 자리를 '클래스 경로의 몇 번째'로 적는다. 같은 클래스를 쓰면 순번이 하나씩 밀려
//   유형별 평균 아래에 있던 자리가 순위표의 고르는 단추 바로 위로 온다.
import TopicNextSteps from '@/components/TopicNextSteps';
import type { Metadata } from "next";
import { ArrowDown, ArrowRight, Building2, ExternalLink, FileCheck2, Landmark } from "lucide-react";
import { CalcResultAd, GuideMidAd, HomeTopAd, InArticleAd } from "@/components/AdPlacement";
import Link from "@/components/AppLink";
import Breadcrumbs from "@/components/Breadcrumbs";
import JsonLd from "@/components/JsonLd";
import AutoShareSection from "@/components/AutoShareSection";
import { buildPageMetadata } from "@/lib/seo";
import { autoBreadcrumbLd, datasetLd, faqLd } from "@/lib/structuredData";
import { PUBLIC_INSTITUTION_FAQ, PUBLIC_INSTITUTION_SALARY_PATH as PATH } from "@/lib/publicInstitutionSalary";
import { PUBLIC_PAY_FAQ, PUBLIC_PAY_LEAD, PUBLIC_PAY_TITLE as TITLE, publicCorporations, publicPayByKind, publicPayRows } from "@/lib/publicPayRows";
import { PUBLIC_PAY_ALL_YEAR } from "@/data/publicPayAll";
import { CURRENT_RATES_YEAR } from "@/config/currentRates";
import { formatManwonKorean } from "@/lib/manwonFormat";
import PublicInstitutionSalaryClient from "./PublicInstitutionSalaryClient";
import PublicPayRanking from "./PublicPayRanking";
import RowBar, { BARS, BaseBar, UNDER } from "@/components/stats/RowBar";
import "../../components/stats/looks.css";

const local = publicPayByKind[3];
const DESCRIPTION = `공기업·준정부기관·기타공공기관 ${publicPayRows.length - local.count}곳과 지방공기업 ${local.count}곳의 신입 초봉, 세후 월급, 평균연봉을 공시 그대로 순위로 봅니다. 이름과 지역으로 찾고 내 조건의 실수령액도 계산하세요.`;
const FAQ = [...PUBLIC_PAY_FAQ, ...PUBLIC_INSTITUTION_FAQ];
/** 첫 광고 위의 답 — '공기업 연봉 순위'로 온 사람에게 공기업만의 앞 다섯 곳. 아래 순위표의 첫 화면은 은행과 연구기관이 차지한다 */
const TOP_CORPORATIONS = publicCorporations.slice(0, 5);
const FIRST_ENTRY = TOP_CORPORATIONS[0][3]!;

export const metadata: Metadata = buildPageMetadata({
  title: TITLE, description: DESCRIPTION, path: PATH,
  keywords: ["공기업 연봉 순위", "공공기관 초봉 순위", "공기업 신입 초봉", "공공기관 연봉", "지방공기업 연봉", "공기업 실수령액"],
});

export default function PublicInstitutionsPage() {
  return (
    <div className="bg-background pt-[var(--header-height)] text-foreground">
      <JsonLd data={[
        autoBreadcrumbLd(PATH, { leafName: "공기업·공공기관 연봉 순위" }),
        datasetLd({
          name: `공공기관·지방공기업 신입 초봉과 평균연봉 (${PUBLIC_PAY_ALL_YEAR}년 결산)`,
          description: `알리오 '직원 평균보수' 공시와 클린아이 공기업통계에서 옮긴 ${publicPayRows.length}개 기관의 신입사원 초임, 정규직 평균보수, 평균 근속연수입니다.`,
          url: PATH, dateModified: "2026-12-26", keywords: ["공공기관 연봉", "공기업 신입 초봉", "지방공기업 연봉"],
          citation: { name: "알리오 공공기관 경영정보 공개시스템", url: "https://www.alio.go.kr/" }, isBasedOn: "https://www.alio.go.kr/",
        }),
        faqLd(FAQ),
      ]} />
      <div className="mx-auto max-w-6xl px-4 pb-20 pt-4 sm:px-6 sm:pt-10">
        <Breadcrumbs path={PATH} leafName="공기업·공공기관 연봉 순위" className="mb-3 sm:mb-5" />
        <header data-ms-enter="each" className="wage-head">
          {/* 휴대폰에서는 같은 말이 다섯 곳 아래 글에 있어 뺀다 — 첫 화면에 답이 다 들어오게. inline-flex 는 지우지 않고 max-sm:hidden 을 더한다(자동광고가 배운 클래스 경로) */}
          <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-accent px-3 py-1.5 text-sm font-semibold text-accent-foreground max-sm:hidden"><Building2 aria-hidden="true" className="h-4 w-4" />알리오·클린아이 {PUBLIC_PAY_ALL_YEAR}년 결산 공시</p>
          <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-5xl">공기업 연봉 순위 {CURRENT_RATES_YEAR}<br /><span className="text-link">공공기관 {publicPayRows.length}곳 신입 초봉</span></h1>
          <p className="speakable-summary mt-4 max-w-3xl text-base leading-7 text-muted-foreground">{PUBLIC_PAY_LEAD}</p>
          {/* 첫 화면의 답. 바로 아래가 광고라 머리의 움직임(data-ms-enter)에서 뺀다(looks.css .wage-top). 1024px 부터는 제목 옆 */}
          <div className="wage-top mt-5 max-w-3xl">
            <div className="flex items-center justify-between gap-3">
              <p id="top-corporations" className="font-bold">공기업 신입 초봉 TOP {TOP_CORPORATIONS.length}</p>
              <a href="#ranking-heading" className="inline-flex min-h-11 shrink-0 items-center gap-1 text-sm font-semibold text-link">{publicPayRows.length}곳 순위 보기<ArrowDown aria-hidden="true" className="h-3.5 w-3.5" /></a>
            </div>
            <div className={BARS}>
              <table aria-labelledby="top-corporations" className="ms-tight-table w-full text-sm wage-a-text-link [&_a]:underline [&_tbody_th]:bg-transparent [&_td]:text-right">
                <thead><tr><th scope="col" className="w-10 whitespace-nowrap">순위</th><th scope="col">공기업</th><th scope="col" className="text-right">신입 초봉</th><th scope="col" className="text-right">평균연봉</th></tr></thead>
                <tbody>
                  {TOP_CORPORATIONS.map(([name, , , entry, , average, , href], index) => (
                    <tr key={name} data-ms-quiet="">
                      <td><RowBar value={entry! / FIRST_ENTRY} />{index + 1}</td>
                      <th scope="row" className="wage-max-389px-break-all">{href ? <Link href={href} className="-my-3 inline-block py-3">{name}</Link> : name}</th>
                      <td className="whitespace-nowrap font-bold">{formatManwonKorean(entry!)}</td>
                      <td className="whitespace-nowrap">{formatManwonKorean(average)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* 마지막 줄의 링크와 광고 사이를 늘 세 줄로 띄우는 글이기도 하다 — 폭을 좁혀(wage-note) 어느 화면에서나 세 줄이다 */}
            <p className="wage-note mt-3 text-sm leading-6 text-muted-foreground">알리오 {PUBLIC_PAY_ALL_YEAR}년 결산 공시의 세전 1년 금액입니다. 신입 초봉은 대졸 사무직 기준이고 성과급이 빠져 있습니다. 평균연봉에는 들어 있습니다.</p>
          </div>
        </header>

        {/* 첫 광고 — 소재가 들어와도 순위표가 밀리지 않게 회사 쪽 상단 광고(K1)와 같은 높이를 비워 둔다 */}
        <aside aria-label="광고" data-msy-ad="public-top" className="my-10 min-h-[344px] lg:min-h-[324px]">
          <HomeTopAd />
        </aside>

        <section aria-labelledby="ranking-heading" className="mb-10">
          <h2 id="ranking-heading" className="mb-2 text-2xl font-bold">기관별 신입 초봉과 평균연봉</h2>
          <p className="mb-4 text-[0.875rem] leading-7 text-muted-foreground">신입 초봉에 붙은 *는 성과상여금이 들어 있다는 표시입니다. 표 머리의 평균연봉을 누르면 평균연봉이 높은 순서로 바뀝니다.</p>
          <PublicPayRanking rows={publicPayRows} />
          <ul className="mt-5 list-disc space-y-1.5 pl-5 text-sm leading-7 text-muted-foreground">
            <li>신입 초봉은 대졸 사무직, 군 미필, 무경력 신입이 대졸 최하위 직급에서 1년 동안 받는 세전 금액입니다.</li>
            <li>평균연봉은 정규직 1인당 금액이고 성과상여금이 들어 있습니다. 1만원 미만은 반올림했습니다.</li>
            <li>세후 월급은 신입 초봉을 12로 나누고 {CURRENT_RATES_YEAR}년 요율로 계산한 값입니다(본인 1명, 비과세 월 20만원). 국립대병원과 한국기술교육대학교는 국민연금 대신 사학연금 9%를 뺐습니다.</li>
            <li>지방공기업은 클린아이의 신입사원 평균임금(성과급 제외)입니다. 직원 평균의 80%를 넘거나 전년과 20% 넘게 다른 값은 잘못 신고됐을 수 있어 비웠습니다.</li>
          </ul>
        </section>

        {/* 순위표의 '더 보기' 단추와 광고 사이에는 늘 위의 읽는 법 네 줄이 있다 */}
        <aside aria-label="광고" data-msy-ad="public-table" className="mb-12">
          <InArticleAd />
        </aside>

        <section aria-labelledby="kind-heading" className="mb-14">
          <h2 id="kind-heading" className="mb-4 text-2xl font-bold">유형별 평균, 어디가 높을까요?</h2>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {publicPayByKind.map((kind) => (
              <div key={kind.label} className={`${UNDER} rounded-2xl border border-border bg-card p-4 sm:p-5`}>
                <BaseBar value={kind.average / Math.max(...publicPayByKind.map((other) => other.average))} />
                <h3 className="font-bold">{kind.label} <span className="text-sm font-normal text-muted-foreground">{kind.count}곳</span></h3>
                <p className="mt-3 text-sm text-muted-foreground">신입 초봉<strong className="block text-lg text-foreground tabular-nums">{formatManwonKorean(kind.entry)}</strong>세후 월 {kind.net}만원</p>
                <p className="mt-3 text-sm text-muted-foreground">평균연봉<strong className="block text-lg text-foreground tabular-nums">{formatManwonKorean(kind.average)}</strong></p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">기관마다 한 표씩 센 단순 평균입니다. 직원이 많은 기관에 무게를 더 두지 않았습니다.</p>
        </section>

        <PublicInstitutionSalaryClient />

        {/* 계산기의 마지막 글(계산 기준) 아래 — 결과 카드의 접힌 칸과 떨어져 있다 */}
        <aside aria-label="광고" data-msy-ad="public-result" className="mb-12 mt-10">
          <CalcResultAd />
        </aside>

        <section aria-labelledby="official-sources-heading" className="mt-12">
          <h2 id="official-sources-heading" className="mb-2 text-xl font-bold">원문은 여기에서 볼 수 있어요</h2>
          <p className="mb-4 text-[0.875rem] leading-7 text-muted-foreground">공공기관은 알리오에, 지방공기업은 클린아이에 해마다 급여를 공시합니다.</p>
          <div className="grid gap-4 md:grid-cols-3">
            <a href="https://www.alio.go.kr/" target="_blank" rel="noopener noreferrer" className="rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
              <Building2 aria-hidden="true" className="mb-3 h-5 w-5 text-link" /><h3 className="font-bold">공기업·준정부·기타공공기관</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">ALIO에서 기관을 찾아 ‘직원 평균보수’와 ‘신입사원 초임’을 확인하세요.</p><span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-link">ALIO 공식 조회<ExternalLink aria-hidden="true" className="h-3.5 w-3.5" /></span>
            </a>
            <a href="https://www.cleaneye.go.kr/user/itemGongsi.do" target="_blank" rel="noopener noreferrer" className="rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
              <Landmark aria-hidden="true" className="mb-3 h-5 w-5 text-link" /><h3 className="font-bold">지방공기업·출자출연기관</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">클린아이에서 기관 유형을 선택하고 ‘직원 평균임금’ 등 인건비 공시를 확인하세요.</p><span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-link">클린아이 공식 조회<ExternalLink aria-hidden="true" className="h-3.5 w-3.5" /></span>
            </a>
            <Link href="/civil-servant-pay-2026" className="rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary">
              <FileCheck2 aria-hidden="true" className="mb-3 h-5 w-5 text-link" /><h3 className="font-bold">공무원 봉급을 찾는다면</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">공무원은 직종·급수·호봉별 봉급표와 수당을 별도로 확인하세요.</p><span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-link">2026 공무원 봉급표<ArrowRight aria-hidden="true" className="h-3.5 w-3.5" /></span>
            </Link>
          </div>
        </section>

        <section aria-labelledby="reading-disclosure-heading" className="mt-14 rounded-2xl border border-border bg-card p-5 sm:p-8">
          <h2 id="reading-disclosure-heading" className="text-2xl font-bold">기관별 공시를 비교할 때 확인할 네 가지</h2>
          <div className="mt-6 grid gap-7 md:grid-cols-2">
            {[
              ["01. 같은 연도·같은 기준", "공시한 날짜와 급여의 대상 연도는 다를 수 있어요. 전년도 결산과 올해 예산을 같은 실적처럼 비교하지 말고, 일반정규직·무기계약직 등 직원 구분도 맞추세요."],
              ["02. 평균보수와 신입 초임", "직원 평균에는 다양한 직급과 근속이 섞여 있습니다. 신입사원 초임의 학력·경력 등 공시 가정은 주석에서 확인하고, 실제 채용 공고의 조건과 나란히 보세요."],
              ["03. 성과급은 한 번만", "공시 합계에 성과상여금이나 경영평가 성과급이 포함되어 있는지 먼저 확인하세요. 이미 포함된 성과급을 다시 더하면 연보수가 부풀려집니다. 예산의 0원 표시는 주석까지 확인하세요."],
              ["04. 금액 단위와 지급 시점", "천원 단위의 공시 금액을 원으로 입력하려면 1,000을 곱합니다. 연보수를 12로 나눈 값은 비교용 월평균이며, 상여금이 없는 평소 월급이나 특정 월의 입금액과 다릅니다."],
            ].map(([title, description]) => <div key={title}><h3 className="font-bold text-link">{title}</h3><p className="mt-2 text-sm leading-7 text-muted-foreground">{description}</p></div>)}
          </div>
          <p className="mt-7 border-t border-border pt-5 text-sm leading-7 text-muted-foreground">상장 공기업의 DART 직원 보수와 ALIO 공시는 대상·산정 기준이 다를 수 있습니다. 서로 다른 공시를 한 순위로 합치기 전에 원문의 기준을 확인하세요.</p>
        </section>

        {/* 이 쪽의 마지막 광고 — 새 글과 링크는 이 아래에만 더한다 */}
        <aside aria-label="광고" data-msy-ad="public-end" className="mb-12 mt-10">
          <GuideMidAd />
        </aside>

        <section aria-labelledby="public-faq-heading" className="mt-12">
          <h2 id="public-faq-heading" className="mb-5 text-2xl font-bold">자주 묻는 질문</h2>
          <div className="space-y-3">{FAQ.map((faq) => <details key={faq.question} className="rounded-2xl border border-border bg-card p-5"><summary className="cursor-pointer font-semibold leading-7">{faq.question}</summary><p className="faq-answer mt-3 text-sm leading-7 text-muted-foreground">{faq.answer}</p></details>)}</div>
        </section>

        <section aria-labelledby="public-references-heading" className="mt-12 text-sm leading-7 text-muted-foreground">
          <h2 id="public-references-heading" className="text-xl font-bold text-foreground">공식 자료와 계산 기준</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li><a href="https://job.alio.go.kr/information.do" target="_blank" rel="noopener noreferrer" className="text-link underline underline-offset-4">JOB-ALIO 공공기관 유형 안내</a> · 공기업·준정부기관·기타공공기관 구분</li>
            <li><a href="https://www.alio.go.kr/" target="_blank" rel="noopener noreferrer" className="text-link underline underline-offset-4">ALIO 공공기관 경영정보</a> · 기관별 직원 평균보수·신입사원 초임 및 원문 주석</li>
            <li><a href="https://www.cleaneye.go.kr/siteGuide/gongsiIntro.do" target="_blank" rel="noopener noreferrer" className="text-link underline underline-offset-4">클린아이 경영공시 안내</a> · 지방공기업·출자출연기관의 인건비 공시 항목</li>
            <li><Link href="/social-insurance-rates-2027" className="text-link underline underline-offset-4">2027 사회보험 요율 안내</Link> · 사이트의 일반 근로자 실수령 추정 모형 적용</li>
          </ul>
          <p className="mt-4">공시를 읽은 날: 2026년 12월 26일. 기관이 공시를 고칠 수 있으니 지원하기 전에 원문과 채용 공고를 함께 확인하세요. 이 페이지는 머니샐러리가 공시를 모아 만든 표이며 정부나 개별 기관의 공식 서비스가 아닙니다.</p>
        </section>
        <AutoShareSection contentType="tool" maxWidth="7xl" />
      </div>
      <TopicNextSteps path="/public-institutions" />
    </div>
  );
}
