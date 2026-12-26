// 규모·직급·학력·일의 종류별 연봉 네 쪽(2026-12-26) — 출처 없는 옛 글 네 편을 통계로 새로 썼다. 주소와 가이드 태그는 그대로다.
//   /guides/big-corp-vs-mid-2026(규모) · /new-employee-2026(초봉) · /guides/career-change-mid-level(직급) · /guides/industry-best-jobs-2026(생산직·사무직)
// - 제목은 찾는 말로 시작하고 34자를 넘지 않는다. 첫 문장이 숫자와 해로 답한다.
// - 표마다 세후 월급이 있고 사이트 엔진의 현행 요율 값과 같다. 글 속의 배수와 차이는 정본(src/data/payStats2026.ts)에서 다시 셈해 견준다.
// - 네 쪽은 서로, 그리고 나이별·회사별 초봉·순위 쪽으로 이어진다. 광고의 종류·순서·자리는 종전과 같다(높이는 브라우저로 잰다: docs/ad-experiments.md).
import { existsSync, readFileSync } from "node:fs";
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/components/AppLink", () => ({
  default: ({ children, ...props }: { children: ReactNode }) => createElement("a", props, children),
}));
// 광고는 이름표로 바꿔 자리와 순서를 본다
vi.mock("@/components/AdPlacement", () => {
  const ad = (name: string) => {
    const Stub = () => createElement("ins", { "data-ad": name });
    Stub.displayName = name;
    return Stub;
  };
  return { GuideMidAd: ad("GuideMidAd"), InArticleAd: ad("InArticleAd"), HomeTopAd: ad("HomeTopAd") };
});
vi.mock("@/components/CoupangBanner", () => ({ default: () => createElement("ins", { "data-ad": "CoupangBanner" }) }));
vi.mock("@/components/ShareSection", () => ({ default: () => createElement("div", { "data-share": "" }) }));

import NewEmployeePage, { metadata } from "@/app/new-employee-2026/page";
import { CURRENT_RATES_YEAR } from "@/config/currentRates";
import { pageContentRevision } from "@/config/pageContentRevisions";
import { allCompanies } from "@/data/companies";
import * as stats from "@/data/payStats2026";
import { GUIDE_RATE_SWITCH_DAY } from "@/lib/guideReview20270101";
import { getGuideContentDate } from "@/lib/guideContentRevisions";
import { guideSupplements } from "@/lib/guides/supplements";
import { koGuides } from "@/lib/guidesContent";
import { extractGuideFaqs } from "@/lib/guideFaq";
import { hubs } from "@/lib/hubs";
import { getGuideSitemapDate } from "@/lib/guideSitemapDates";
import { formatManwonKorean as won } from "@/lib/manwonFormat";
import { listedCohort } from "@/lib/salary-data/dartLite";
import { industryRankings } from "@/lib/salary-data/dartRanking";
import { getMonthlyNetEstimateManwon } from "@/lib/salaryMetadataEstimate";
import { searchEntries } from "@/lib/searchIndex";

const SIZE = "big-corp-vs-mid-2026";
const GRADE = "career-change-mid-level";
const WORK = "industry-best-jobs-2026";
const SLUGS = [SIZE, GRADE, WORK] as const;
const DAY = "2026-12-26";
/** /new-employee-2026 — 그 판을 올린 날 */
const PAGE_DAY = "2026-12-27";

const guide = (slug: string) => koGuides.find((g) => g.slug === slug)!;
/** 태그를 뺀 글. <wbr> 는 줄을 나눌 자리일 뿐이라 빈칸 없이 잇는다 */
const plain = (html: string) =>
  html.replace(/<wbr\/?>/g, "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/\s+/g, " ");
const article = (slug: string) => plain(guide(slug).content);
const below = (slug: string) => plain(guideSupplements[slug]);
const tablesOf = (html: string) => [...html.matchAll(/<table\b[\s\S]*?<\/table>/g)].map((m) => m[0]);
const linksOf = (html: string) => [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, "&"));

