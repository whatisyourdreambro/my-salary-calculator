// 계급·급수별 월급 쪽의 틀 — /military-pay/[rank]·/police-pay/[rank]·/firefighter-pay/[rank]·/civil-servant-pay/[rank]·/teacher-pay/[rank].
// 글과 금액은 src/data/rankPay, 계산은 src/lib/rankPay.ts. 봉급표가 공포되면 화면의 해가 저절로 바뀐다.
// 첫 화면은 2027년이다(2027-01-02): 세후 월급 하나와 같은 묶음 계급들 가운데의 자리(PayHero), 호봉을 미는 막대(RankSlide), 호봉마다의 기둥(PayColumns).
// 봉급표가 공포되기 전에는 이 셋이 '예상'이고, 글과 호봉표에는 공포된 2026년 금액을 둔다 — 어느 해의 값인지 자리마다 적는다.
// 광고는 기관별 연봉 쪽(/public-institutions/[slug])과 같은 컴포넌트를 같은 차례로 둔다: 호봉표 뒤 CalcResultAd, 승진 뒤 GuideMidAd,
// 2027년 구역 뒤 HomeTopAd, 질문과 출처 사이 InArticleAd, 끝에 쿠팡. 둘이 맞닿지 않게 사이마다 글을 둔다. 다른 계급으로 가는 표는 모든 광고 아래다.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { CalcResultAd, GuideMidAd, HomeTopAd, InArticleAd } from "@/components/AdPlacement";
import AutoShareSection from "@/components/AutoShareSection";
import Breadcrumbs from "@/components/Breadcrumbs";
import CoupangBanner from "@/components/CoupangBanner";
import JsonLd from "@/components/JsonLd";
import RankPayLinks from "@/components/RankPayLinks";
import RankStepTable, { RankAssumption } from "@/components/RankStepTable";
import PayColumns from "@/components/stats/PayColumns";
import PayHero, { ASIDE } from "@/components/stats/PayHero";
import RankSlide from "@/components/stats/RankSlide";
import { rankEntry } from "@/data/rankPay";
import { ALLOWANCE_NOTICE, APPROVED_RELEASE, PAY_NOTICE, allowance, payTable, type FactRow, type RankContent, type Source } from "@/data/rankPay/kit";
import { RANK_FAMILIES, findRank, rankPath, ranksOf } from "@/data/rankPay/nav";
import { isAnnualGrade } from "@/lib/annualGradePay";
import { josa } from "@/lib/josa";
import { ENLISTED_PAY, MILITARY_MEAL } from "@/lib/militaryNetPay";
import { HEAD_YEAR, allowancesConfirmed, draftRaise, rankConfirmed, rankYear, stepPay, type PayYear, type RankFamily, type SteppedRank } from "@/lib/rankPay";
import { rankPicture, type RankPicture } from "@/lib/rankPicture";
import { buildPageMetadata } from "@/lib/seo";
import { breadcrumbLd, faqLd } from "@/lib/structuredData";

export interface RankPageProps {
  params: Promise<{ rank: string }>;
}

const card = "mt-8 rounded-2xl border border-border bg-card p-5 sm:p-7";
const heading = "break-keep text-xl font-bold sm:text-2xl";
const note = "mt-3 break-keep text-sm leading-7 text-muted-foreground";
const table = "ms-tight-table mt-4 w-full text-sm [&_tbody_th]:bg-transparent";
/** 숫자 표 — 360px 보다 좁은 휴대폰에서는 칸 여백과 글자를 줄여 카드 밖으로 나가지 않게 한다 */
const numbers = `${table} tabular-nums [&_td]:text-right [&_thead_th:not(:first-child)]:text-right max-[359px]:[&_:is(td,th)]:!px-0.5 max-[359px]:[&_:is(td,th)]:!text-xs`;
const won = (n: number) => n.toLocaleString("ko-KR");
const man = (n: number) => (n / 10_000).toFixed(1);

const PAY_TABLE_NO: Readonly<Record<RankFamily, string>> = { military: "13", police: "10", fire: "10", general: "3", teacher: "11" };

export const rankParams = (family: RankFamily) => ranksOf(family).map(({ slug }) => ({ rank: slug }));

