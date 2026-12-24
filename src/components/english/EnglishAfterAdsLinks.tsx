"use client";

// 영문 페이지의 '다음 단계' 링크 — src/app/en/layout.tsx 의 **맨 끝**(EnglishPageExtras 의 PageFooterAds·공유 fallback 뒤)에만.
// 2026-10-19(d1d5ef80c)에 /en/tools/<slug>·/en/help·/en/about 본문(EnglishPageExtras 광고 위)에 들어간 링크 섹션·문장을
// 문구 그대로 옮겼다(B12·P2UX-01, 운영자 승인 2026-11-01 — 2026-08-16 '광고 위 UI 삽입 금지' 규칙).
// - /en/season 연말정산 날짜와 /en/flat-tax 연봉별 비교표는 여기에서 새로 만들었다(2026-12-25) — 광고 위 본문에 두지 않는다.
// - layout 에는 params 가 없어 usePathname 으로 고른다(CalcNewsNote·TopicNextSteps 와 같은 패턴). usePathname 은 서버 렌더에서도
//   동작하므로 프리렌더 HTML 에 링크가 그대로 들어간다. EnglishPageExtras(광고·공유)는 하이드레이션 뒤에만 그려지므로
//   SSR HTML 에서는 본문 바로 뒤, 그 뒤에는 광고·공유 아래에 놓인다 — 광고가 이 상자 위로 올라온다.
// - 화면 문구는 영어만(englishFunContentLinks.test.ts 가 한글 혼입을 막는다). 맵에 없는 경로·없는 도구 slug 는 null.
// - nav 가 아니라 section 이다: 본문 링크로 집계되는 자리(qa-page-quality analyzeHtml)를 옮기기 전과 같게 둔다.
import { usePathname } from "next/navigation";
import Link from "@/components/AppLink";
import EnglishContentLinks from "./EnglishContentLinks";
import { ENGLISH_TOOL_READING } from "@/lib/englishContentLinks";
import type { EnglishToolSlug } from "@/lib/englishTools";

const WRAPPER = "ms-page min-w-0 pb-16 text-foreground";
const CARD = "rounded-2xl border border-border bg-background p-5 sm:p-7";
const LINK = "text-primary underline";
/** law.go.kr 조세특례제한법 (22152,20261222) — 화면·HTML 에 한글이 섞이지 않게 인코딩한 주소 */
const FLAT_TAX_LAW_URL = encodeURI("https://www.law.go.kr/법령/조세특례제한법/(22152,20261222)");

/** Annual pay, progressive tax, flat tax on 2026 pay, flat tax on pay from 2027 (KRW, local tax included).
 *  Fixed figures keep the tax tables out of this shared client bundle; y27EnglishFlatTax.test.ts recalculates them. */
export const FLAT_TAX_EXAMPLES = [
  [60_000_000, 5_436_750, 12_540_000, 13_860_000],
  [100_000_000, 15_224_000, 20_900_000, 23_100_000],
  [150_000_000, 33_904_750, 31_350_000, 34_650_000],
  [200_000_000, 53_817_500, 41_800_000, 46_200_000],
] as const;

/** /en/tools/<slug> 에서 읽기 목록이 있는 도구 slug 만 돌려준다(없는 slug·하위 경로는 null). */
export function englishToolSlugFromPath(pathname: string): EnglishToolSlug | null {
  const slug = /^\/en\/tools\/([^/]+)$/.exec(pathname)?.[1];
  return slug && Object.prototype.hasOwnProperty.call(ENGLISH_TOOL_READING, slug) ? (slug as EnglishToolSlug) : null;
}

