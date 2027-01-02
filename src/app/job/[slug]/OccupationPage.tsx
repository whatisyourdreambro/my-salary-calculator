// src/app/job/[slug]/OccupationPage.tsx
//
// 정부 조사(워크피디아)로 만든 직업 쪽 111개의 화면 — 같은 폴더의 page.tsx 가 주소를 보고 고른다 (2026-12-26).
// 차례: 답(중위와 세후를 크게) → 사분위 깃발과 표 → 세 가지 자료 → 세후 막대 → 급여가 정해지는 방식(자료가 있는 직업만) → 되는 길과 전망 → 질문 → 비슷한 직업.
// 2027-01-01 — 종전 직업 쪽의 새 화면(12월 28일)과 같은 그림을 쓴다. 누르는 질문은 GuideMidAd 아래에 둔다(광고 바로 위에는 글만 온다).
// 광고는 종전 직업 쪽(page.tsx)과 같은 컴포넌트를 같은 차례로 쓴다: HomeTop → CalcResult → InArticle → GuideMid → 쿠팡 → 공유 → Multiplex.
// 두 화면은 주소로 갈려 함께 그려지지 않는다(scripts/ad-audit-allow.json 의 /job/[slug] 항목).
// 글과 숫자는 src/lib/occupationText.ts, 링크는 src/lib/occupationRanking.ts 에서 온다. 서버 컴포넌트.
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ExternalLink } from "lucide-react";
import Link from "@/components/AppLink";
import CornerArt from "@/components/art/CornerArt";
import { jobArt } from "@/lib/art/pick";
import JsonLd from "@/components/JsonLd";
import CoupangBanner from "@/components/CoupangBanner";
import ShareSection from "@/components/ShareSection";
import Reels from "@/components/motion/Reels";
import PayRankHill from "@/components/stats/PayRankHill";
import PaySlide from "@/components/stats/PaySlide";
import Quartiles from "@/components/stats/Quartiles";
import { LinkBar, UNDER } from "@/components/stats/RowBar";
import PayRankLine from "@/components/wage/PayRankLine";
import { CalcResultAd, GuideMidAd, HomeTopAd, InArticleAd, MultiplexAd } from "@/components/AdPlacement";
import { OCCUPATION_FIELDS, occupations, OCCUPATIONS_CHECKED_ON, type OccupationFacts, type OccupationPage as Page } from "@/data/occupations";
import { formatManwonShort } from "@/lib/manwonFormat";
import { occupationNeighbors, type OccupationLink } from "@/lib/occupationRanking";
import {
  educationRows,
  majorText,
  middleWord,
  OCCUPATION_PENSIONS,
  occupationDescription,
  occupationFaq,
  occupationLead,
  occupationTitle,
  occupationView,
  outlookLine,
  payTableNote,
  quartileNote,
  rankLine,
  sourceNotes,
  sourceTable,
  surveyNote,
  type OccupationView,
} from "@/lib/occupationText";
import { salaryReportHref } from "@/lib/salaryRedirect";
import { jobSalaryHref } from "@/lib/salaryStaticParams";
import { buildPageMetadata } from "@/lib/seo";
import { autoBreadcrumbLd, faqLd, itemListLd, occupationLd } from "@/lib/structuredData";
import "../../../components/stats/looks.css";

const card = "bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-4 sm:p-6 mb-6 shadow-sm";
const heading = "text-lg font-bold text-gray-900 dark:text-white";
const body = "text-sm leading-7 text-gray-600 dark:text-gray-300";
const small = "text-xs leading-6 text-gray-500 dark:text-gray-400";
// 휴대폰에서 넘치지 않게 칸 여백과 글자를 줄이는 표(globals.css). 줄 머리의 회색 바탕은 뺀다
// 두 칸 목록 — globals.css 의 낱말 단위 줄바꿈은 p·li·h1~h6 에만 걸려 있어 dl 과 질문(summary)에는 여기서 건다
const list = "divide-y wage-divide-gray-100 rounded-xl border border-gray-100 text-sm break-keep [overflow-wrap:anywhere] dark:divide-gray-700 dark:border-gray-700";
const table = "ms-tight-table w-full [&_:is(td,th)]:text-sm [&_tbody_th]:bg-transparent [&_tbody_th]:text-left [&_td]:text-right wage-td-tabular-nums [&_thead_th:not(:first-child)]:text-right";

