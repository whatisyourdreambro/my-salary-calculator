// 연봉 순위 쪽을 사람들이 치는 말에 맞춤 (2026-12-26) — 업종 순위 28쪽(/salary-db/listed/industry/[industryId])과 대기업 순위(/salary-db/ranking)
// - 제목·h1 은 '증권사 연봉 순위 2026' 꼴이고 서로 다르다. 첫 문장이 답이다(1위와 금액, 중간값, 신입 어림의 범위).
// - 업종 표의 신입은 모두 상장사 쪽과 같은 식(careerEstimate)이고, 확인된 초봉은 마지막 광고 아래에 출처와 함께 따로 있다.
// - 대기업 순위는 직원 1,000명 이상 공시기업의 평균연봉이다. 확인된 초봉에는 '약'이 없고 나머지에는 있다.
// - 광고의 종류·순서·자리는 종전과 같다. 광고 위 높이는 브라우저로 잰다(시험은 표가 화면보다 넓어질 폭 지정이 없는지만 본다).
import { readFileSync } from "node:fs";
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("not found");
  },
}));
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
  return { CalcResultAd: ad("CalcResultAd"), GuideMidAd: ad("GuideMidAd"), HomeTopAd: ad("HomeTopAd"), InArticleAd: ad("InArticleAd") };
});
vi.mock("@/components/CitationCopyButton", () => ({ default: ({ quote }: { quote: string }) => createElement("blockquote", null, quote) }));

import IndustryBelow from "@/app/salary-db/@below/listed/industry/[industryId]/page";
import RankingBelow from "@/app/salary-db/@below/ranking/page";
import IndustryPage, { generateMetadata, generateStaticParams } from "@/app/salary-db/listed/industry/[industryId]/page";
import RankingPage, { metadata as rankingMetadata } from "@/app/salary-db/ranking/page";
import { CURRENT_RATES_YEAR } from "@/config/currentRates";
import { josaParticle } from "@/lib/josa";
import { formatManwonKorean } from "@/lib/manwonFormat";
import {
  BIG_MIN_EMPLOYEES,
  BIG_OPEN_ROWS,
  BIG_RANK_ROWS,
  bigCompanyCount,
  bigCompanyRows,
  divergedBigCompanies,
  unlistedBigCompanies,
} from "@/lib/salary-data/bigCompanyRanking";
import { careerEstimate, ENTRY_FIT } from "@/lib/salary-data/careerEstimate";
import {
  DART_INDUSTRY_PAGE_MODIFIED,
  DART_RANKING_PAGE_MODIFIED,
  DART_RANKING_YEAR,
  industryRankings,
  INDUSTRY_TEXT_REVISED_DATE,
  rankedRows,
} from "@/lib/salary-data/dartRanking";
import { companyPageEntry, confirmedByIndustry, confirmedEntries, entryEstimate, rowName } from "@/lib/salary-data/entryPay";
import { elsewhereOf, industryFaq, industryLead, industryTitle, industryView, pageEntryGaps } from "@/lib/salary-data/industryRankingText";
import { INDUSTRY_WORDS } from "@/lib/salary-data/industryWords";
import { seniorRankingRows } from "@/lib/salary-data/seniorRanking";
import { searchIndex } from "@/lib/searchIndex";

const won = formatManwonKorean;
const plain = (html: string) =>
  html.replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/\s+/g, " ");
const jsonLd = (html: string) =>
  [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]) as Record<string, unknown>);
const visible = (html: string) => html.replace(/<script\b[\s\S]*?<\/script>/g, "");
const adsOf = (html: string) => [...html.matchAll(/data-ad="([^"]+)"/g)].map((m) => m[1]);
/** 표의 몸통 줄마다 칸의 글 */
const rowsOf = (table: string) =>
  [...table.slice(table.indexOf("<tbody>")).matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g)].map((row) =>
    [...row[1].matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/g)].map((cell) => plain(cell[1]).trim()),
  );
