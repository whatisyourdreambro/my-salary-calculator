// /public-institutions/[slug] — 공공기관·지방공기업 한 곳의 신입 초봉, 평균연봉, 공무직 평균, 채용 인원.
// 값은 모두 알리오·클린아이 공시 원문이다(src/data/publicInstitutions.ts). 추정은 없고, 공시에 없는 칸은 줄째 빠진다.
// 광고 자리는 상장사 공시 쪽(/salary-db/listed/[stockCode])과 같은 구성이다.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Building2, ExternalLink } from "lucide-react";
import { CalcResultAd, GuideMidAd } from "@/components/AdPlacement";
import Link from "@/components/AppLink";
import AutoShareSection from "@/components/AutoShareSection";
import Breadcrumbs from "@/components/Breadcrumbs";
import JsonLd from "@/components/JsonLd";
import PageFooterAds from "@/components/PageFooterAds";
import { CURRENT_RATES_YEAR } from "@/config/currentRates";
import { tenureYears } from "@/data/publicPay";
import { PUBLIC_INSTITUTIONS, PUBLIC_INSTITUTIONS_READ_ON } from "@/data/publicInstitutions";
import {
  getPublicInstitution, money, PUBLIC_INSTITUTION_YEAR as YEAR, publicInstitutionPath, publicInstitutionPeers, publicInstitutionText,
} from "@/lib/publicInstitutionPages";
import { josa } from "@/lib/josa";
import { buildPageMetadata } from "@/lib/seo";
import { breadcrumbLd, faqLd } from "@/lib/structuredData";

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => PUBLIC_INSTITUTIONS.map(({ slug }) => ({ slug }));

type Props = { params: Promise<{ slug: string }> };
const PART_NAMES = ["기본급", "고정수당", "실적수당", "급여성 복리후생비", "성과상여금", "기타"];
const readOn = PUBLIC_INSTITUTIONS_READ_ON.replace(/^(\d+)-0?(\d+)-0?(\d+)$/, "$1년 $2월 $3일");
const people = (count: number | null | undefined) => (count === null || count === undefined ? "-" : `${Math.round(count).toLocaleString("ko-KR")}명`);
const card = "mt-8 rounded-2xl border border-border bg-card p-5 sm:p-7";
const heading = "text-xl font-bold sm:text-2xl";
const note = "mt-3 text-sm leading-7 text-muted-foreground";
const table = "ms-tight-table mt-4 w-full text-sm [&_tbody_th]:bg-transparent [&_td]:text-right [&_td]:tabular-nums [&_thead_th:not(:first-child)]:text-right";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = getPublicInstitution((await params).slug);
  if (!item) return { title: "페이지를 찾을 수 없습니다", robots: { index: false, follow: false } };
  const text = publicInstitutionText(item);
  return buildPageMetadata({
    title: text.title, description: text.description, path: publicInstitutionPath(item),
    keywords: [`${text.name} 연봉`, `${text.name} 초봉`, `${text.name} 신입 연봉`, `${text.name} 공무직 연봉`, `${text.name} 성과급`],
  });
}