/** "2026-12-26" → "2026년 12월 26일" */
const day = (iso: string) => iso.replace(/^(\d+)-0?(\d+)-0?(\d+)$/, "$1년 $2월 $3일");
const wagepedia = (code: string) => `https://www.wagework.go.kr/pt/b/a/retrieveOccpNvgtDtal.do?konetOccpCd=${code}`;

export function occupationMetadata(page: Page): Metadata {
  const view = occupationView(page);
  const name = page.searchName;
  return buildPageMetadata({
    title: occupationTitle(view),
    description: occupationDescription(view),
    path: `/job/${page.slug}`,
    keywords: [`${name} 연봉`, `${name} 월급`, `${name} 실수령액`, `${name} 연봉 실수령액`, `${name} 초봉`, ...(page.name === name ? [] : [`${page.name} 연봉`])],
  });
}

function Card({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className={card}>
      <h2 id={id} className={heading}>{title}</h2>
      {children}
    </section>
  );
}

/** 하위 25%·가운데·상위 25% 의 연봉, 세후 월급, 시급 */
function QuartileTable({ view }: { view: OccupationView }) {
  return (
    <table data-msy-module="occupation-links" className={`mt-3 ${table}`}>
      <caption className="sr-only">{`${view.page.searchName} 연봉의 하위 25%, 중위, 상위 25%와 세후 월급, 시급`}</caption>
      <thead>
        <tr>
          <th scope="col">구분</th>
          <th scope="col">연봉</th>
          <th scope="col">세후 월급</th>
          <th scope="col">시급</th>
        </tr>
      </thead>
      <tbody>
        {view.rows.map((row, i) => {
          // 금액 쪽(/salary)은 직장인의 세후라, 공무원연금·군인연금으로 셈한 직업은 잇지 않는다
          const href = view.page.slug in OCCUPATION_PENSIONS ? null : salaryReportHref(row.annual * 10_000);
          const net = `${row.net.toLocaleString("ko-KR")}만원`;
          const middle = i === 1 ? "font-bold text-gray-900 dark:text-white" : "text-gray-900 dark:text-white";
          return (
            <tr key={row.label}>
              <th scope="row" className={i === 1 ? "font-bold" : "font-medium"}>{row.label}</th>
              <td className={middle}>{formatManwonShort(row.annual)}</td>
              <td className={middle}>{href ? <Link href={href} className="text-blue-600 underline underline-offset-4 dark:text-blue-400">{net}</Link> : net}</td>
              <td className="text-gray-600 dark:text-gray-300">{`${row.hourly.toLocaleString("ko-KR")}원`}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

/** 재직자 조사·고용보험·채용공고의 세전 월 금액 */
function SourceTableView({ view }: { view: OccupationView }) {
  const { years, rows } = sourceTable(view);
  return (
    <table className={`mt-3 ${table}`}>
      <caption className="sr-only">{`${view.page.searchName} 월급을 재는 세 가지 자료, 세전 월 만원`}</caption>
      <thead>
        <tr>
          <th scope="col">세전 월, 만원</th>
          {years.map((year) => (
            <th key={year} scope="col">{year}년</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.label}>
            <th scope="row" className="font-medium">
              {row.label}
              <small className="block text-xs font-normal text-gray-500 dark:text-gray-400">{row.who}</small>
            </th>
            {row.values.map((value, i) => (
              <td key={years[i]} className="text-gray-900 dark:text-white">{value === null ? <span className="text-gray-500 dark:text-gray-400" aria-label="자료 없음">–</span> : value.toLocaleString("ko-KR")}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** 급여가 정해지는 방식 — 공식 자료에서 직접 확인한 직업만 */
function PayFacts({ name, facts }: { name: string; facts: OccupationFacts }) {
  const payNote = payTableNote(facts);
  return (
    <Card id="pay-facts" title={`${name} 급여는 이렇게 정해집니다`}>
      <p className="mt-3 text-sm leading-7 text-gray-700 dark:text-gray-200">{facts.lead}</p>
      {facts.blocks.map((block) => (
        <div key={block.title} className="mt-6">
          <h3 className="text-base font-bold text-gray-900 dark:text-white">{block.title}</h3>
          {block.text?.map((paragraph) => (
            <p key={paragraph} className={`mt-2 ${body}`}>{paragraph}</p>
          ))}
          {block.rows && (
            <dl className={`mt-3 ${list}`}>
              {block.rows.map(([item, value]) => (
                <div key={item} className="flex flex-wrap justify-between gap-x-4 gap-y-1 px-4 py-3">
                  <dt className="text-gray-600 dark:text-gray-300">{item}</dt>
                  <dd className="font-semibold text-gray-900 dark:text-white">{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      ))}
      {payNote && (
        <p className={`mt-4 rounded-xl bg-gray-50 px-4 py-3 dark:bg-gray-700/40 ${body}`}>
          {payNote.text}{" "}
          <Link href={payNote.href} data-msy-module="occupation-links" className="font-bold text-blue-600 underline underline-offset-4 dark:text-blue-400">{payNote.label}</Link>
        </p>
      )}
      {facts.links.length > 0 && (
        <ul data-msy-module="occupation-links" className="mt-6 space-y-2 text-sm">
          {facts.links.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="inline-flex min-h-11 items-center font-bold text-blue-600 hover:underline dark:text-blue-400">{link.label}</Link>
            </li>
          ))}
        </ul>
      )}
      <div className={`mt-4 border-t border-gray-100 pt-4 dark:border-gray-700 ${small}`}>
        <p>자료 확인 {day(facts.checkedOn)}</p>
        <ul>
          {facts.sources.map((source) => (
            <li key={source.url}>
              <a href={source.url} target="_blank" rel="nofollow noopener noreferrer" className="underline underline-offset-2">{source.label}</a>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}

const LICENCE_KINDS: Readonly<Record<string, string>> = {
  국가전문: "국가전문자격",
  국가기술: "국가기술자격",
  "국가공인 민간": "국가공인 민간자격",
  "비공인 민간": "민간자격",
  비공인민간: "민간자격",
  외국: "외국 자격",
};

/** 되는 길(학력·전공·자격)과 10년 전망 */
function PathAndOutlook({ view }: { view: OccupationView }) {
  const { page, facts } = view;
  const education = educationRows(view);
  const majors = majorText(view);
  const outlook = outlookLine(view);
  const licences = page.licences.slice(0, 5).map((licence) => {
    const kind = /\(([^()]+)\)$/.exec(licence)?.[1] ?? "";
    return LICENCE_KINDS[kind] ? { name: licence.slice(0, -kind.length - 2), kind: LICENCE_KINDS[kind] } : { name: licence, kind: "" };
  });
  return (
    <Card id="path" title={`${page.searchName} 되는 길과 전망`}>
      {facts?.path && <p className={`mt-3 ${body}`}>{facts.path}</p>}
      {education.length > 0 && (
        <div className="mt-5">
          <h3 className="text-base font-bold text-gray-900 dark:text-white">
            일하는 사람의 학력 <span className="text-xs font-normal text-gray-500 dark:text-gray-400">{page.surveyYear}년 재직자 조사</span>
          </h3>
          <dl className="mt-2 space-y-2 text-sm">
            {education.map(({ label, percent }) => (
              <div key={label} className="grid wage-grid-cols-4-5rem-1fr-2 items-center gap-2">
                <dt className="text-gray-600 dark:text-gray-300">{label}</dt>
                <dd className="order-last text-right font-semibold tabular-nums text-gray-900 dark:text-white">{percent}%</dd>
                <dd aria-hidden="true" className="h-2 rounded-full bg-gray-100 dark:bg-gray-700">
                  <span data-ms-bar="" className="block h-2 rounded-full wage-blue-500 dark:bg-blue-400" style={{ width: `${percent}%` }} />
                </dd>
              </div>
            ))}
          </dl>
          {majors && <p className={`mt-2 ${body}`}>{majors}</p>}
        </div>
      )}
      {licences.length > 0 && (
        <div className="mt-5">
          <h3 className="text-base font-bold text-gray-900 dark:text-white">관련 자격</h3>
          <ul className={`mt-2 ${list}`}>
            {licences.map(({ name, kind }) => (
              <li key={name + kind} className="flex flex-wrap justify-between gap-x-4 gap-y-1 px-4 py-3 text-gray-900 dark:text-white">
                {name}
                {kind && <span className="text-xs leading-5 text-gray-500 dark:text-gray-400">{kind}</span>}
              </li>
            ))}
          </ul>
          <p className={`mt-2 ${small}`}>워크피디아 목록이고, 모두 꼭 있어야 하는 것은 아닙니다.</p>
        </div>
      )}
      {outlook && (
        <div className="mt-5">
          <h3 className="text-base font-bold text-gray-900 dark:text-white">10년 일자리 전망</h3>
          <dl className={`mt-2 ${list}`}>
            <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 px-4 py-3">
              <dt className="text-gray-600 dark:text-gray-300">일하는 사람 수</dt>
              <dd className="font-semibold text-gray-900 dark:text-white">{outlook.change}</dd>
            </div>
          </dl>
          <p className={`mt-2 ${small}`}>{outlook.basis}</p>
        </div>
      )}
    </Card>
  );
}

function LinkGrid({ links }: { links: readonly OccupationLink[] }) {
  const most = Math.max(...links.map((link) => link.median));
  return (
    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
      {links.map((link) => (
        <Link key={link.href} href={link.href} className={`${UNDER} group flex items-center justify-between gap-3 rounded-xl bg-gray-50 px-4 py-3 transition-colors hover:bg-blue-50 dark:bg-gray-700/50 dark:hover:bg-blue-900/20`}>
          <LinkBar value={link.median / most} />
          <span className="text-sm font-medium text-gray-800 group-hover:text-blue-700 dark:text-gray-200 dark:group-hover:text-blue-300">{link.name}</span>
          <span className="shrink-0 text-sm font-semibold text-blue-600 dark:text-blue-400">중위 {formatManwonShort(link.median)}</span>
        </Link>
      ))}
    </div>
  );
}

export default function OccupationPage({ page }: { page: Page }) {
  const view = occupationView(page);
  const { facts, rows: [low, middle, high] } = view;
  const name = page.searchName;
  const field = OCCUPATION_FIELDS[page.field];
  const lead = occupationLead(view);
  const faq = occupationFaq(view);
  const { sameField, similarPay } = occupationNeighbors(page);
  // 장교 쪽에서는 '중위'가 계급으로 읽힌다(occupationText.ts)
  const word = middleWord(page.slug).short;
  const net = `세후 월 약 ${middle.net.toLocaleString("ko-KR")}만원`;
  const netHref = page.slug in OCCUPATION_PENSIONS ? null : jobSalaryHref(middle.annual);

  const schemas = [
    autoBreadcrumbLd(`/job/${page.slug}`, { overrides: { job: "직업별 연봉" }, leafName: name }),
    faqLd(faq),
    ...(sameField.length >= 3 ? [itemListLd({ name: `${field} 직업별 연봉`, items: sameField.map((link) => ({ name: `${link.name} 연봉`, url: link.href })) })] : []),
    occupationLd({
      name,
      description: lead.join(" "),
      url: `/job/${page.slug}`,
      // 화면의 사분위 표와 같은 값(만원 → 원)
      estimatedSalary: { median: middle.annual * 10_000, percentile25: low.annual * 10_000, percentile75: high.annual * 10_000 },
      ...(page.name === name ? {} : { alternateName: page.name }),
    }),
  ];

  return (
    <>
      <JsonLd data={schemas} />
      {/* pt-header: 고정 머리(72px)에 첫 광고가 가리지 않게 — page.tsx 와 같다 */}
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-header">
        <HomeTopAd />

        <div className="max-w-4xl mx-auto px-4 py-8">
          <nav aria-label="현재 위치" className="text-sm text-gray-500 dark:text-gray-400 mb-4 flex items-center gap-1">
            <Link href="/" className="hover:text-blue-600">홈</Link>
            <span aria-hidden>/</span>
            <Link href="/job" className="hover:text-blue-600">직업별 연봉</Link>
            <span aria-hidden>/</span>
            <span aria-current="page" className="text-gray-800 dark:text-gray-200">{name}</span>
          </nav>

          {/* 답 */}
          <header className={`relative ${card}`}>
            <CornerArt art={jobArt(page.slug, field)} title={name} />
            <div className="sm:flex sm:items-start sm:justify-between sm:gap-4">
              <div>
                <span className="mb-2 inline-block rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">{field}</span>
                <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl dark:text-white">{`${name} 연봉`}</h1>
              </div>
              {/* 중위 연봉과 세후 월급 — 종전 직업 쪽과 같은 자리와 크기 */}
              <div className="mt-3 shrink-0 sm:mt-0 sm:text-right">
                <div className="text-sm text-gray-500 dark:text-gray-400">{`${word} 연봉`}</div>
                <div className="flex items-center justify-between gap-2 sm:block">
                  <div className="whitespace-nowrap text-2xl font-bold leading-9 text-blue-600 wage-min-360px-text-3xl dark:text-blue-400"><Reels text={formatManwonShort(middle.annual)} /></div>
                  {netHref ? (
                    <Link href={netHref} className="-my-1 inline-flex min-h-11 items-center whitespace-nowrap rounded-lg bg-blue-600 px-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700 min-[360px]:px-3 sm:mb-0 sm:mt-2 sm:min-h-0 wage-py-1-5">
                      {net}<span className="max-[359px]:hidden">&nbsp;→</span>
                    </Link>
                  ) : (
                    <p className="whitespace-nowrap rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 sm:mt-2 sm:inline-block dark:bg-blue-900/30 dark:text-blue-200">{net}</p>
                  )}
                </div>
              </div>
            </div>
            <p className="mt-3 max-w-2xl break-keep text-[15px] leading-7 text-gray-700 dark:text-gray-200">{lead.join(" ")}</p>
            <p className={`mt-3 ${small}`}>{surveyNote(view)}</p>
          </header>

          <Card id="quartiles" title={`하위·${word}·상위 연봉과 세후 월급`}>
            <div className="mt-4">
              <Quartiles marks={[["하위 25%", formatManwonShort(low.annual)], [word === "가운데" ? "가운데 사람" : `${word} (상위 50%)`, formatManwonShort(middle.annual)], ["상위 25%", formatManwonShort(high.annual)]]} />
            </div>
            <QuartileTable view={view} />
            <p className={`mt-3 ${small}`}>{quartileNote(view)}</p>
          </Card>

          <CalcResultAd />

          <Card id="sources" title={`${name} 월급, 세 가지 자료로 보면`}>
            <SourceTableView view={view} />
            <div className="mt-3 space-y-2">
              {sourceNotes(view).map((note) => (
                <p key={note} className={body}>{note}</p>
              ))}
            </div>
          </Card>

          {/* 금액 쪽(/salary)은 직장인의 세후라, 공무원연금·군인연금으로 셈한 직업에는 막대를 두지 않는다 */}
          {netHref && high.annual > low.annual && (
            <PaySlide
              title="세후 실수령액 바로 계산"
              name={name}
              from={low.annual}
              to={high.annual}
              start={middle.annual}
              marks={[["하위 25%", low.annual], [word, middle.annual], ["상위 25%", high.annual]]}
              money={formatManwonShort}
              href={jobSalaryHref}
              span="하위 25%부터 상위 25%까지"
            />
          )}

          {facts && facts.blocks.length > 0 && <PayFacts name={name} facts={facts} />}

          <InArticleAd />

          <PathAndOutlook view={view} />

          <GuideMidAd />

          <Card id="faq" title="자주 묻는 질문">
            <div className="mt-2 divide-y wage-divide-gray-100 dark:divide-gray-700">
              {faq.map((item) => (
                <details key={item.question} className="py-3">
                  <summary className="cursor-pointer break-keep text-sm font-semibold leading-7 text-gray-900 [overflow-wrap:anywhere] sm:text-base dark:text-white">{item.question}</summary>
                  <p className={`faq-answer mt-1 ${body}`}>{item.answer}</p>
                </details>
              ))}
            </div>
          </Card>

          <Card id="neighbors" title="다른 직업 연봉">
            <div data-msy-module="occupation-links">
              <p className={`mt-2 ${body}`}>
                {/* 공식 답이 없는 직업은 셋째 질문이 같은 말을 한다 */}
                {facts?.faq.length ? rankLine(view) : `조사한 직업 ${occupations.length}개를 연봉이 높은 순으로 세운 표도 있습니다.`}{" "}
                <Link href="/job#ranking" className="font-bold text-blue-600 underline underline-offset-4 dark:text-blue-400">직업별 연봉 순위 보기</Link>
              </p>
              <h3 className="mt-5 text-base font-bold text-gray-900 dark:text-white">같은 분야 직업</h3>
              <LinkGrid links={sameField} />
              <h3 className="mt-5 text-base font-bold text-gray-900 dark:text-white">중위 연봉이 비슷한 직업</h3>
              <LinkGrid links={similarPay} />
            </div>
          </Card>

          <CoupangBanner responsive={{ mobile: "mobile-banner", desktop: "leaderboard" }} />

          <ShareSection
            heading="이 직업 연봉, 친구에게도 알려주세요"
            contentType="page"
            className="mt-8"
          />

          <div className="mt-8">
            <MultiplexAd />
          </div>

          {/* 이 중위 연봉이 전체 근로자 가운데 어디쯤인지 — 마지막 광고 아래 */}
          <div data-msy-module="occupation-pay-rank" className="mt-8">
            <PayRankHill manwon={middle.annual} word={word}>
              <PayRankLine label={`${name} ${word} 연봉`} manwon={middle.annual} basis="salary" />
            </PayRankHill>
          </div>

          {/* 조사 원문 — 마지막 광고 아래 */}
          <p className={`mt-8 ${small}`}>
            조사 원문:{" "}
            <a href={wagepedia(page.code)} target="_blank" rel="nofollow noopener noreferrer" className="underline underline-offset-2">
              임금직업포털 워크피디아 ‘{page.name}’
              <ExternalLink aria-hidden="true" className="ml-0.5 inline h-3 w-3" />
            </a>
            {" "}(한국고용정보원, {day(OCCUPATIONS_CHECKED_ON)} 확인). 조사한 사람이 직업마다 30명쯤이라 경력과 회사에 따라 실제 급여와 다를 수 있습니다. 하위 25%는 신입 초봉이라는 뜻이 아닙니다.
          </p>
        </div>
      </div>
    </>
  );
}