const tablesOf = (html: string) => [...html.matchAll(/<table\b[\s\S]*?<\/table>/g)].map((m) => m[0]);

const industryHtml = async (industryId: string) => renderToStaticMarkup(await IndustryPage({ params: Promise.resolve({ industryId }) }));
const industryBelowHtml = async (industryId: string) =>
  renderToStaticMarkup(createElement("div", null, await IndustryBelow({ params: Promise.resolve({ industryId }) })));
const views = industryRankings.map(industryView);

describe("업종 순위 28쪽 — 말과 제목", () => {
  it("모든 업종에 말이 있고, 남는 말도 없다", () => {
    expect(industryRankings).toHaveLength(28);
    expect(Object.keys(INDUSTRY_WORDS).sort()).toEqual(industryRankings.map((r) => r.industryId).sort());
    expect(generateStaticParams().map((p) => p.industryId)).toEqual(industryRankings.map((r) => r.industryId));
  });

  it("제목은 치는 말로 시작하고 서로 다르다", async () => {
    const titles = views.map(industryTitle);
    expect(new Set(titles).size).toBe(28);
    for (const view of views) {
      const { word } = view.info;
      expect(industryTitle(view), word).toBe(`${word} 연봉 순위 ${CURRENT_RATES_YEAR} — ${view.ranking.companyCount}곳 평균연봉과 신입 어림`);
      expect(industryTitle(view).length, word).toBeLessThanOrEqual(42);
      const meta = await generateMetadata({ params: Promise.resolve({ industryId: view.ranking.industryId }) });
      expect((meta.title as { absolute: string }).absolute).toBe(`${industryTitle(view)} | 머니샐러리`);
      const description = String(meta.description);
      expect(description, word).toContain(`${DART_RANKING_YEAR}년 사업보고서로 본 ${word} 연봉 순위`);
      expect(description.length, description).toBeLessThanOrEqual(155);
      expect(String(meta.keywords)).toContain(`${word} 초봉`);
    }
    expect(INDUSTRY_WORDS.securities.word).toBe("증권사");
    expect(INDUSTRY_WORDS["pharma-bio"].word).toBe("제약회사");
  });

  it("말이 목록과 맞는다 — 화장품·여행사가 없는 업종은 그 말을 쓰지 않고, 섞인 회사는 첫 문단에 밝힌다", () => {
    const ksic = (id: string) => views.find((v) => v.ranking.industryId === id)!.ranking.allRows.map((row) => row.ksicCode ?? "");
    expect(ksic("fashion-beauty").some((code) => code.startsWith("204"))).toBe(false);
    expect(INDUSTRY_WORDS["fashion-beauty"].word).not.toContain("화장품");
    expect(ksic("travel-leisure").some((code) => code.startsWith("75"))).toBe(false);
    expect(INDUSTRY_WORDS["travel-leisure"].word).not.toContain("여행");
    expect(INDUSTRY_WORDS.consulting.word).not.toContain("컨설팅");
    expect(ksic("automotive").filter((code) => code.startsWith("301")).length).toBeGreaterThan(1);
    expect(INDUSTRY_WORDS.automotive.scope).toContain("완성차");
    expect(ksic("finance").filter((code) => code.startsWith("6499")).length).toBeGreaterThan(30);
    expect(INDUSTRY_WORDS.finance.word + INDUSTRY_WORDS.finance.scope).toContain("지주회사");
    expect(ksic("consumer-goods").filter((code) => !code.startsWith("32"))).toEqual(["12000"]); // 담배 회사 하나, 나머지는 가구
    for (const { info, second } of views) {
      if (info.focus && second) expect(second.row.ksicCode, info.word).toMatch(new RegExp(`^${info.focus.ksic}`));
    }
  });

  it("첫 문장이 답이다 — 1위와 금액, 중간값, 신입 어림의 범위. 직원이 적은 회사가 1위면 큰 회사의 1위도 적는다", () => {
    for (const view of views) {
      const { ranking, top, second, entries, info } = view;
      const lead = industryLead(view);
      const [first] = lead.split(/(?<=다\.) /);
      expect(first, info.word).toBe(
        `${DART_RANKING_YEAR}년 ${info.word} 평균연봉 1위는 ${rowName(top)}(${won(top.avgSalaryManwon)})이고 ${ranking.companyCount}곳의 중간값은 ${won(ranking.medianManwon)}, 신입 어림은 약 ${entries.at(-1)!.manwon.toLocaleString("ko-KR")}~${won(entries[0].manwon)}입니다.`,
      );
      if (top.employeeCount < 500) expect(second, info.word).not.toBeNull();
      if (second) {
        const name = rowName(second.row);
        expect(lead, info.word).toContain(`${name}(${won(second.row.avgSalaryManwon)})${josaParticle(name, "이/가")} 1위입니다.`);
      }
      expect(lead, info.word).not.toMatch(/NaN|undefined|null|Infinity|은\(는\)|이\(가\)/);
      // 종전 문단보다 길어지면 광고가 내려간다 — 줄 수는 브라우저로 재고, 여기서는 글자 수의 천장만 둔다
      expect(lead.length, lead).toBeLessThanOrEqual(155);
    }
  });
});