export async function rankMetadata(family: RankFamily, { params }: RankPageProps): Promise<Metadata> {
  const { rank: slug } = await params;
  const [nav, entry] = [findRank(family, slug), rankEntry(family, slug)];
  if (!nav || !entry) return { title: "페이지를 찾을 수 없습니다", robots: { index: false, follow: false } };
  const content = entry.content();
  const names = nav.name.split("·");
  return buildPageMetadata({
    title: content.title,
    description: rankConfirmed(family) ? content.description : draftDescription(nav.name, rankPicture(family, slug, content), content.description),
    path: rankPath(nav),
    keywords: names.flatMap((name) => [`${name} 월급`, `${name} 실수령액`, `${name} 호봉`, `${name} 연봉`, `${name} 월급 ${HEAD_YEAR}`]),
  });
}

/** 공포되기 전의 설명 — 2027년 예상을 먼저, 공포된 2026년 금액을 그다음에 말한다. 길면 뒤의 문장부터 뺀다 */
const DESCRIPTION_MAX = 160;
function draftDescription(name: string, { lead: [label], before }: RankPicture, rest: string): string {
  // '준장 9호봉 세후'처럼 칸의 이름에 계급이 들어 있으면 되풀이하지 않는다
  const who = name.split("·").some((rank) => label.startsWith(rank)) ? label : `${name} ${label}`;
  const first = before
    ? `${HEAD_YEAR}년 ${who}는 월 약 ${Math.round(before.net + before.gap)}만원 예상(봉급 ${before.raise}% 인상).`
    : `${HEAD_YEAR}년 병 봉급은 새 봉급표가 공포되어야 확정됩니다.`;
  const sentences = rest.split(/(?<=\.)\s+/);
  while (sentences.length > 1 && `${first} ${sentences.join(" ")}`.length > DESCRIPTION_MAX) sentences.pop();
  return `${first} ${sentences.join(" ")}`;
}

/** 섹션 아래 근거 줄 — 법령 이름은 한 번만 적고 조·별표마다 링크를 단다. 주소가 같은 조각(예규)은 한 링크로 묶는다 */
function Sources({ facts, label }: { facts: readonly { source: Source | readonly Source[] }[]; label: string }) {
  const groups = new Map<string, Map<string, string[]>>();
  for (const { href, label: whole, name = "", part = whole } of facts.flatMap((fact) => [fact.source].flat() as Source[])) {
    const links = groups.get(name || whole) ?? new Map<string, string[]>();
    const parts = links.get(href) ?? [];
    groups.set(name || whole, links.set(href, parts.includes(part) ? parts : [...parts, part]));
  }
  return (
    <p className="mt-4 break-keep text-xs leading-6 text-muted-foreground">
      {label}{" "}
      {[...groups].map(([name, links], g) => (
        <span key={name}>
          {g > 0 && " · "}
          {[...links].map(([href, parts], i) => {
            const text = parts.join(", ");
            return (
              <span key={href}>
                {i > 0 ? ", " : text !== name && `${name} `}
                <a href={href} target="_blank" rel="nofollow noopener noreferrer" aria-label={text === name ? undefined : `${name} ${text}`} className="underline underline-offset-2">
                  {text}
                </a>
              </span>
            );
          })}
        </span>
      ))}
    </p>
  );
}

/** 좁은 칸에 넣는 금액 — "1,500,000원"은 "150만원"으로. 원 단위는 아래 표에 있다 */
const short = (amount: string) => (/^[\d,]+0000원$/.test(amount.replace(/,/g, "")) ? `${won(Number(amount.replace(/\D/g, "")) / 10_000)}만원` : amount);

/** "연봉 60,991,000원" → 두 줄 */
const twoLines = (text: string) => [text.split(" ")[0], text.split(" ").slice(1).join(" ")];