export default async function PublicInstitutionPage({ params }: Props) {
  const item = getPublicInstitution((await params).slug);
  if (!item) notFound();
  const text = publicInstitutionText(item);
  const peers = publicInstitutionPeers(item);
  const source = item.apbaId ? "알리오" : "클린아이";
  const alio = (form: number) => `https://www.alio.go.kr/item/itemReportTerm.do?apbaId=${item.apbaId}&reportFormRootNo=${form}`;
  const sources = item.apbaId
    ? [["직원 평균보수·신입사원 초임", alio(2060)], ["신규채용", alio(2040)], ["임직원 수", alio(2020)], ["임원 연봉", alio(2050)], ["육아휴직", alio(2140)]]
    : [["신입사원평균임금", "https://www.cleaneye.go.kr/user/newEmpAvrSalStat.do"], ["직원평균임금", "https://www.cleaneye.go.kr/user/empAvrSalStat.do"], ["성별평균임금", "https://www.cleaneye.go.kr/user/genderAvgSal.do"]];
  const entry = item.entry!;
  const cards = [
    ["신입 초봉", money(entry[0]), "세전 1년"],
    ["신입 세후 월급", `${text.net}만원`, `${CURRENT_RATES_YEAR}년 요율`],
    ["정규직 평균연봉", money(item.average[0]), item.tenure ? `근속 ${tenureYears(item.tenure)}년` : "성과급 포함"],
    item.contract ? ["공무직 평균연봉", money(item.contract[0]), item.contract[1] ? `근속 ${tenureYears(item.contract[1])}년` : "무기계약직"] : ["정규직 인원", people(item.staff?.[0]), item.kind === 3 ? "정원" : "2026년 9월"],
  ];
  const groups = [
    ["정규직 전체", item.average[0], item.tenure, null],
    ["정규직 남성", item.men?.[0], item.men?.[1], null],
    ["정규직 여성", item.women?.[0], item.women?.[1], null],
    ["공무직(무기계약직)", item.contract?.[0], item.contract?.[1], null],
  ].filter((row) => row[1]) as [string, number, number | null, null][];
  const facts = [
    ["유형", text.kindText], ["주무부처", item.ministry], ["본사", item.address], ["설립", item.founded && `${item.founded}년`],
    ["인원", item.staff && `정규직 ${people(item.staff[0])}${item.staff[1] ? `, 공무직 ${people(item.staff[1])}` : ""}`],
    ["하는 일", item.duties.length ? item.duties.join(" / ") : null],
  ].filter((row): row is [string, string] => Boolean(row[1]));
  const crumbs = [{ name: "홈", path: "/" }, { name: "공기업·공공기관 연봉 순위", path: "/public-institutions" }, { name: text.name, path: publicInstitutionPath(item) }];

  return (
    <div className="bg-background pt-[var(--header-height)] text-foreground">
      <JsonLd data={[breadcrumbLd(crumbs), ...(text.faq.length ? [faqLd(text.faq)] : [])]} />
      <main className="mx-auto max-w-4xl px-4 pb-10 pt-6 sm:px-6 sm:pt-9">
        <Breadcrumbs items={crumbs} className="mb-5" />
        <header>
          <p className="mb-3 inline-flex flex-wrap items-center gap-x-2 rounded-full bg-accent px-3 py-1.5 text-sm font-semibold text-accent-foreground">
            <Building2 aria-hidden="true" className="h-4 w-4" />{source} {YEAR}년 결산 공시 · {text.kindText}
          </p>
          <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">{text.name} 연봉</h1>
          <p className="speakable-summary mt-3 text-base leading-7 text-muted-foreground">{text.lead}</p>
        </header>
        <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {cards.map(([label, value, sub]) => (
            <div key={label} className="rounded-2xl border border-border bg-card p-4">
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="mt-1"><strong className="block text-lg tabular-nums">{value}</strong><span className="text-xs text-muted-foreground">{sub}</span></dd>
            </div>
          ))}
        </dl>

        <section aria-labelledby="entry-heading" className={card}>
          <h2 id="entry-heading" className={heading}>신입 초봉 {money(entry[0])}, 무엇이 들어 있나요?</h2>
          {item.entryParts && (
            <table className={table}>
              <caption className="sr-only">{text.name} {YEAR}년 신입 초임의 항목별 금액</caption>
              <thead><tr><th scope="col">항목</th><th scope="col">1년 금액</th></tr></thead>
              <tbody>
                {item.entryParts.map((value, index) => value >= 10 && <tr key={PART_NAMES[index]}><th scope="row">{PART_NAMES[index]}</th><td>{money(value)}</td></tr>)}
                <tr><th scope="row">합계</th><td className="font-bold">{money(entry[0])}</td></tr>
              </tbody>
            </table>
          )}
          {text.entryNotes.map((sentence) => <p key={sentence} className={note}>{sentence}</p>)}
          <p className={note}>{item.apbaId ? "대졸 사무직, 군 미필, 무경력 신입이 대졸 최하위 직급에서 받는 금액이 기준입니다. " : ""}세후 월급은 초봉을 12로 나누고 {CURRENT_RATES_YEAR}년 요율로 계산했습니다(본인 1명, 비과세 월 20만원).</p>
        </section>
      </main>

      <CalcResultAd />

      <div className="mx-auto max-w-4xl px-4 pb-10 sm:px-6">
        <section aria-labelledby="trend-heading" className={card.replace("mt-8 ", "")}>
          <h2 id="trend-heading" className={heading}>5년 동안 얼마나 달라졌나요?</h2>
          <p className={note}>{text.trend}</p>
          <table className={table}>
            <caption className="sr-only">{text.name} 연도별 신입 초봉과 정규직 평균</caption>
            <thead><tr><th scope="col">연도</th><th scope="col">신입 초봉</th><th scope="col">정규직 평균</th>{item.averageBonus && <th scope="col">그중 성과급</th>}</tr></thead>
            <tbody>{item.average.map((value, index) => (
              <tr key={index}><th scope="row">{YEAR - index}</th><td>{entry[index] ? money(entry[index]) : "-"}</td><td>{value ? money(value) : "-"}</td>{item.averageBonus && <td>{money(item.averageBonus[index])}</td>}</tr>
            ))}</tbody>
          </table>
        </section>

        {groups.length > 1 && (
          <section aria-labelledby="group-heading" className={card}>
            <h2 id="group-heading" className={heading}>{item.contract ? "정규직과 공무직, 남녀 평균" : "남녀 평균은 어떻게 다른가요?"}</h2>
            <table className={table}>
              <caption className="sr-only">{text.name} {YEAR}년 직원 구분별 평균연봉</caption>
              <thead><tr><th scope="col">구분</th><th scope="col">평균연봉</th>{item.tenure && <th scope="col">평균 근속</th>}</tr></thead>
              <tbody>{groups.map(([label, average, months]) => (
                <tr key={label}><th scope="row">{label}</th><td>{money(average)}</td>{item.tenure && <td>{months ? `${tenureYears(months)}년` : "-"}</td>}</tr>
              ))}</tbody>
            </table>
            {text.gender && <p className={note}>{text.gender}</p>}
          </section>
        )}
      </div>

      <GuideMidAd />

      <div className="mx-auto max-w-4xl px-4 pb-10 sm:px-6">
        {item.hires && text.hiring && (
          <section aria-labelledby="hire-heading" className={card.replace("mt-8 ", "")}>
            <h2 id="hire-heading" className={heading}>해마다 몇 명을 뽑나요?</h2>
            <p className={note}>{text.hiring}</p>
            <table className={table}>
              <caption className="sr-only">{text.name} 연도별 정규직 신규채용 인원</caption>
              <thead><tr><th scope="col">연도</th><th scope="col">정규직 신규채용</th></tr></thead>
              <tbody>
                <tr><th scope="row">{YEAR + 1} (9월까지)</th><td>{people(item.hires[1])}</td></tr>
                {item.hires[0].map((count, index) => <tr key={index}><th scope="row">{YEAR - index}</th><td>{people(count)}</td></tr>)}
              </tbody>
            </table>
          </section>
        )}

        <section aria-labelledby="peer-heading" className={item.hires ? card : card.replace("mt-8 ", "")}>
          <h2 id="peer-heading" className={heading}>다른 기관과 견주면 어느 정도인가요?</h2>
          <p className={note}>{text.rank}</p>
          <table className={table}>
            <caption className="sr-only">{josa(text.name, "과/와")} 신입 초봉이 가까운 기관</caption>
            <thead><tr><th scope="col">기관</th><th scope="col">신입 초봉</th><th scope="col">정규직 평균</th></tr></thead>
            <tbody>
              {[...peers, item].sort((a, b) => b.entry![0] - a.entry![0]).map((peer) => (
                <tr key={peer.slug} className={peer === item ? "bg-accent/50" : undefined}>
                  <th scope="row">{peer === item ? text.name : <Link href={publicInstitutionPath(peer)} className="text-link underline underline-offset-4">{peer.name}</Link>}</th>
                  <td>{money(peer.entry![0])}</td><td>{money(peer.average[0])}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Link href="/public-institutions" className="mt-5 inline-flex min-h-12 items-center rounded-xl bg-primary px-5 font-semibold text-primary-foreground">공공기관 521곳 순위 보기</Link>
        </section>

        {text.faq.length > 0 && (
          <section aria-labelledby="faq-heading" className="mt-8">
            <h2 id="faq-heading" className={`${heading} mb-4`}>자주 묻는 질문</h2>
            <div className="space-y-3">{text.faq.map((faq) => (
              <details key={faq.question} className="rounded-2xl border border-border bg-card p-5"><summary className="cursor-pointer break-keep font-semibold leading-7">{faq.question}</summary><p className="faq-answer mt-3 text-sm leading-7 text-muted-foreground">{faq.answer}</p></details>
            ))}</div>
          </section>
        )}

        <section aria-labelledby="fact-heading" className={card}>
          <h2 id="fact-heading" className={heading}>{josa(text.name, "은/는")} 어떤 곳인가요?</h2>
          <dl className="mt-4 grid gap-x-4 gap-y-3 text-sm leading-7 [grid-template-columns:5rem_1fr]">
            {facts.map(([label, value]) => <div key={label} className="contents"><dt className="text-muted-foreground">{label}</dt><dd className="break-keep">{value}</dd></div>)}
          </dl>
        </section>

        <section aria-labelledby="source-heading" className="mt-8 text-sm leading-7 text-muted-foreground">
          <h2 id="source-heading" className="text-base font-bold text-foreground">자료의 출처</h2>
          <p className="mt-2">금액은 모두 {josa(text.name, "이/가")} {source}에 공시한 {YEAR}년 결산 값이고 1만원 미만은 반올림했습니다. 정규직 평균에는 성과상여금이 들어 있습니다. 공시를 읽은 날은 {readOn}입니다. 지원하기 전에 채용 공고의 금액을 함께 확인하세요.</p>
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
            {sources.map(([label, href]) => <li key={href}><a href={href} target="_blank" rel="nofollow noopener noreferrer" className="inline-flex min-h-8 items-center gap-1 text-link underline underline-offset-4">{label}<ExternalLink aria-hidden="true" className="h-3 w-3" /></a></li>)}
            {item.homepage && <li><a href={item.homepage} target="_blank" rel="nofollow noopener noreferrer" className="inline-flex min-h-8 items-center gap-1 text-link underline underline-offset-4">기관 누리집<ExternalLink aria-hidden="true" className="h-3 w-3" /></a></li>}
          </ul>
        </section>
      </div>
      <PageFooterAds maxWidth="4xl" />
      <AutoShareSection contentType="company" maxWidth="5xl" className="pb-16" />
    </div>
  );
}