describe("업종 순위 28쪽 — 표와 광고", () => {
  it("모두 그려지고, 표의 신입은 careerEstimate 와 같고, 광고는 지표 칸 아래와 스무 번째 줄 아래에 하나씩이다", async () => {
    for (const { ranking, info } of views) {
      const html = visible(await industryHtml(ranking.industryId));
      expect(html, info.word).toMatch(new RegExp(`<h1[^>]*>${info.word.replace(/[·]/g, "·")} 연봉 순위 ${CURRENT_RATES_YEAR}</h1>`));
      expect(adsOf(html), info.word).toEqual(["CalcResultAd", "GuideMidAd"]);
      const [firstAd, secondAd] = [html.indexOf('data-ad="CalcResultAd"'), html.indexOf('data-ad="GuideMidAd"')];
      const tables = [...html.matchAll(/<table\b[\s\S]*?<\/table>/g)];
      expect(tables, info.word).toHaveLength(ranking.topRows.length > 20 ? 2 : 1);
      expect(tables[0].index).toBeGreaterThan(firstAd);
      expect(tables[0].index).toBeLessThan(secondAd);
      expect(html.slice(tables[0].index, secondAd)).toContain(`신입은 공시 평균으로 어림한 값입니다(평균 오차 ${ENTRY_FIT.meanErrorPct}%).`);
      if (tables[1]) expect(tables[1].index).toBeGreaterThan(secondAd);
      expect(html.lastIndexOf('aria-label="업종 핵심 지표"')).toBeLessThan(firstAd);

      const rows = tables.flatMap((table) => rowsOf(table[0]));
      expect(rows, info.word).toHaveLength(ranking.topRows.length);
      expect(rowsOf(tables[0][0])).toHaveLength(Math.min(20, ranking.topRows.length));
      rows.forEach((cells, i) => {
        const row = ranking.topRows[i];
        const estimate = careerEstimate(row)?.entry ?? null;
        expect(cells.slice(0, 5), `${info.word} ${row.nameKo}`).toEqual([
          String(i + 1),
          rowName(row),
          won(row.avgSalaryManwon),
          estimate === null ? "—" : won(estimate),
          `${row.employeeCount.toLocaleString("ko-KR")}명`,
        ]);
      });
    }
  }, 40_000);

  it("휴대폰에서 옆으로 밀지 않는다 — 폭을 못박지 않고, 직원 수와 근속은 640px 부터", async () => {
    const html = visible(await industryHtml("securities"));
    const [table] = tablesOf(html);
    expect(html).not.toMatch(/overflow-x-auto|min-w-\[/);
    const heads = [...table.matchAll(/<th\b[^>]*class="([^"]*)"[^>]*>([^<]*)<\/th>/g)].map((m) => [m[2], /(^| )hidden( |$)/.test(m[1]) && m[1].includes("sm:table-cell")]);
    expect(heads).toEqual([["순위", false], ["회사", false], ["평균연봉", false], ["신입(어림)", false], ["직원 수", true], ["평균 근속", true]]);
    // 공시에 전체 근속이 없어도 남녀 근속이 있으면 채운다(상장사 쪽과 같은 값)
    expect(rowsOf(table).find((cells) => cells[1] === "키움증권")![5]).toMatch(/^\d+(\.\d)?년$/);
  });

  it("다른 업종 링크도 같은 말이고, 대기업 순위로 이어진다", async () => {
    const html = visible(await industryHtml("bank"));
    for (const { info, ranking } of views) {
      if (ranking.industryId !== "bank") expect(plain(html), info.word).toContain(`${info.word} (${ranking.companyCount})`);
    }
    expect(html).toContain('href="/salary-db/ranking"');
  });
});

describe("업종 순위 28쪽 — 마지막 광고 아래", () => {
  it("초봉이 높은 열 곳과 낮은 다섯 곳, 셈법, 접힌 질문 셋. 질문답은 본 쪽의 구조화 데이터와 같다", async () => {
    for (const view of views) {
      const { ranking, info, entries } = view;
      const html = await industryBelowHtml(ranking.industryId);
      expect(html, info.word).toContain('data-msy-module="industry-entry-more"');
      expect(adsOf(html), info.word).toEqual([]);
      const split = entries.length > 15;
      const names = rowsOf(tablesOf(html)[0]).filter((cells) => cells.length > 1).map((cells) => [cells[0], cells[1]]);
      const expected = split ? [...entries.slice(0, 10), ...entries.slice(-5)] : entries;
      expect(names, info.word).toEqual(expected.map(({ row, manwon }) => [rowName(row), `약 ${won(manwon)}`]));
      expect(plain(html), info.word).toContain(`${ENTRY_FIT.companies}곳 가운데 ${ENTRY_FIT.within15}곳이 15% 안에 들었습니다.`);

      const faq = industryFaq(view);
      expect(faq, info.word).toHaveLength(3);
      expect([...html.matchAll(/<details\b([^>]*)>/g)].every((m) => !/\bopen\b/.test(m[1]))).toBe(true);
      for (const { question, answer } of faq) {
        expect(plain(html), info.word).toContain(question);
        expect(plain(html), info.word).toContain(answer);
        expect(answer, info.word).not.toMatch(/NaN|undefined|null|Infinity|은\(는\)|이\(가\)/);
      }
      const page = jsonLd(await industryHtml(ranking.industryId)).find((ld) => ld["@type"] === "FAQPage") as unknown as {
        mainEntity: { name: string; acceptedAnswer: { text: string } }[];
      };
      expect(page.mainEntity.map((q) => ({ question: q.name, answer: q.acceptedAnswer.text })), info.word).toEqual(faq);
    }
  }, 40_000);

  it("없는 업종이면 아무것도 그리지 않는다", async () => {
    expect(await industryBelowHtml("no-such-industry")).toBe("<div></div>");
  });

  it("초봉이 확인된 회사는 금액·출처·해가 함께 나온다", async () => {
    const html = await industryBelowHtml("pharma-bio");
    const list = confirmedByIndustry.get("pharma-bio")!;
    expect(list.length).toBeGreaterThanOrEqual(5);
    for (const entry of list) {
      expect(html, entry.name).toContain(`href="${entry.url.replace(/&/g, "&amp;")}"`);
      expect(plain(html)).toContain(`${won(entry.manwon)} ${entry.publisher} (${entry.year}년)`);
    }
    // 공공기관은 알리오 공시 초임 — 어림이 아니라 공시 값
    expect(confirmedByIndustry.get("energy")!.find((entry) => entry.companyId === "kepco")).toMatchObject({ official: true, year: DART_RANKING_YEAR });
    for (const entry of confirmedEntries.values()) {
      expect(entry.url, entry.name).toMatch(/^https:\/\//);
      expect(entry.year, entry.name).toMatch(/^202\d$/);
    }
  });

  it("우리 회사가 없는 까닭 — 적은 이름은 모두 공시 자료에 있고, 그 업종 순위에는 없다", () => {
    for (const { info, ranking } of views) {
      const own = new Set(ranking.allRows.map((row) => row.nameKo));
      expect(info.elsewhere.length, info.word).toBeGreaterThan(1);
      for (const name of info.elsewhere) {
        const place = elsewhereOf(name);
        expect(place, `${info.word} ${name}`).not.toBeNull();
        expect(own.has(name), `${info.word} ${name}`).toBe(false);
        expect(place!.manwon, name).toBeGreaterThan(3_000);
        if (place!.kind === "ranked") expect(place!.industryId, name).not.toBe(ranking.industryId);
      }
    }
    expect(elsewhereOf("삼성전자")).toMatchObject({ kind: "ranked", industryId: "electronics" });
    expect(elsewhereOf("크래프톤")).toMatchObject({ kind: "diverged" });
    expect(elsewhereOf("한국투자증권")).toMatchObject({ kind: "unlisted" });
    expect(elsewhereOf("하나투어")).toMatchObject({ kind: "none" });
  });

  it("회사 쪽의 신입 금액이 어림과 크게 다르면 그 금액을 알린다", async () => {
    const view = views.find((v) => v.ranking.industryId === "automotive")!;
    const gaps = pageEntryGaps(view);
    expect(gaps.map((gap) => gap.name)).toEqual(expect.arrayContaining(["기아", "현대자동차"]));
    const text = plain(await industryBelowHtml("automotive"));
    for (const gap of gaps) expect(text).toContain(`${gap.name}${josaParticle(gap.name, "은/는")} 약 ${won(gap.manwon)}`);
  });
});

describe("대기업 연봉 순위 (/salary-db/ranking)", () => {
  const html = visible(renderToStaticMarkup(createElement(RankingPage)));
  const below = renderToStaticMarkup(createElement(RankingBelow));
  const cellsOf = (row: (typeof bigCompanyRows)[number]) => [
    String(row.rank),
    `${row.name} ${row.industry}`,
    won(row.avgSalaryManwon),
    row.entry ? `${row.entry.confirmed ? "" : "약 "}${won(row.entry.manwon)}` : "—",
    row.tenureYears != null ? `${row.tenureYears}년` : "—",
    `${row.netManwon.toLocaleString("ko-KR")}만원`,
  ];

  it("모수는 직원 1,000명 이상 공시기업이고, 지주회사 본사와 외국 회사의 지주회사는 없다", () => {
    const pool = rankedRows.filter((row) => row.employeeCount >= BIG_MIN_EMPLOYEES && !row.stockCode.startsWith("9"));
    expect(bigCompanyCount).toBe(pool.length);
    expect(bigCompanyCount).toBeGreaterThan(200);
    expect(bigCompanyRows).toHaveLength(BIG_RANK_ROWS);
    bigCompanyRows.forEach((row, i) => {
      expect(row.rank).toBe(i + 1);
      expect(row.name).toBe(rowName(pool[i]));
      expect(row.avgSalaryManwon).toBe(pool[i].avgSalaryManwon);
      if (i > 0) expect(bigCompanyRows[i - 1].avgSalaryManwon).toBeGreaterThanOrEqual(row.avgSalaryManwon);
      expect(row.href, row.name).toMatch(/^\/salary-db\//);
      expect(row.industry, row.name).toMatch(/^[가-힣A-Z0-9·]{2,8}$/);
    });
    // 직원 1,000명 이상인데 업종 코드가 지주회사인 곳은 본사만 있는 회사가 아니다 — 새로 들어오면 여기서 확인한다
    expect(pool.filter((row) => row.ksicCode?.startsWith("6499")).map((row) => row.nameKo).sort()).toEqual(["HD한국조선해양", "SK", "한국앤컴퍼니"]);
  });

  it("제목·h1·첫 문장·검색 설명이 표의 1~3위와 같다", () => {
    const title = (rankingMetadata.title as { absolute: string }).absolute;
    expect(title).toBe(`대기업 연봉 순위 ${CURRENT_RATES_YEAR} — 평균연봉 공시 TOP 100과 신입 초봉 | 머니샐러리`);
    expect(plain(html)).toContain(`대기업 연봉 순위 ${CURRENT_RATES_YEAR}`);
    const [a, b, c] = bigCompanyRows;
    expect(plain(html)).toContain(
      `${DART_RANKING_YEAR}년 평균연봉 1위는 ${a.name}(${won(a.avgSalaryManwon)}), 2위 ${b.name}(${won(b.avgSalaryManwon)}), 3위 ${c.name}(${won(c.avgSalaryManwon)})입니다.`,
    );
    for (const row of [a, b, c]) expect(String(rankingMetadata.description)).toContain(`${row.name} ${won(row.avgSalaryManwon)}`);
    expect(String(rankingMetadata.description).length).toBeLessThanOrEqual(155);
  });

  it("본 쪽에 1~30위, 마지막 광고 아래에 31~100위", () => {
    const tables = tablesOf(html);
    expect(tables).toHaveLength(1);
    expect(rowsOf(tables[0])).toEqual(bigCompanyRows.slice(0, BIG_OPEN_ROWS).map(cellsOf));
    expect(rowsOf(tablesOf(below)[0])).toEqual(bigCompanyRows.slice(BIG_OPEN_ROWS).map(cellsOf));
    expect(html).not.toMatch(/overflow-x-auto|min-w-\[\d/);
    expect(tables[0].match(/hidden/g)!.length).toBe(2 * (BIG_OPEN_ROWS + 1)); // 평균 근속·세후 월급은 640px 부터
  });

  it("신입 — 확인된 초봉은 그대로, 회사 쪽이 있으면 그 쪽의 추정, 없으면 어림식. 확인되지 않은 값에는 '약'이 붙는다", () => {
    const byName = new Map(rankedRows.map((row) => [rowName(row), row]));
    let confirmed = 0;
    for (const row of bigCompanyRows) {
      const source = row.companyId ? confirmedEntries.get(row.companyId) : undefined;
      if (source) {
        confirmed += 1;
        expect(row.entry, row.name).toEqual({ manwon: source.manwon, confirmed: true });
      } else {
        const manwon = row.companyId ? companyPageEntry(row.companyId) : entryEstimate(byName.get(row.name)!);
        expect(row.entry, row.name).toEqual({ manwon, confirmed: false });
      }
    }
    expect(confirmed).toBeGreaterThanOrEqual(8);
    expect(plain(html)).toContain("'약'이 붙은 값은 어림입니다");
    expect(plain(html)).not.toContain("공식 순위");
  });

  it("광고의 종류와 순서는 그대로이고, 붙어 있는 광고가 없다", () => {
    expect(adsOf(html)).toEqual(["HomeTopAd", "InArticleAd", "CalcResultAd", "GuideMidAd"]);
    const at = (name: string) => html.indexOf(`data-ad="${name}"`);
    expect(html.indexOf("<table")).toBeGreaterThan(at("HomeTopAd"));
    expect(html.indexOf("<table")).toBeLessThan(at("InArticleAd"));
    const between = html.split(/<ins data-ad="[^"]+"><\/ins>/).slice(1, -1);
    for (const part of between) expect(plain(part).trim().length).toBeGreaterThan(100);
    expect(adsOf(below)).toEqual([]);
  });

  it("구조화 데이터의 목록은 100위까지이고, 화면의 순서와 같다", () => {
    const list = jsonLd(renderToStaticMarkup(createElement(RankingPage))).find((ld) => ld["@type"] === "ItemList") as unknown as {
      numberOfItems: number;
      itemListElement: { position: number; name: string; url: string }[];
    };
    expect(list.numberOfItems).toBe(BIG_RANK_ROWS);
    expect(list.itemListElement.map((item) => [item.position, item.name, item.url.replace("https://www.moneysalary.com", "")])).toEqual(
      bigCompanyRows.map((row) => [row.rank, row.name, row.href]),
    );
  });

  it("종전 시니어 추정 순위는 마지막 광고 아래에 접혀 있고 추정이라고 밝힌다", () => {
    expect(plain(html)).not.toContain("시니어");
    const folded = /<details\b([^>]*)>([\s\S]*?)<\/details>/.exec(below)!;
    expect(folded[1]).not.toMatch(/\bopen\b/);
    expect(plain(folded[2])).toContain("시니어(과장·차장급) 추정 순위 30곳");
    expect(plain(folded[2])).toContain("공시가 아니라 이 사이트의 직급별 추정입니다");
    expect(seniorRankingRows).toHaveLength(30);
    expect(rowsOf(tablesOf(folded[2])[0]).map((cells) => cells[1])).toEqual(seniorRankingRows.map((row) => `${row.name} ${row.label}`));
  });

  it("빠진 큰 회사를 까닭과 함께 적고, 업종 순위 28쪽으로 잇는다", () => {
    const text = plain(below);
    expect(divergedBigCompanies.map((company) => company.name)).toEqual(expect.arrayContaining(["크래프톤", "아모레퍼시픽"]));
    for (const company of [...divergedBigCompanies, ...unlistedBigCompanies.slice(0, 5)]) expect(text).toContain(`${company.name}(${won(company.manwon)})`);
    for (const { info, ranking } of views) expect(below, info.word).toContain(`href="/salary-db/listed/industry/${ranking.industryId}"`);
  });

  it("이 쪽을 가리키는 다른 쪽의 링크에 '시니어'가 남아 있지 않다", () => {
    const entry = searchIndex.find((item) => item.href === "/salary-db/ranking")!;
    expect(`${entry.title} ${entry.description}`).toBe("대기업 연봉 순위 TOP 100 공시 평균연봉과 신입 초봉");
    for (const file of [
      "src/app/insights/page.tsx",
      "src/app/insights/entry-salary-by-industry-2026/page.tsx",
      "src/app/insights/listed-avg-salary-top100-2026/page.tsx",
      "src/app/salary-db/SalaryDbClient.tsx",
      "src/components/CompanyIndustryRank.tsx",
    ]) {
      const source = readFileSync(file, "utf8");
      const at = source.indexOf('href="/salary-db/ranking"') >= 0 ? source.indexOf('href="/salary-db/ranking"') : source.indexOf('"/salary-db/ranking"');
      expect(at, file).toBeGreaterThan(0);
      expect(source.slice(at, at + 700), file).not.toMatch(/시니어|총보상 기준/);
    }
  });
});

describe("수정일", () => {
  it("업종 순위 쪽은 글과 표를 바꾼 날, 지표 순위(top-*) 쪽은 종전 날짜", () => {
    expect(DART_INDUSTRY_PAGE_MODIFIED >= INDUSTRY_TEXT_REVISED_DATE).toBe(true);
    expect(DART_INDUSTRY_PAGE_MODIFIED >= DART_RANKING_PAGE_MODIFIED).toBe(true);
    expect([DART_RANKING_PAGE_MODIFIED, INDUSTRY_TEXT_REVISED_DATE]).toContain(DART_INDUSTRY_PAGE_MODIFIED);
    const sitemap = readFileSync("src/app/sitemap.ts", "utf8").replace(/\r\n/g, "\n");
    expect(sitemap).toMatch(/listed\/industry\/\$\{r\.industryId\}`,\n\s*lastModified: dartIndustryPageDate,/);
    expect(sitemap).toMatch(/listed\/\$\{metricPath\}`,\n\s*lastModified: dartRankingPageDate,/);
  });
});