/** 첫 화면의 답 — 2027년 세후 월급 하나, 그 옆에 2026년 금액(공포된 뒤에는 2026년과의 차이), 아래에 계급들 가운데의 자리. 병만 공포된 해의 금액이다 */
function Hero({ picture, family, confirmed }: { picture: RankPicture; family: RankFamily; confirmed: boolean }) {
  const { lead: [label, amount, sub], before, ladder } = picture;
  const aside = !before
    ? twoLines(sub)
    : confirmed
      ? [`2026년보다`, `월 ${before.gap >= 0 ? "+" : "−"}${Math.abs(before.gap).toFixed(1)}만원`]
      : ["2026년에는", `월 ${before.net.toFixed(1)}만원`];
  return (
    <PayHero
      label={ladder || before ? `${HEAD_YEAR}년 ${label} 월급${confirmed ? "" : " 예상"}` : `${rankYear(family)}년 ${label} 월급`}
      amount={short(amount)}
      aside={<p className={`${ASIDE} border border-electric/30 bg-white text-electric dark:bg-canvas-900`}><span>{aside[0]}<br /> {aside[1]}</span></p>}
      place={ladder ?? undefined}
      note={
        <>
          {ladder && `줄에는 ${RANK_FAMILIES[family].groupLabel.replace(/별 월급$/, "")} ${ladder.others.length}개를 한 호봉씩 놓았습니다(${HEAD_YEAR}년 세후, 만원). ${ladder.ends.map(([rank, at]) => `${josa(rank, "은/는")} ${at}`).join(", ")}입니다. `}
          {!confirmed && (before
            ? `2026년 봉급에 ${before.raise}% 인상을 넣고 2027년 ${family === "military" ? "급식비와 " : ""}보험료율로 셈했습니다. 새 봉급표가 공포되면 달라질 수 있습니다.`
            : family === "military" ? "2027년 병 봉급은 새 봉급표가 공포되어야 확정됩니다." : "새 봉급표가 공포되면 달라질 수 있습니다.")}
        </>
      }
    />
  );
}