const pageHtml = renderToStaticMarkup(createElement(NewEmployeePage));
const pageVisible = pageHtml.replace(/<script\b[\s\S]*?<\/script>/g, "");
const page = plain(pageVisible);
const pageTitle = (metadata.title as { absolute: string }).absolute.replace(" | 머니샐러리", "");

/** 네 쪽의 화면 글 */
const TEXTS: Record<string, string> = {
  [`/guides/${SIZE}`]: `${article(SIZE)} ${below(SIZE)}`,
  "/new-employee-2026": page,
  [`/guides/${GRADE}`]: `${article(GRADE)} ${below(GRADE)}`,
  [`/guides/${WORK}`]: `${article(WORK)} ${below(WORK)}`,
};
const HTML: Record<string, string> = {
  ...Object.fromEntries(SLUGS.map((slug) => [`/guides/${slug}`, guide(slug).content + guideSupplements[slug]])),
  "/new-employee-2026": pageVisible,
};

describe("제목·설명·날짜", () => {
  it("제목은 찾는 말로 시작하고 34자를 넘지 않는다", () => {
    const starts: Record<string, [title: string, start: string]> = {
      [SIZE]: [guide(SIZE).title, "대기업·중견기업·중소기업 평균 연봉 2027"],
      [GRADE]: [guide(GRADE).title, "직급별 연봉 2027"],
      [WORK]: [guide(WORK).title, "생산직·사무직 연봉 평균 2027"],
      page: [pageTitle, `중소기업·중견기업·대기업 초봉 ${CURRENT_RATES_YEAR}`],
    };
    for (const [key, [title, start]] of Object.entries(starts)) {
      expect(title.startsWith(start), `${key}: ${title}`).toBe(true);
      expect([...title].length, title).toBeLessThanOrEqual(34);
    }
  });

  it("검색 설명은 126자를 넘지 않고, 제목과 설명은 다른 글과 겹치지 않는다", () => {
    const titles = [...koGuides.map((g) => g.title), pageTitle];
    const descriptions = [...koGuides.map((g) => g.metaDescription ?? g.description), String(metadata.description)];
    expect(new Set(titles).size).toBe(titles.length);
    expect(new Set(descriptions).size).toBe(descriptions.length);
    for (const text of [...SLUGS.map((slug) => guide(slug).metaDescription!), String(metadata.description)]) {
      expect([...text].length, text).toBeLessThanOrEqual(126);
      expect(text).toMatch(/20\d\d년/);
      expect(text.match(/\d,\d{3}만원/g)!.length, text).toBeGreaterThanOrEqual(2);
    }
  });

  it("카드 요약은 옛 요약보다 넓지 않다 — 한 줄이던 카드가 두 줄이 되면 그 카드를 보여 주는 다른 글의 마지막 광고가 내려간다", () => {
    // 글자 수가 아니라 폭이 기준이다. 12px 카드 글꼴로 잰 폭 [옛 요약, 지금]: [462, 444], [389, 388], [415, 389].
    // 2026-12-26 첫 문구(480·419·461px)에서는 관련 글 카드가 보이는 글의 마지막 광고가 455~484px 같은 폭에서 19px 내려갔다. 바꾸면 그 글들을 모든 폭에서 다시 잰다.
    expect(Object.fromEntries(SLUGS.map((slug) => [slug, guide(slug).description]))).toEqual({
      [SIZE]: "2024년 말 월평균은 대기업 613만원, 중소기업 307만원. 중견기업 연봉은 5,135만원(잡코리아).",
      [GRADE]: "사무직 사원급 4,135만·대리 5,404만·과장 7,546만·부장 9,255만원(2024년 추정).",
      [WORK]: "2025년 평균 연봉은 사무직 5,930만원, 생산직 5,058만원(고졸 4,888만원)입니다.",
    });
    const { big, small } = stats.COMPANY_MONTHLY_2024;
    for (const amount of [`${big.mean}만원`, `${small.mean}만원`, won(stats.JOBKOREA_COMPANY_PAY.mid.mean)]) expect(guide(SIZE).description).toContain(amount);
    for (const [mean] of stats.GRADE_PAY_2024.office) expect(guide(GRADE).description).toContain(`${mean.toLocaleString("ko-KR")}만`);
    for (const amount of [stats.OCCUPATION_PAY_2025[1][1], stats.OCCUPATION_PAY_2025[2][1], stats.HIGH_SCHOOL_PAY_2025.production]) expect(guide(WORK).description).toContain(won(amount));
  });

  it("화면·검색 날짜는 글을 고친 날이다", () => {
    for (const slug of SLUGS) {
      expect(getGuideContentDate(guide(slug)), slug).toBe(DAY);
      expect(getGuideSitemapDate(guide(slug)), slug).toBe(GUIDE_RATE_SWITCH_DAY); // 새해 판에서 제목의 해가 2027 로 바뀐 날
    }
    expect(pageContentRevision("/new-employee-2026")?.toISOString()).toBe(new Date(`${PAGE_DAY}T00:00:00+09:00`).toISOString());
    expect(page).toContain("최종 갱신 2026.12.27");
  });

  it("가이드 태그는 종전 그대로다 — 바꾸면 다른 가이드의 관련 글과 광고 자리가 움직인다", () => {
    expect(guide(SIZE).tags).toEqual(["대기업", "중견기업", "스타트업", "이직"]);
    expect(guide(GRADE).tags).toEqual(["경력 이직", "시니어", "리더십", "임원"]);
    expect(guide(WORK).tags).toEqual(["연봉 순위", "AI 엔지니어", "반도체 연봉", "고연봉 직군"]);
  });
});