export default function EnglishAfterAdsLinks() {
  const raw = usePathname() ?? "";
  const pathname = raw.length > 1 ? raw.replace(/\/+$/, "") : raw;

  const slug = englishToolSlugFromPath(pathname);
  if (slug) {
    const reading = ENGLISH_TOOL_READING[slug];
    return (
      <div className={WRAPPER}>
        <section aria-labelledby="tool-next-question" className={CARD}>
          <h2 id="tool-next-question" className="text-2xl font-bold">Check the next part of your plan</h2>
          <EnglishContentLinks items={[reading.context, ...reading.tools]} />
          <div className="mt-5">
            <Link href="/en/help" className="inline-flex min-h-11 items-center font-semibold text-primary underline">Methods, sources and help</Link>
          </div>
        </section>
      </div>
    );
  }

  if (pathname === "/en/help") {
    return (
      <div className={WRAPPER}>
        <section aria-label="Related pages" className={CARD}>
          <p>Changing jobs or preparing a settlement? Use the <Link href="/en/season" className={LINK}>pay and tax checklist</Link> to distinguish the income year, payment date and filing step.</p>
          <p className="mt-3">The <Link href="/en/calculators" className={LINK}>calculator overview</Link> separates payroll, tax and general arithmetic. The <Link href="/en/guides" className={LINK}>English guides</Link> explain the documents and assumptions to check before using those results.</p>
          <p className="mt-3">The <Link href="/en/terms" className={LINK}>terms of use</Link> explain the limits of these reference estimates and the conditions for quoting site content.</p>
          <p className="mt-3">Read the <Link href="/en/privacy" className={LINK}>privacy policy</Link> for the data handling described here. <Link href="/en/about" className={LINK}>About Moneysalary</Link> explains who maintains the methods and reviews corrections.</p>
        </section>
      </div>
    );
  }

  // 2026년 귀속 연말정산 날짜: 국세청 2026-12-16 안내(nttSn=1356780). 단일세율 21%·2029년 말 기한: 조세특례제한법 제18조의2,
  // 법률 제22152호(2026-12-22 공포, 2027-01-01 시행) 부칙 제43조 — 2026년에 번 급여는 19% 그대로.
  if (pathname === "/en/season") {
    return (
      <div className={WRAPPER}>
        <section aria-labelledby="season-settlement-dates" className={CARD}>
          <h2 id="season-settlement-dates" className="text-2xl font-bold">Year-end tax settlement dates for 2026 income</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 leading-7">
            <li><strong>January 15, 2027 (Friday):</strong> the tax office opens its online deduction records on Hometax. Report missing medical costs on January 15–17.</li>
            <li><strong>January 19, 2027:</strong> last day to agree that the tax office sends your records directly to your employer, if your employer uses that service. Employers receive them on January 20.</li>
            <li><strong>February–March 2027:</strong> the refund or extra tax usually appears in one of these payslips. Your employer sets the date.</li>
            <li><strong>March 10, 2027:</strong> employers file the annual wage statements.</li>
          </ul>
          <p className="mt-4 leading-7">Foreign employees who qualify can choose the flat tax in this settlement by giving the employer the flat-tax application form. The national rate is 19% on pay earned in 2026 and 21% on pay earned from January 1, 2027. <Link href="/en/flat-tax" className={LINK}>Compare both income-tax methods</Link>, or check the <Link href="/en/guides/year-end-tax-deductions-guide" className={LINK}>year-end deduction guide</Link>.</p>
          <p className="mt-3 text-sm text-muted-foreground">Sources: <a href="https://www.nts.go.kr/nts/na/ntt/selectNttInfo.do?nttSn=1356780" target="_blank" rel="noopener noreferrer" className={LINK}>National Tax Service, December 16, 2026 (Korean)</a> and <a href={FLAT_TAX_LAW_URL} target="_blank" rel="noopener noreferrer" className={LINK}>Restriction of Special Taxation Act, Article 18-2 (Korean)</a>.</p>
        </section>
      </div>
    );
  }

  if (pathname === "/en/flat-tax") {
    return (
      <div className={WRAPPER}>
        <section aria-labelledby="flat-tax-examples" className={CARD}>
          <h2 id="flat-tax-examples" className="text-2xl font-bold">At what salary is the flat tax lower?</h2>
          <p className="mt-4 leading-7">In this model, with no exemptions or contributions entered, the flat tax is lower above about KRW 135 million a year on 2026 pay and above about KRW 155 million on pay from 2027. Deductions and credits you can claim move that point higher.</p>
          <div className="mt-4 overflow-x-auto" role="region" aria-labelledby="flat-tax-examples" tabIndex={0}>
            <table className="w-full text-right text-sm tabular-nums">
              <caption className="mb-2 text-left text-muted-foreground">Annual tax in KRW, local income tax included</caption>
              <thead><tr className="border-b border-border">{["Annual pay", "Progressive", "Flat, 2026 pay (19%)", "Flat, from 2027 (21%)"].map(label => <th key={label} scope="col" className="p-2 first:text-left">{label}</th>)}</tr></thead>
              <tbody>{FLAT_TAX_EXAMPLES.map(([pay, ...taxes]) => <tr key={pay} className="border-b border-border"><th scope="row" className="p-2 text-left font-semibold">{pay.toLocaleString("en-US")}</th>{taxes.map(tax => <td key={tax} className="p-2">{tax.toLocaleString("en-US")}</td>)}</tr>)}</tbody>
            </table>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">Source for the rates and the December 31, 2029 start limit: <a href={FLAT_TAX_LAW_URL} target="_blank" rel="noopener noreferrer" className={LINK}>Restriction of Special Taxation Act, Article 18-2 (Korean)</a>, Act No. 22152 of December 22, 2026.</p>
        </section>
      </div>
    );
  }

  if (pathname === "/en/about") {
    return (
      <div className={WRAPPER}>
        <section aria-label="Related pages" className={`${CARD} max-w-3xl`}>
          <p className="text-sm leading-7 text-muted-foreground">Choose the model you need in the <Link href="/en/calculators" className={LINK}>calculator overview</Link>, or read the <Link href="/en/guides" className={LINK}>English guides</Link> for the context behind a calculation.</p>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">The <Link href="/en/terms" className={LINK}>terms of use</Link> explain the service limits and permitted use of its content.</p>
        </section>
      </div>
    );
  }

  return null;
}