/** 이름과 값 두 칸짜리 표. 금액을 확인한 해가 모두 같으면 머리글에 한 번, 다르면 칸마다 적는다 */
function FactTable({ rows, caption, amounts = false }: { rows: readonly FactRow[]; caption: string; amounts?: boolean }) {
  const years = new Set(rows.map((row) => row.year ?? 2026));
  const mixed = amounts && years.size > 1;
  return (
    <table className={table}>
      <caption className="sr-only">{caption}</caption>
      {amounts && (
        <thead>
          <tr>
            <th scope="col" className="w-[34%]">항목</th>
            <th scope="col">{mixed ? "금액" : `금액 (${[...years][0]}년)`}</th>
          </tr>
        </thead>
      )}
      <tbody>
        {rows.map((row) => (
          <tr key={row.label}>
            <th scope="row" className="w-[34%] break-keep text-left align-top">{row.label}</th>
            <td className="break-keep align-top leading-6">
              {mixed && `${row.year ?? 2026}년 `}
              {row.value}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** 병 네 계급 — 입대부터 전역까지(육군 18개월, 최저 기간에 진급) */
function EnlistedTable() {
  const months = { 이병: 2, 일병: 6, 상병: 6, 병장: 4 } as const;
  const names = Object.keys(months) as (keyof typeof months)[];
  return (
    <table className={numbers}>
      <caption className="sr-only">병 계급별 월급과 육군 18개월 합계</caption>
      <thead>
        <tr><th scope="col">계급</th><th scope="col">월급(원)</th><th scope="col">기간</th><th scope="col">합계(원)</th></tr>
      </thead>
      <tbody>
        {names.map((name) => (
          <tr key={name}><th scope="row">{name}</th><td className="font-bold">{won(ENLISTED_PAY[name])}</td><td>{months[name]}개월</td><td>{won(ENLISTED_PAY[name] * months[name])}</td></tr>
        ))}
        <tr><th scope="row">육군 전체</th><td /><td>18개월</td><td className="font-bold">{won(names.reduce((sum, name) => sum + ENLISTED_PAY[name] * months[name], 0))}</td></tr>
      </tbody>
    </table>
  );
}

function CompareTable({ compare, here }: { compare: RankContent["gap"]["compare"]; here?: string }) {
  // '같은 20호봉'이면 머리글마다 호봉을 되풀이하지 않는다
  const same = compare.label.startsWith("같은 ");
  const cells = compare.columns.map(([name, step]) => ({ label: same ? name : `${name} ${step}호봉`, ...stepPay(name, step) }));
  const at = Math.max(0, compare.columns.findIndex(([name]) => name === here));
  return (
    <>
    <PayColumns className="mt-4" rows={cells.map((cell) => ({ label: cell.label, value: cell.net / 10_000 }))} at={at} />
    <table className={numbers}>
      <caption className="sr-only">{compare.label}으로 견준 봉급과 세후</caption>
      <thead><tr><th scope="col">{compare.label}</th>{cells.map((cell) => <th key={cell.label} scope="col" className="break-keep">{cell.label}</th>)}</tr></thead>
      <tbody>
        <tr><th scope="row">봉급(원)</th>{cells.map((cell) => <td key={cell.label}>{won(cell.pay)}</td>)}</tr>
        <tr><th scope="row">월 세후(만원)</th>{cells.map((cell) => <td key={cell.label} className="font-bold">{man(cell.net)}</td>)}</tr>
        <tr><th scope="row">한 해 세전(만원)</th>{cells.map((cell) => <td key={cell.label}>{won(Math.round(cell.annual / 10_000))}</td>)}</tr>
      </tbody>
    </table>
    </>
  );
}

/** 2027년 — 공포 전에는 3.9%를 넣은 예상, 공포 뒤에는 2026년과의 차이 */
function NextTable({ steps, confirmed }: { steps: RankContent["next"]["steps"]; confirmed: boolean }) {
  const several = new Set(steps.map(([name]) => name)).size > 1;
  const annual = isAnnualGrade(steps[0][0]);
  const word = annual ? "연봉" : "봉급";
  const rows = steps.map(([name, step]) => {
    const [before, after] = ([2026, 2027] as PayYear[]).map((year) => stepPay(name, step, { year }));
    return { label: `${several ? `${name} ` : ""}${step}호봉`, before: before.salary ?? before.pay, after: after.salary ?? after.pay, netBefore: before.net, netAfter: after.net };
  });
  return (
    <table className={numbers}>
      <caption className="sr-only">{confirmed ? `2026년과 2027년 ${word} 비교` : `2027년 ${word} 예상`}</caption>
      <thead>
        <tr>
          <th scope="col">호봉</th><th scope="col">2026년 {word}</th><th scope="col">2027년 {confirmed ? word : "예상"}</th><th scope="col">{confirmed ? "세후 차이" : "예상 세후"}(만원)</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.label}>
            <th scope="row">{row.label}</th><td>{won(row.before)}</td><td className="font-bold">{won(row.after)}</td>
            <td>{confirmed ? `${row.netAfter >= row.netBefore ? "+" : "−"}${man(Math.abs(row.netAfter - row.netBefore))}` : man(row.netAfter)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** 승진·정년 표 아래에 묶음마다 한 번 적는 말 */
const CAREER_NOTE: Readonly<Record<RankFamily, string>> = {
  military: "정년이 되면 그달의 다음 달 말일에 전역합니다. 뚜렷한 공적을 세워 특별진급하면 최저 기간보다 빨리 오를 수 있습니다. 실제로 몇 년 만에 진급하는지에 대한 공식 통계는 찾지 못했습니다.",
  police:
    "승진에 필요한 기간에는 휴직, 직위해제, 징계처분 기간을 넣지 않습니다. 육아휴직처럼 넣어 주는 기간도 있습니다. 제대군인은 채용시험의 나이 상한이 복무기간에 따라 1세에서 3세까지 늘어납니다. 해양경찰은 승진 규정이 따로 있습니다.",
  fire: "승진에 필요한 기간에는 휴직과 징계처분 기간이 빠지고, 육아휴직이나 공무상 질병휴직은 들어갈 수 있습니다. 뚜렷한 공적이 있으면 특별승진도 가능합니다. 제대군인은 응시할 수 있는 나이가 1세에서 3세까지 늘어납니다.",
  general: "승진 기간에는 휴직, 직위해제, 징계처분 기간을 빼고 셉니다. 최저 기간을 채워도 결원과 승진 심사에 따라 실제로는 더 걸릴 수 있습니다.",
  teacher: "교감이나 교장이 되기까지 실제로 몇 년이 걸리는지는 공식 통계를 찾지 못해 적지 않았습니다. 위의 연수는 자격을 얻는 데 필요한 최저 기간입니다.",
};

/** 막대의 예상을 셈한 방법 — 호봉마다 넣은 인상률이 다른 계급은 그렇게 적는다 */
function slideBasis(name: SteppedRank, family: RankFamily): string {
  const [first, later] = [draftRaise(name, 1), draftRaise(name, 2)];
  const rates = first === later ? `모든 호봉에 ${first}% 인상을` : `1호봉에 ${first}%, 2호봉부터 ${later}% 인상을`;
  // 군 간부의 급식비는 2027년 예산에서 올랐다(militaryNetPay.ts MILITARY_MEAL)
  return `2026년 봉급표의 ${rates} 넣은 예상입니다. 수당은 2026년 금액, ${family === "military" ? `급식비(월 ${MILITARY_MEAL[2027] / 10_000}만원)와 ` : ""}보험료율은 2027년 값입니다.`;
}

/** 군인의 특수지근무·위험근무·특수업무수당(함정·항공 등)은 하나만 준다(수당규정 제19조 제2항). 부사관 장려수당은 예외다 */
const ONE_OF = /특수지|위험근무|함정|항공/;
const oneOfRule = (rows: readonly FactRow[]): string | null =>
  rows.some((row) => ONE_OF.test(row.label))
    ? `함정·항공·위험근무·특수지근무 수당은 둘 이상 해당해도 함께 주지 않습니다.${rows.some((row) => row.label === "부사관 장려수당") ? " 부사관 장려수당은 따로 받습니다." : ""}`
    : null;

export async function RankPayPage({ family, params }: RankPageProps & { family: RankFamily }) {
  const { rank: slug } = await params;
  const [nav, entry] = [findRank(family, slug), rankEntry(family, slug)];
  if (!nav || !entry) notFound();
  const year = rankYear(family);
  const confirmed = rankConfirmed(family);
  const decree = allowancesConfirmed(family);
  const content = entry.content();
  const { extras, career, gap, next, faq } = content;
  const picture = rankPicture(family, slug, content);
  const path = rankPath(nav);
  const { hub } = RANK_FAMILIES[family];
  const oneOf = family === "military" ? oneOfRule(extras.rows) : null;
  const crumbs = [{ name: "홈", path: "/" }, { name: hub.name, path: hub.path }, { name: `${nav.name} 월급`, path }];
  const source = payTable(PAY_TABLE_NO[family]);
  const annual = entry.ranks.length > 0 && isAnnualGrade(entry.ranks[0]);
  // 봉급 규정의 변화는 봉급표가 공포되면, 수당의 변화는 수당규정이 공포되면 확정 문장으로 바꾼다
  const items = next.items.flatMap((item) => {
    const text = (item.kind === "pay" ? confirmed : decree) ? item.done : item.draft;
    return text ? [text] : [];
  });
  const notices: Source[] = [
    // 아래의 '인상률을 알린 발표' 줄에 이미 있으면 여기서는 뺀다
    ...(confirmed ? [source] : next.sources?.includes(APPROVED_RELEASE) ? [PAY_NOTICE] : [APPROVED_RELEASE, PAY_NOTICE]),
    ...(next.items.some((item) => item.kind === "allowance") ? [decree ? allowance("제15조") : ALLOWANCE_NOTICE] : []),
  ];
  const noticeLabel = !confirmed ? "2026년 12월 29일 국무회의에서 의결된 개정안(공포되어야 확정):" : decree || notices.length === 1 ? "바탕이 된 규정:" : "봉급표는 공포된 규정, 수당은 2026년 12월 29일 의결된 개정안:";

  return (
    <div className="bg-background pt-[var(--header-height)] text-foreground">
      <JsonLd data={[breadcrumbLd(crumbs), faqLd([...faq])]} />
      <main className="mx-auto max-w-4xl px-4 pb-10 pt-6 sm:px-6 sm:pt-9">
        <Breadcrumbs items={crumbs} className="mb-5" />
        <header>
          <p className="mb-3 inline-flex flex-wrap items-center gap-x-2 rounded-full bg-accent px-3 py-1.5 text-sm font-semibold text-accent-foreground">
            {confirmed || !picture.slide ? `${year}년 봉급표 · 공무원보수규정 별표 ${PAY_TABLE_NO[family]}` : `2027년 예상 · ${year}년 봉급표(별표 ${PAY_TABLE_NO[family]})`}
          </p>
          <h1 className="break-keep text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
            {nav.name} 월급 {HEAD_YEAR}년{"\u00a0"}— {annual ? "연봉과 세후" : entry.ranks.length ? "호봉별 봉급과 세후" : "계급별 봉급"}
          </h1>
        </header>
        <div className="mt-4"><Hero picture={picture} family={family} confirmed={confirmed} /></div>
        <div className="speakable-summary mt-4 space-y-2 break-keep text-base leading-7 text-muted-foreground">
          {content.lead.map((sentence) => <p key={sentence}>{sentence}</p>)}
        </div>
        <dl className={`mt-4 grid gap-2 sm:gap-3 ${picture.rest.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
          {picture.rest.map(([label, value, sub]) => (
            <div key={label} className="rounded-2xl border border-border bg-card p-3 sm:p-4">
              <dt className="break-keep text-xs text-muted-foreground sm:text-sm">{label}{!confirmed && picture.slide && " 예상"}</dt>
              <dd className="mt-1"><strong className="block whitespace-nowrap text-base tabular-nums sm:text-lg">{short(value)}</strong><span className="block break-keep text-xs text-muted-foreground">{sub}</span></dd>
            </div>
          ))}
        </dl>
        {picture.slide && (
          <RankSlide {...picture.slide} year={HEAD_YEAR} estimate={!confirmed} annual={annual} basis={confirmed ? undefined : slideBasis(picture.slide.name as SteppedRank, family)} />
        )}

        <section aria-labelledby="step-heading" className={card}>
          <h2 id="step-heading" className={heading}>
            {entry.ranks.length ? `${nav.name} 호봉별 ${annual ? "연봉과 세후" : "봉급과 세후"}${confirmed ? ` (${year}년)` : ""}` : `계급별 월급과 전역까지 받는 돈 (${year}년)`}
          </h2>
          <figure className="mt-3">
            <PayColumns rows={picture.columns.rows} at={picture.columns.at} />
            <figcaption className="mt-2 text-center text-xs text-muted-foreground">
              {entry.ranks.length ? `${picture.columns.name} 호봉마다 세후 월급 (만원, ${HEAD_YEAR}년${confirmed ? "" : " 예상"})` : `${picture.columns.name} 계급마다 월급 (만원, ${year}년)`}
            </figcaption>
          </figure>
          {!confirmed && entry.ranks.length > 0 && (
            <>
              <h3 className="mt-6 text-lg font-bold">공포된 {year}년 봉급표</h3>
              <p className="mt-1 break-keep text-sm leading-6 text-muted-foreground">2027년 봉급표는 2026년 12월 29일 국무회의에서 의결됐고 아직 공포되지 않았습니다. 공포되면 이 표가 2027년 금액으로 바뀝니다.</p>
            </>
          )}
          {entry.ranks.length === 0 && <EnlistedTable />}
          {family === "teacher" ? <RankStepTable name="교장" label="교감·교장" /> : entry.ranks.map((name) => (
            <div key={name}>
              {entry.ranks.length > 1 && <h3 className="mt-6 text-lg font-bold">{name}</h3>}
              <RankStepTable name={name} />
            </div>
          ))}
          {content.tableNotes.map((sentence) => <p key={sentence} className={note}>{sentence}</p>)}
          {entry.ranks.length ? <RankAssumption family={family} ranks={entry.ranks} /> : <p className={note}>육군과 해병대는 18개월을 복무합니다. 최저 기간에 진급한다고 놓고 셌습니다.</p>}
        </section>
      </main>

      <CalcResultAd />

      <div className="mx-auto max-w-4xl px-4 pb-10 sm:px-6">
        <section aria-labelledby="extra-heading" className={card.replace("mt-8 ", "")}>
          <h2 id="extra-heading" className={heading}>{extras.title}</h2>
          {extras.facts.map((fact) => <p key={fact.text} className={note}>{fact.text}</p>)}
          <FactTable rows={extras.rows} caption={`${nav.name}의 수당`} amounts />
          {oneOf && <p className={note}>{oneOf}</p>}
          <Sources facts={[...extras.facts, ...extras.rows, ...(oneOf ? [{ source: allowance("제19조") }] : [])]} label={decree ? "근거:" : "근거(2027년 1월 1일 확인):"} />
        </section>

        <section aria-labelledby="career-heading" className={card}>
          <h2 id="career-heading" className={heading}>{career.title}</h2>
          <FactTable rows={career.rows} caption={`${nav.name}의 ${entry.ranks.length > 0 ? "승진 기간과 정년" : "진급 기간"}`} />
          <ul className="mt-4 list-disc space-y-2 break-keep pl-5 text-sm leading-7 text-muted-foreground">
            {career.facts.map((fact) => <li key={fact.text}>{fact.text}</li>)}
          </ul>
          {/* 병에게는 정년이 없다 */}
          {entry.ranks.length > 0 && <p className={note}>{CAREER_NOTE[family]}</p>}
          <Sources facts={[...career.facts, ...career.rows]} label="근거(2027년 1월 1일 시행 중인 법령):" />
        </section>
      </div>

      <GuideMidAd />

      <div className="mx-auto max-w-4xl px-4 pb-10 sm:px-6">
        <section aria-labelledby="gap-heading" className={card.replace("mt-8 ", "")}>
          <h2 id="gap-heading" className={heading}>{gap.title}</h2>
          <p className="mt-1 text-xs text-muted-foreground">{year}년 봉급표 기준</p>
          {gap.text.map((sentence) => <p key={sentence} className={note}>{sentence}</p>)}
          <CompareTable compare={gap.compare} here={entry.ranks[0]} />
        </section>

        <section aria-labelledby="next-heading" className={card}>
          <h2 id="next-heading" className={heading}>{confirmed ? `2027년 ${nav.name} 월급, 2026년과의 차이` : `2027년 ${nav.name} 월급은 얼마나 오르나요?`}</h2>
          <p className={note}>{next.intro}</p>
          {next.steps.length > 0 && <NextTable steps={next.steps} confirmed={confirmed} />}
          {items.length > 0 && (
            <ul className="mt-4 list-disc space-y-2 break-keep pl-5 text-sm leading-7 text-muted-foreground">
              {items.map((text) => <li key={text}>{text}</li>)}
            </ul>
          )}
          <Sources facts={notices.map((item) => ({ source: item }))} label={noticeLabel} />
          {!confirmed && next.sources && <Sources facts={[{ source: next.sources }]} label="인상률을 알린 발표와 보도:" />}
        </section>
      </div>

      <HomeTopAd />

      <div className="mx-auto max-w-4xl px-4 pb-10 sm:px-6">
        <section aria-labelledby="faq-heading">
          <h2 id="faq-heading" className={`${heading} mb-4`}>{nav.name} 월급, 자주 묻는 질문</h2>
          <div className="space-y-3">{faq.map((item) => (
            <details key={item.question} className="rounded-2xl border border-border bg-card p-5"><summary className="cursor-pointer break-keep font-semibold leading-7">{item.question}</summary><p className="faq-answer mt-3 break-keep text-sm leading-7 text-muted-foreground">{item.answer}</p></details>
          ))}</div>
          <p className={note}>
            {entry.ranks.length > 0
              ? "세후는 이 사이트가 셈한 값입니다. 명세서의 기여금은 전년도 소득으로 정한 기준소득월액에 매기고, 부양가족과 초과근무 시간도 사람마다 달라 실제 입금액과 차이가 납니다."
              : "병의 월급은 계급마다 한 금액입니다. 사람마다 다른 것은 적금에 넣는 돈과 특수지근무수당처럼 자리에 붙는 수당입니다."}
          </p>
        </section>
      </div>

      <InArticleAd />

      <div className="mx-auto max-w-4xl px-4 pb-10 sm:px-6">
        <section aria-labelledby="source-heading" className="break-keep text-sm leading-7 text-muted-foreground">
          <h2 id="source-heading" className="text-base font-bold text-foreground">자료의 출처</h2>
          <p className="mt-2">
            봉급은 공무원보수규정 별표 {PAY_TABLE_NO[family]}의 {year}년 표이고, {entry.ranks.length > 0 ? "승진과 정년, 수당은" : "진급과 수당은"} 2027년 1월 1일에 시행 중인 법령을 국가법령정보센터에서 확인했습니다.
            {decree && " 2027년에 바뀐 수당은 공포된 개정 규정을 따랐습니다."}
          </p>
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
            {[source, { label: "공무원보수규정 전문", href: "https://www.law.go.kr/법령/공무원보수규정" }, { label: "공무원수당 등에 관한 규정 전문", href: "https://www.law.go.kr/법령/공무원수당등에관한규정" }].map((item) => (
              <li key={item.href}><a href={item.href} target="_blank" rel="nofollow noopener noreferrer" className="inline-flex min-h-8 items-center gap-1 text-link underline underline-offset-4">{item.label}<ExternalLink aria-hidden="true" className="h-3 w-3" /></a></li>
            ))}
          </ul>
        </section>
      </div>
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <CoupangBanner responsive={{ mobile: "mobile-banner", desktop: "leaderboard" }} />
        <RankPayLinks family={family} current={path} />
      </div>
      <AutoShareSection contentType="page" maxWidth="4xl" className="pb-16" />
    </div>
  );
}