describe("첫 문장과 글 속의 셈", () => {
  const has = (key: string, ...parts: string[]) => {
    for (const part of parts) expect(TEXTS[key], part).toContain(part);
  };
  const lead = (slug: string) => plain(/<p class="lead">([\s\S]*?)<\/p>/.exec(guide(slug).content)![1]).replace(/ (?=[,을은입으]|으로)/g, "");

  it("첫 문장이 숫자와 해, 자료 이름으로 답한다", () => {
    const { big, small } = stats.COMPANY_MONTHLY_2024;
    for (const part of ["2024년 12월", won(big.mean), won(small.mean), won(stats.JOBKOREA_COMPANY_PAY.mid.mean), "국가데이터처", "잡코리아"]) expect(lead(SIZE)).toContain(part);
    for (const part of [...stats.GRADE_PAY_2024.office.map(([mean]) => won(mean)), won(stats.EXEC_PAY_1000_PLUS_2025.median), "추정", "2024년", "고용노동부"]) expect(lead(GRADE)).toContain(part);
    for (const part of ["2025년", won(5930), won(5058), won(stats.HIGH_SCHOOL_PAY_2025.production), won(stats.HIGH_SCHOOL_PAY_2025.office), "고용노동부"]) expect(lead(WORK)).toContain(part);
    has("/new-employee-2026", `대졸 초봉은 평균 ${won(stats.COLLEGE_ENTRY_ALL_2023)}입니다(2023년, 경총). 직원 300명 이상 일터는 ${won(stats.COLLEGE_ENTRY_2023[0][1])}, 300명 미만은 ${won(stats.COLLEGE_ENTRY_UNDER_300_2023)}이고`, `중견기업은 2024년 대졸 ${won(stats.MIDSIZE_ENTRY[0][1])}, 고졸 ${won(stats.MIDSIZE_ENTRY[0][3])}입니다.`);
    // 추정이라는 말은 화면 요약에도 있다
    expect(guide(GRADE).description).toContain("2024년 추정");
  });

  it("규모: 배수와 차이", () => {
    const age = Object.fromEntries(stats.COMPANY_MONTHLY_BY_AGE_2024.map(([name, big, , small]) => [name, { big, small }]));
    const times = (name: string) => `${(age[name].big / age[name].small).toFixed(1)}배`;
    expect(Math.max(...Object.values(age).map((a) => a.small))).toBe(age["40대"].small);
    expect(Math.max(...Object.values(age).map((a) => a.big))).toBe(age["50대"].big);
    const years = Object.fromEntries(stats.JOBKOREA_PAY_BY_YEARS.map(([name, big, mid, small]) => [name, { big, mid, small }]));
    const industry = Object.fromEntries(stats.INDUSTRY_SIZE_PAY_2025.map(([name, , , ratio]) => [name, Math.round(ratio)]));
    has(
      `/guides/${SIZE}`,
      `중소기업은 40대의 ${age["40대"].small}만원이 가장 높습니다`,
      `20대에 중소기업의 ${times("20대")}, 40대에 ${times("40대")}, 50대에 ${times("50대")}입니다`,
      `중소기업은 2~3년차가 ${won(years["2~3년차"].small)}, 4~6년차가 ${won(years["4~6년차"].small)}이고 10년차부터 5,000만원을 넘습니다`,
      `1년차까지 ${won(years["0~1년차"].big - years["0~1년차"].small)}이지만 10년차 이상에서는 ${won(years["10년차 이상"].big - years["10년차 이상"].small)}입니다`,
      `직원 300명 미만 일터가 ${won(stats.WORKPLACE_UNDER_300_PAY_2025)}, 300명 이상이 ${won(stats.WORKPLACE_SIZE_PAY_2025[5][1])}입니다`,
      `평균 ${Math.round(stats.KOSI_MONTHLY_2025.small3to5y)}만원으로, 대기업에 들어간 지 1년이 안 된 사람(${Math.round(stats.KOSI_MONTHLY_2025.bigUnder1y)}만원)보다 적었습니다`,
      `300명 이상의 ${industry["제조"]}%였고, 금융·보험업은 ${industry["금융·보험"]}%였습니다`,
      `약 ${stats.SME_WORKERS_2024.soloOwnersMan}만 명`,
      `저희가 이들을 빼고 셈하면 ${Math.round(stats.SME_WORKERS_2024.ownersExcluded)}%입니다`,
      `${won(stats.JOBKOREA_COMPANY_PAY.mid.p25)}에서 ${won(stats.JOBKOREA_COMPANY_PAY.mid.p75)} 사이입니다`,
    );
    expect(years["10년차 이상"].small).toBeGreaterThan(5_000);
    expect(years["7~9년차"].small).toBeLessThan(5_000);
  });

  it("직급: 규모에 따른 차이, 임원, 은행", () => {
    const { office } = stats.GRADE_PAY_2024;
    has(
      `/guides/${GRADE}`,
      `과장·차장급은 300명 이상인 곳이 ${won(office[2][5] - office[2][4])}, 부장급은 ${won(office[3][5] - office[3][4])} 많습니다`,
      `직원 1,000명 이상인 ${stats.EXEC_PAY_1000_PLUS_2025.companies}곳을 합치면 ${won(stats.EXEC_PAY_1000_PLUS_2025.median)}으로 직원 평균의 ${stats.EXEC_PAY_1000_PLUS_2025.times}배입니다`,
      `은행 ${stats.BANK_GRADE_PAY_2025.length}곳이 공시한 2025년 책임자(흔히 과장·차장) 평균은 가운데 값이 약 ${won(stats.BANK_GRADE_MIDDLE_2025.manager)}이고 성과급이 들어 있습니다`,
      "위의 표들과는 해나 회사가 달라 서로 빼면 안 됩니다",
      `대리급 5,000만원은 가운데 값(${won(office[1][2])})보다 조금 위`,
      `과장·차장급 7,000만원은 가운데 값(${won(office[2][2])})과 거의 같습니다`,
      `부장급 1억원은 가운데 값(${won(office[3][2])})보다 높지만 상위 25%의 기준(${won(office[3][3])})에는 못 미칩니다`,
      "직급 이름은 저희가 붙였습니다",
      "실무 지원자, 실무 담당자, 실무 전문가, 팀·부서관리자",
    );
    expect(office[1][2]).toBeLessThan(5_000);
    expect(Math.abs(office[2][2] - 7_000)).toBeLessThan(100);
  });

  it("생산직·사무직: 근무 시간, 정액급여, 경력 차이, 일급", () => {
    const [high] = stats.LATE_TWENTIES_BY_WORK_2025;
    const last = stats.OCCUPATION_PAY_BY_CAREER_2025.at(-1)!;
    const day = stats.SME_DAILY_WAGE_2026.average;
    const hours = Object.fromEntries(stats.OCCUPATION_PAY_2025.map(([name, , h]) => [name, Math.round(h)]));
    const clerks = stats.MONTHLY_BANDS_2026H1[0];
    has(
      `/guides/${WORK}`,
      `고졸 생산직은 한 달에 ${Math.round(stats.LATE_TWENTIES_HIGH_HOURS_2025.production)}시간, 고졸 사무직은 ${Math.round(stats.LATE_TWENTIES_HIGH_HOURS_2025.office)}시간을 일했고`,
      `생산직 ${high[3]}만원, 사무직 ${high[4]}만원으로 오히려 사무직이 많았습니다`,
      `10년이 넘으면 사무직이 생산직보다 ${won(last[3] - last[1])} 많습니다`,
      `${Math.floor(day / 10_000)}만 ${(day % 10_000).toLocaleString("ko-KR")}원으로, 월 209시간이면 세전 약 ${Math.round(((day / 8) * 209) / 10_000)}만원입니다`,
      `생산직이 ${hours["생산직"]}시간, 사무직이 ${hours["사무직"]}시간입니다`,
      `(${(clerks[1] + clerks[2]).toFixed(1)}%)이 300만원보다 적게 받고, 300만원대가 ${clerks[3]}%입니다`,
      `생산직이 300명 넘는 회사 ${stats.PRODUCTION_PAY_COMPANIES_2025.length}곳`,
      "모든 회사의 순위는 아닙니다",
    );
    for (const [, production, office] of stats.LATE_TWENTIES_BY_WORK_2025) expect(production).toBeGreaterThan(office);
    expect(high[4]).toBeGreaterThan(high[3]);
  });

  it("초봉: 제안 금액과 평균의 차이", () => {
    const rows = tablesOf(pageVisible).find((t) => t.includes("제안 연봉"))!;
    for (const offer of [2800, 3500, 5000]) {
      const gap = offer - stats.COLLEGE_ENTRY_UNDER_300_2023;
      expect(plain(rows)).toContain(`${won(offer)} ${won(getMonthlyNetEstimateManwon(offer))} ${gap >= 0 ? "+" : "−"}${won(Math.abs(gap))}`);
    }
    expect(page).toContain("근로기준법 제17조");
  });
});

