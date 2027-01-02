// /public-institutions/[slug] — 공공기관·지방공기업 한 곳의 신입 초봉, 평균연봉, 공무직 평균, 채용 인원.
// 값은 모두 알리오·클린아이 공시 원문이다(src/data/publicInstitutions.ts). 추정은 없고, 공시에 없는 칸은 줄째 빠진다.
// 첫 화면은 신입 초봉과 세후 월급, 같은 유형 안의 자리(PayHero) → 이 기관만의 숫자 셋 → 초봉의 내용 → 추이와 평균 → 채용과 비교 → 질문 차례다.
// 광고는 상장사 공시 쪽과 같은 다섯이고, 둘이 맞닿지 않게 사이마다 글을 둔다(2027-01-01). 단추나 막대 바로 옆에도 두지 않는다.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Building2, ExternalLink } from "lucide-react";
import { CalcResultAd, GuideMidAd, HomeTopAd, InArticleAd } from "@/components/AdPlacement";
import Link from "@/components/AppLink";
import AutoShareSection from "@/components/AutoShareSection";
import Breadcrumbs from "@/components/Breadcrumbs";
import CoupangBanner from "@/components/CoupangBanner";
import JsonLd from "@/components/JsonLd";
import { SplitBar } from "@/components/motion/Meter";
import PayHero, { ASIDE } from "@/components/stats/PayHero";
import PayRankHill from "@/components/stats/PayRankHill";
import PaySlide from "@/components/stats/PaySlide";
import RowBar, { BARS } from "@/components/stats/RowBar";
import PayRankLine from "@/components/wage/PayRankLine";
import { CURRENT_RATES_YEAR } from "@/config/currentRates";
import { tenureYears } from "@/data/publicPay";
import { PUBLIC_INSTITUTIONS, PUBLIC_INSTITUTIONS_READ_ON, type PublicInstitution } from "@/data/publicInstitutions";
import {
  entryPayslip, getPublicInstitution, money, notableGroup, PUBLIC_INSTITUTION_YEAR as YEAR, publicInstitutionNotable, publicInstitutionPath, publicInstitutionPeers, publicInstitutionPlace, publicInstitutionText,
} from "@/lib/publicInstitutionPages";
import { josa } from "@/lib/josa";
import { formatManwonShort } from "@/lib/manwonFormat";
import { payParts } from "@/lib/payParts";
import { schoolPension } from "@/lib/publicPayRows";
import { jobSalaryHref } from "@/lib/salaryStaticParams";
import { buildPageMetadata } from "@/lib/seo";
import { breadcrumbLd, faqLd } from "@/lib/structuredData";

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => PUBLIC_INSTITUTIONS.map(({ slug }) => ({ slug }));

type Props = { params: Promise<{ slug: string }> };
const PART_NAMES = ["기본급", "고정수당", "실적수당", "급여성 복리후생비", "성과상여금", "기타"];
const readOn = PUBLIC_INSTITUTIONS_READ_ON.replace(/^(\d+)-0?(\d+)-0?(\d+)$/, "$1년 $2월 $3일");
/** 초봉의 몫마다의 색 — 표의 점과 막대가 같은 색을 쓴다 */
const PART_COLORS = ["hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))", "hsl(var(--chart-4))", "hsl(var(--chart-5))", "hsl(var(--muted-foreground))"];
const people = (count: number | null | undefined) => (count === null || count === undefined ? "-" : `${Math.round(count).toLocaleString("ko-KR")}명`);
const card = "mt-8 rounded-2xl border border-border bg-card p-5 sm:p-7";
const heading = "text-xl font-bold sm:text-2xl";
const note = "mt-3 text-sm leading-7 text-muted-foreground";
const table = "ms-tight-table mt-4 w-full text-sm [&_tbody_th]:bg-transparent [&_td]:text-right [&_td]:tabular-nums [&_thead_th:not(:first-child)]:text-right";
const Dot = ({ color }: { color: string }) => <i aria-hidden="true" className="mr-2 inline-block h-2.5 w-2.5 rounded-full" style={{ background: color }} />;
const won = (value: number) => `${value.toLocaleString("ko-KR")}원`;
const NEXT = [
  ["공기업·공공기관 연봉 순위 521곳", "/public-institutions"],
  ["2027년 공무원 봉급표와 실수령액", "/civil-servant-pay-2027"],
  ["공무원·공공기관 월급 계산기", "/calc/civil-servant-net-pay"],
  ["직업별 연봉 순위 461개", "/job"],
] as const;