describe("표와 글", () => {
  it("NaN·undefined·빈 칸·이모지·지나면 틀리는 말이 없다", () => {
    for (const [key, text] of Object.entries(TEXTS)) {
      expect(text, key).not.toMatch(/NaN|undefined|null|\$\{|Infinity|\[object/);
      expect(text, key).not.toMatch(/올해|내년|작년|지난해|최근 발표|현재 /);
      expect(/\p{Extended_Pictographic}/u.test(text), key).toBe(false);
      expect(HTML[key], key).not.toMatch(/<td[^>]*>\s*<\/td>/);
    }
  });

  it("옛 글의 출처 없는 말이 남지 않았다", () => {
    for (const [key, text] of Object.entries(TEXTS)) expect(text, key).not.toMatch(/±10%|최소 5개 회사|잭팟|영끌|업계 최고|스트레이트뉴스/);
  });

  it("금액 옆의 세후 월급은 현행 요율로 셈한 값이다", () => {
    let checked = 0;
    for (const [key, html] of Object.entries(HTML)) {
      for (const table of tablesOf(html)) {
        for (const cell of table.matchAll(/<strong[^>]*>(?:(\d)억 ?)?([\d,]*)(?:만원)?<\/strong>\s*<br[^>]*>\s*<span[^>]*>세후 ([\d,]+)만?<\/span>/g)) {
          const amount = Number(cell[1] ?? 0) * 10_000 + Number(cell[2].replace(/,/g, "") || 0);
          const net = Number(cell[3].replace(/,/g, ""));
          expect(net, `${key} ${cell[0]}`).toBe(getMonthlyNetEstimateManwon(amount < 1_200 ? amount * 12 : amount)); // 1,200만원보다 작은 값은 월급이다
          checked += 1;
        }
      }
    }
    expect(checked).toBeGreaterThan(150);
    for (const [key, text] of Object.entries(TEXTS)) expect(text, key).toContain(`${CURRENT_RATES_YEAR}년 요율, 본인 1명, 비과세 식대 월 20만원`);
  });

  it("'세후 월급' 칸은 같은 줄의 금액에서 나온다", () => {
    let checked = 0;
    for (const html of Object.values(HTML)) {
      for (const table of tablesOf(html)) {
        const heads = [...table.matchAll(/<th\b[^>]*>([\s\S]*?)<\/th>/g)].map((m) => plain(m[1]).trim());
        const net = heads.indexOf("세후 월급");
        if (net < 1) continue;
        for (const row of [...table.slice(table.indexOf("<tbody>")).matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g)].map((r) => [...r[1].matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/g)].map((c) => plain(c[1]).trim()))) {
          const nets = row.flatMap((cell, i) => {
            const m = i === net ? null : /^(?:(\d)억 ?)?(?:([\d,]+)만)?원$/.exec(cell);
            const amount = m ? Number(m[1] ?? 0) * 10_000 + Number((m[2] ?? "0").replace(/,/g, "")) : 0;
            return amount ? [won(getMonthlyNetEstimateManwon(amount)), won(getMonthlyNetEstimateManwon(amount * 12))] : [];
          });
          expect(nets, row.join(" | ")).toContain(row[net]);
          checked += 1;
        }
      }
    }
    expect(checked).toBeGreaterThan(80);
  });

  it("질문답은 화면과 구조화 데이터가 같은 글이다", () => {
    for (const slug of SLUGS) {
      const faqs = extractGuideFaqs(guide(slug).content + guideSupplements[slug]);
      expect(faqs.length, slug).toBeGreaterThanOrEqual(5);
      expect(new Set(faqs.map((f) => f.question)).size, slug).toBe(faqs.length);
    }
    const ld = [...pageHtml.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap((m) => JSON.parse(m[1]) as unknown[]);
    const faq = (Array.isArray(ld) ? ld : [ld]).find((x) => (x as { "@type"?: string })["@type"] === "FAQPage") as { mainEntity: { name: string; acceptedAnswer: { text: string } }[] };
    expect(faq.mainEntity).toHaveLength(3);
    for (const item of faq.mainEntity) {
      expect(page).toContain(item.name);
      expect(page).toContain(item.acceptedAnswer.text);
    }
  });
});

describe("링크", () => {
  const companies = new Set(allCompanies.map((c) => c.id));
  const listed = new Set(listedCohort.map((c) => c.stockCode));
  const industries = new Set(industryRankings.map((r) => r.industryId));
  const exists = (href: string): boolean => {
    if (href === "/") return true;
    const [, a, b, c, d] = href.split("/");
    if (a === "guides") return koGuides.some((g) => g.slug === b);
    if (a === "salary-db" && b === "listed") return c === "industry" ? industries.has(d) : listed.has(c);
    if (a === "salary-db" && b !== "ranking") return companies.has(b);
    return existsSync(`src/app${href}/page.tsx`);
  };

  it("사이트 안의 주소는 모두 있는 쪽이고, 밖의 주소는 새 창으로 연다", () => {
    for (const [key, html] of Object.entries(HTML)) {
      const inside = [...new Set(linksOf(html).filter((href) => href.startsWith("/")))];
      expect(inside.filter((href) => !exists(href)), key).toEqual([]);
      for (const [anchor] of html.matchAll(/<a\b[^>]*href="https?:[^>]*>/g)) expect(anchor, key).toMatch(/target="_blank"[^>]*rel="noopener|rel="noopener[^>]*target="_blank"/);
    }
  });

  it("네 쪽은 서로, 그리고 나이별 연봉·회사별 초봉·순위·백분위 쪽으로 이어진다", () => {
    const keys = Object.keys(HTML);
    for (const [key, html] of Object.entries(HTML)) {
      const links = new Set(linksOf(html));
      const wanted = [...keys.filter((k) => k !== key), "/career-stages-2026", "/new-employee-salary-2026", "/salary-db/ranking", "/fun/salary-rank"];
      expect(wanted.filter((href) => !links.has(href)), key).toEqual([]);
    }
    for (const slug of [SIZE, WORK]) expect(linksOf(guideSupplements[slug]).filter((href) => href.startsWith("/salary-db/listed/industry/")).length, slug).toBeGreaterThanOrEqual(5);
  });

  it("커리어 허브가 네 쪽을 모두 가리킨다 — 가이드 세 편은 광고 사이 목록이 아니라 마지막 광고 아래 블록에서", () => {
    const career = hubs.find((h) => h.id === "career")!;
    expect(career.sections.flatMap((s) => s.links.map((l) => l.href))).toContain("/new-employee-2026");
    expect(career.afterAdsLinks!.map((l) => l.href)).toEqual(expect.arrayContaining(SLUGS.map((slug) => `/guides/${slug}`)));
  });

  it("사이트 검색이 사람들이 치는 말에 네 쪽을 먼저 보여 준다", () => {
    const first = (query: string) => searchEntries(query, 1)[0]?.href;
    for (const q of ["중소기업 연봉", "중견기업 연봉", "연차별 연봉", "중소기업 5년차 연봉"]) expect(first(q), q).toBe(`/guides/${SIZE}`);
    for (const q of ["대졸 초봉", "초대졸 초봉", "고졸 초봉", "중소기업 초봉", "중견기업 초봉", "중소기업 신입 연봉"]) expect(first(q), q).toBe("/new-employee-2026");
    for (const q of ["직급별 연봉", "대리 연봉", "과장 연봉", "차장 연봉", "부장 연봉", "사원 연봉", "중소기업 과장 연봉", "중견기업 대리 연봉"]) expect(first(q), q).toBe(`/guides/${GRADE}`);
    for (const q of ["생산직 연봉", "고졸 생산직 연봉", "사무직 연봉"]) expect(first(q), q).toBe(`/guides/${WORK}`);
  });
});

describe("초봉 쪽의 광고 자리", () => {
  const at = (needle: string) => {
    const i = pageVisible.indexOf(needle);
    expect(i, needle).toBeGreaterThan(-1);
    return i;
  };

  it("광고의 종류와 순서는 종전과 같고, 표 네 장이 두 광고 앞에 둘씩 있다", () => {
    expect([...pageVisible.matchAll(/data-ad="([^"]+)"/g)].map((m) => m[1])).toEqual(["GuideMidAd", "InArticleAd", "CoupangBanner", "HomeTopAd"]);
    const order = ['id="entry-size"', 'id="entry-midsize"', 'data-ad="GuideMidAd"', 'id="entry-schooling"', 'id="entry-late-twenties"', 'data-ad="InArticleAd"', "회사별 신입 초봉", "자주 묻는 질문", 'data-ad="CoupangBanner"', 'data-ad="HomeTopAd"', 'data-msy-module="entry-pay-more"', 'id="entry-offer"', 'id="entry-steps"', 'id="entry-sources"', "data-share"].map(at);
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(pageVisible).toMatch(/data-ad="InArticleAd"><\/ins><section class="mt-8 /); // 광고 바깥 여백과 합쳐지는 32px
  });

  it("두 광고 바로 위는 표 설명이다 — 단추나 카드를 새로 두지 않았다", () => {
    for (const ad of ["GuideMidAd", "InArticleAd"]) expect(pageVisible.slice(0, at(`data-ad="${ad}"`)), ad).toMatch(/<p class="mt-2 text-xs[^"]*">[^<]*<\/p><\/section><\/div><ins $/);
  });

  it("긴 표와 협상 안내는 파일이 따로이고 서버에서만 그린다", () => {
    for (const file of ["EntryMore.tsx", "EntryTable.tsx", "page.tsx"]) expect(readFileSync(`src/app/new-employee-2026/${file}`, "utf8"), file).not.toContain("use client");
  });
});