/** 첫 월급에서 떼는 돈 — 항목별 금액이 공시에 없는 지방공기업의 첫 상자 */
function Payslip({ item, name }: { item: PublicInstitution; name: string }) {
  const pay = entryPayslip(item);
  const parts = payParts(pay);
  return (
    <>
      <SplitBar pour className="mt-4 h-3" parts={parts} />
      <table className={table}>
        <caption className="sr-only">{name} 신입 한 달 월급의 세전, 공제, 세후</caption>
        <thead><tr><th scope="col">한 달</th><th scope="col">금액</th></tr></thead>
        <tbody>
          <tr><th scope="row">세전 월급</th><td>{won(pay.gross)}</td></tr>
          {parts.slice(1).map((part) => <tr key={part.key}><th scope="row"><Dot color={part.color} />{part.label}</th><td>−{won(part.value)}</td></tr>)}
          <tr><th scope="row"><Dot color={parts[0].color} />세후 월급</th><td className="font-bold">{won(pay.monthlyNet)}</td></tr>
        </tbody>
      </table>
    </>
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = getPublicInstitution((await params).slug);
  if (!item) return { title: "페이지를 찾을 수 없습니다", robots: { index: false, follow: false } };
  const text = publicInstitutionText(item);
  return buildPageMetadata({
    title: text.title, description: text.description, path: publicInstitutionPath(item),
    keywords: [`${text.name} 연봉`, `${text.name} 초봉`, `${text.name} 신입 연봉`, `${text.name} 공무직 연봉`, `${text.name} 성과급`, ...(text.called ? [`${text.called} 연봉`, `${text.called} 초봉`] : [])],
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
  const manwon = Math.round(entry[0] / 10);
  const place = publicInstitutionPlace(item);
  // 사학연금에 드는 기관은 직장인의 세후로 셈하는 금액 쪽(/salary)과 막대로 잇지 않는다 — 직업 쪽의 공무원·교원과 같은 규칙
  const school = schoolPension(item.name);
  const cards = [
    ["정규직 평균연봉", money(item.average[0]), item.tenure ? `근속 ${tenureYears(item.tenure)}년` : "클린아이 공시"],
    item.contract && ["공무직 평균연봉", money(item.contract[0]), item.contract[1] ? `근속 ${tenureYears(item.contract[1])}년` : "무기계약직"],
    ["정규직 인원", people(item.staff?.[0]), item.kind === 3 ? "2025년 말 정원" : "2026년 9월"],
    item.contract && [`${YEAR}년 정규직 채용`, people(item.hires?.[0][0]), item.hires?.[1] ? `${YEAR + 1}년은 9월까지 ${people(item.hires[1])}` : "무기계약직 제외"],
  ].filter((card): card is string[] => Boolean(card));
  const most = Math.max(...item.average);
  // 성과상여금이 없는 곳(국립대병원 등)은 다섯 해가 모두 0원으로 공시된다 — 그 칸은 그리지 않는다
  const bonuses = item.averageBonus?.slice(0, text.years).some((value) => value >= 100) ? item.averageBonus : null;
  // 막대의 표시 — 공무직 평균이 초봉과 정규직 평균 사이에 있을 때만 가운데에 적는다
  const contract = item.contract ? Math.round(item.contract[0] / 10) : 0;
  const averageManwon = Math.round(item.average[0] / 10);
  const marks: [string, number][] = [["신입", manwon], ...(contract > manwon && contract < averageManwon ? [["공무직", contract] as [string, number]] : []), ["평균", averageManwon]];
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
        </header>
        <div className="mt-4">
          <PayHero
            label={`신입 초봉 (${YEAR}년 결산)`}
            amount={formatManwonShort(manwon)}
            aside={school
              ? <p className={`${ASIDE} border border-electric/30 bg-white text-electric dark:bg-canvas-900`}><span>세후 월 약<br /> {text.net}만원</span></p>
              : <Link href={jobSalaryHref(manwon)} className={`${ASIDE} bg-electric text-white transition-colors hover:bg-electric/90`}><span>세후 월 약<br /> {text.net}만원 →</span></Link>}
            place={{ name: "여기", value: manwon, others: place.others }}
            note={`신입 초봉이 공시된 ${text.kindText} ${place.total}곳 가운데 ${place.rank}위입니다. 1년치 세전 금액이고, 줄의 숫자는 만원입니다.`}
          />
        </div>
        <p className="speakable-summary mt-4 break-keep text-base leading-7 text-muted-foreground">{text.lead}</p>
        <dl className={`mt-4 grid grid-cols-2 gap-3 ${cards.length > 2 ? "sm:grid-cols-4" : ""}`}>
          {cards.map(([label, value, sub]) => (
            <div key={label} className="rounded-2xl border border-border bg-card p-4">
              <dt className="break-keep text-sm text-muted-foreground">{label}</dt>
              <dd className="mt-1"><strong className="block text-lg tabular-nums">{value}</strong><span className="block break-keep text-xs text-muted-foreground">{sub}</span></dd>
            </div>
          ))}
        </dl>

        <section aria-labelledby="notable-heading" className={card}>
          <h2 id="notable-heading" className={heading}>다른 곳과 무엇이 다른가요?</h2>
          <ul className="mt-3 divide-y divide-border">
            {publicInstitutionNotable(item).map((fact) => (
              <li key={fact.id} className="flex items-center gap-3 py-3">
                <strong className="min-w-[4.25rem] shrink-0 whitespace-nowrap text-lg tabular-nums text-link sm:min-w-[6rem] sm:text-xl">{fact.figure}</strong>
                <span className="min-w-0 break-keep text-sm leading-6 text-muted-foreground">{fact.text} <b className="font-semibold text-foreground">{fact.rank}</b></span>
              </li>
            ))}
          </ul>
          <p className="mt-2 break-keep text-xs leading-5 text-muted-foreground">순위는 머니샐러리가 {source}의 자세한 공시를 옮겨 둔 {notableGroup(item)} 안에서 셌습니다. 항목마다 값이 있는 곳의 수가 다릅니다.</p>
        </section>

        <section aria-labelledby="entry-heading" className={card}>
          <h2 id="entry-heading" className={heading}>{item.entryParts ? `신입 초봉 ${money(entry[0])}, 무엇이 들어 있나요?` : "첫 월급에서 얼마를 떼나요?"}</h2>
          {item.entryParts ? (
            <>
              <SplitBar pour className="mt-4 h-3" parts={item.entryParts.flatMap((value, index) => (value >= 10 ? [{ label: PART_NAMES[index], value, color: PART_COLORS[index] }] : []))} />
              <table className={table}>
                <caption className="sr-only">{text.name} {YEAR}년 신입 초임의 항목별 금액</caption>
                <thead><tr><th scope="col">항목</th><th scope="col">1년 금액</th></tr></thead>
                <tbody>
                  {item.entryParts.map((value, index) => value >= 10 && <tr key={PART_NAMES[index]}><th scope="row"><Dot color={PART_COLORS[index]} />{PART_NAMES[index]}</th><td>{money(value)}</td></tr>)}
                  <tr><th scope="row">합계</th><td className="font-bold">{money(entry[0])}</td></tr>
                </tbody>
              </table>
            </>
          ) : <Payslip item={item} name={text.name} />}
          {text.entryNotes.map((sentence) => <p key={sentence} className={note}>{sentence}</p>)}
          <p className={note}>
            {item.apbaId ? "대졸 사무직, 군 미필, 무경력 신입이 대졸 최하위 직급에서 받는 금액이 기준입니다. " : ""}
            {school
              ? `세후 월급은 초봉을 12로 나눠 사학연금 9%와 ${CURRENT_RATES_YEAR}년 건강보험료, 소득세를 뺀 값입니다(본인 1명, 비과세 월 20만원). ${school}`
              : `세후 월급은 초봉을 12로 나누고 ${CURRENT_RATES_YEAR}년 요율로 계산했습니다(본인 1명, 비과세 월 20만원).`}
          </p>
        </section>
      </main>

      <CalcResultAd />

      <div className="mx-auto max-w-4xl px-4 pb-10 sm:px-6">
        <section aria-labelledby="trend-heading" className={card.replace("mt-8 ", "")}>
          <h2 id="trend-heading" className={heading}>{text.years > 1 ? `${text.years}년 동안 얼마나 달라졌나요?` : `${YEAR}년 신입 초봉과 정규직 평균`}</h2>
          <p className={note}>{text.trend}</p>
          <div className={BARS}>
          <table className={table}>
            <caption className="sr-only">{text.name} 연도별 신입 초봉과 정규직 평균</caption>
            <thead><tr><th scope="col">연도</th><th scope="col">신입 초봉</th><th scope="col">정규직 평균</th>{bonuses && <th scope="col">그중 성과급</th>}</tr></thead>
            <tbody>{item.average.slice(0, text.years).map((value, index) => (
              <tr key={index} data-ms-quiet=""><th scope="row"><RowBar value={value / most} />{YEAR - index}</th><td>{entry[index] ? money(entry[index]) : "-"}</td><td>{value ? money(value) : "-"}</td>{bonuses && <td>{bonuses[index] >= 100 ? money(bonuses[index]) : "-"}</td>}</tr>
            ))}</tbody>
          </table>
          </div>
        </section>

        {!school && (
          <div className="mt-8">
            <PaySlide
              title={`${text.name}에서 연봉이 오르면`}
              name={text.name}
              from={manwon}
              to={averageManwon}
              start={manwon}
              marks={marks}
              money={formatManwonShort}
              href={jobSalaryHref}
              span="신입 초봉부터 정규직 평균까지"
            />
          </div>
        )}

        {groups.length > 1 && (
          <section aria-labelledby="group-heading" className={card}>
            <h2 id="group-heading" className={heading}>{item.contract ? "정규직과 공무직, 남녀 평균" : "남녀 평균은 어떻게 다른가요?"}</h2>
            <div className={BARS}>
            <table className={table}>
              <caption className="sr-only">{text.name} {YEAR}년 직원 구분별 평균연봉</caption>
              <thead><tr><th scope="col">구분</th><th scope="col">평균연봉</th>{item.tenure && <th scope="col">평균 근속</th>}</tr></thead>
              <tbody>{groups.map(([label, average, months]) => (
                <tr key={label} data-ms-quiet=""><th scope="row"><RowBar value={average / Math.max(...groups.map((row) => row[1]))} />{label}</th><td>{money(average)}</td>{item.tenure && <td>{months ? `${tenureYears(months)}년` : "-"}</td>}</tr>
              ))}</tbody>
            </table>
            </div>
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
            <div className={BARS}>
            <table className={table}>
              <caption className="sr-only">{text.name} 연도별 정규직 신규채용 인원</caption>
              <thead><tr><th scope="col">연도</th><th scope="col">정규직 신규채용</th></tr></thead>
              <tbody>
                {[item.hires[1], ...item.hires[0].slice(0, text.years)].map((count, index, all) => (
                  <tr key={index} data-ms-quiet=""><th scope="row"><RowBar value={(count ?? 0) / Math.max(1, ...all.map((value) => value ?? 0))} />{index ? YEAR + 1 - index : `${YEAR + 1} (9월까지)`}</th><td>{people(count)}</td></tr>
                ))}
              </tbody>
            </table>
            </div>
          </section>
        )}

        <section aria-labelledby="peer-heading" className={item.hires ? card : card.replace("mt-8 ", "")}>
          <h2 id="peer-heading" className={heading}>다른 기관과 견주면 어느 정도인가요?</h2>
          <p className={note}>{text.rank} <Link href="/public-institutions" className="font-semibold text-link underline underline-offset-4">공공기관 521곳 순위 보기</Link></p>
          <div className={BARS}>
          <table className={table}>
            <caption className="sr-only">{josa(text.name, "과/와")} 신입 초봉이 가까운 기관</caption>
            <thead><tr><th scope="col">기관</th><th scope="col">신입 초봉</th><th scope="col">정규직 평균</th></tr></thead>
            <tbody>
              {[...peers, item].sort((a, b) => b.entry![0] - a.entry![0]).map((peer, _, all) => (
                <tr key={peer.slug} data-ms-quiet="" {...(peer === item && { "data-mine": "" })}>
                  <th scope="row"><RowBar value={peer.entry![0] / all[0].entry![0]} />{peer === item ? text.name : <Link href={publicInstitutionPath(peer)} className="text-link underline underline-offset-4">{peer.name}</Link>}</th>
                  <td>{money(peer.entry![0])}</td><td>{money(peer.average[0])}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </section>

        <div className="mt-8">
          <PayRankHill manwon={averageManwon}>
            <PayRankLine label={`${text.name} 정규직 평균연봉`} manwon={averageManwon} basis="gross" />
          </PayRankHill>
        </div>
      </div>

      <HomeTopAd />

      <div className="mx-auto max-w-4xl px-4 pb-10 sm:px-6">
        {text.faq.length > 0 && (
          <section aria-labelledby="faq-heading">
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

      </div>

      <InArticleAd />

      <div className="mx-auto max-w-4xl px-4 pb-10 sm:px-6">
        <section aria-labelledby="source-heading" className="text-sm leading-7 text-muted-foreground">
          <h2 id="source-heading" className="text-base font-bold text-foreground">자료의 출처</h2>
          <p className="mt-2">금액은 모두 {josa(text.name, "이/가")} {source}에 공시한 {YEAR}년 결산 값이고 1만원 미만은 반올림했습니다. 정규직 평균에는 성과상여금이 들어 있습니다. 공시를 읽은 날은 {readOn}입니다. 지원하기 전에 채용 공고의 금액을 함께 확인하세요.</p>
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
            {sources.map(([label, href]) => <li key={href}><a href={href} target="_blank" rel="nofollow noopener noreferrer" className="inline-flex min-h-8 items-center gap-1 text-link underline underline-offset-4">{label}<ExternalLink aria-hidden="true" className="h-3 w-3" /></a></li>)}
            {item.homepage && <li><a href={item.homepage} target="_blank" rel="nofollow noopener noreferrer" className="inline-flex min-h-8 items-center gap-1 text-link underline underline-offset-4">기관 누리집<ExternalLink aria-hidden="true" className="h-3 w-3" /></a></li>}
          </ul>
        </section>
      </div>
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <CoupangBanner responsive={{ mobile: "mobile-banner", desktop: "leaderboard" }} />
        {/* 마지막 광고와 공유 단추 사이 — 누를 것이 광고에 바로 닿지 않게 글을 먼저 둔다 */}
        <nav aria-labelledby="more-heading" data-msy-module="institution-more" className="my-10">
          <h2 id="more-heading" className="text-lg font-bold">이어서 보기</h2>
          <p className="mt-1 break-keep text-sm leading-6 text-muted-foreground">다른 기관의 초봉과 세후 금액, 공무원과의 차이를 볼 수 있습니다.</p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {NEXT.map(([label, href]) => (
              <li key={href}><Link href={href} className="flex min-h-12 items-center rounded-xl border border-border bg-card px-4 text-sm font-semibold text-link transition-colors hover:bg-accent">{label}</Link></li>
            ))}
          </ul>
        </nav>
      </div>
      <AutoShareSection contentType="company" maxWidth="5xl" className="pb-16" />
    </div>
  );
}
