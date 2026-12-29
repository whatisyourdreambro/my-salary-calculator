// 연봉 순위 쪽을 사람들이 치는 말에 맞춤 (2026-12-26) — 업종 순위 28쪽(/salary-db/listed/industry/[industryId])과 대기업 순위(/salary-db/ranking)
// - 제목·h1 은 '증권사 연봉 순위 2026' 꼴이고 서로 다르다. 첫 문장이 답이다(1위와 금액, 중간값, 신입 어림의 범위).
// - 업종 표의 신입은 모두 상장사 쪽과 같은 식(careerEstimate)이고, 확인된 초봉은 마지막 광고 아래에 출처와 함께 따로 있다.
// - 대기업 순위는 직원 1,000명 이상 공시기업의 평균연봉이다. 확인된 초봉에는 '약'이 없고 나머지에는 있다.
// - 첫 문장은 목록에 실제로 든 회사와 맞아야 한다: 부품사 1위로 완성차를, 철강회사 1위로 지주회사만을 말하지 않는다(2026-12-26 두 번째 확인).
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
import { CONFIRMED_ENTRY_NOTE } from "@/components/ConfirmedEntryTable";
import SoftBreak from "@/components/SoftBreak";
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
import { careerEstimate, ENTRY_FIT, isHoldingCompany, MIN_HOLDING_EMPLOYEES } from "@/lib/salary-data/careerEstimate";
import {
  DART_INDUSTRY_PAGE_MODIFIED,
  DART_RANKING_PAGE_MODIFIED,
  DART_RANKING_YEAR,
  industryRankings,
  INDUSTRY_TEXT_REVISED_DATE,
  rankedRows,
  type RankingRow,
} from "@/lib/salary-data/dartRanking";
import { companyPageEntry, confirmedByIndustry, confirmedEntries, entryEstimate, rowName } from "@/lib/salary-data/entryPay";
import {
  elsewhereOf,
  firstPlace,
  industryDescription,
  industryFaq,
  industryLead,
  industryTitle,
  industryView,
  listName,
  pageEntryGaps,
} from "@/lib/salary-data/industryRankingText";
import { INDUSTRY_WORDS } from "@/lib/salary-data/industryWords";
import { seniorRankingRows } from "@/lib/salary-data/seniorRanking";
import { rowShown } from "@/lib/rankFilter";
import { searchIndex } from "@/lib/searchIndex";

const won = formatManwonKorean;
/** 태그를 뺀 글. <wbr> 는 줄을 나눌 자리일 뿐이라 빈칸 없이 잇는다 */
const plain = (html: string) =>
  html.replace(/<wbr\/?>/g, "").replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/\s+/g, " ");
const jsonLd = (html: string) =>
  [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]) as Record<string, unknown>);
const visible = (html: string) => html.replace(/<script\b[\s\S]*?<\/script>/g, "");
const adsOf = (html: string) => [...html.matchAll(/data-ad="([^"]+)"/g)].map((m) => m[1]);
/** 표의 몸통 줄마다 칸의 글 */
const rowsOf = (table: string) =>
  [...table.slice(table.search(/<tbody\b/)).matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g)].map((row) =>
    [...row[1].matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/g)].map((cell) => plain(cell[1]).trim()),
  );
const tablesOf = (html: string) => [...html.matchAll(/<table\b[\s\S]*?<\/table>/g)].map((m) => m[0]);

const industryHtml = async (industryId: string) => renderToStaticMarkup(await IndustryPage({ params: Promise.resolve({ industryId }) }));
const industryBelowHtml = async (industryId: string) =>
  renderToStaticMarkup(createElement("div", null, await IndustryBelow({ params: Promise.resolve({ industryId }) })));
const views = industryRankings.map(industryView);
const viewOf = (industryId: string) => views.find((view) => view.ranking.industryId === industryId)!;
const priced = (row: RankingRow) => `${rowName(row)}(${won(row.avgSalaryManwon)})`;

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
    expect(industryLead(viewOf("automotive"))).toContain("완성차까지 넣으면");
    expect(ksic("pharma-bio").filter((code) => code.startsWith("271")).length).toBeGreaterThan(30);
    expect(industryLead(viewOf("pharma-bio"))).toContain("의료기기");
    // 유통회사 1위 E1 은 LPG 회사다 — 까닭을 적지 않으면 틀린 말로 읽힌다
    expect(ksic("retail-commerce")[0]).toBe("46713");
    expect(industryLead(viewOf("retail-commerce"))).toContain("LPG");
    expect(ksic("finance").filter((code) => code.startsWith("6499")).length).toBeGreaterThan(30);
    expect(INDUSTRY_WORDS.finance.word + INDUSTRY_WORDS.finance.scope).toContain("지주회사");
    expect(ksic("consumer-goods").filter((code) => !code.startsWith("32"))).toEqual(["12000"]); // 담배 회사 하나, 나머지는 가구
    for (const { info, second } of views) {
      if (info.focus && second) expect(second.row.ksicCode, info.word).toMatch(new RegExp(`^${info.focus.ksic}`));
    }
  });

  it("첫 문장의 1위가 틀린 말이 되지 않는다 — 부품사에 완성차, 철강회사에 지주회사, 제조업에 전자를 뺀 것을 함께 적는다", () => {
    for (const view of views) {
      const { ranking, top, info } = view;
      const texts = [industryLead(view), `${listName(view)}의 1위는 ${firstPlace(view)}다`];
      // 본사만 있는 지주회사가 1위면 지주회사라고 적는다(업종 이름에 지주회사가 있는 곳은 이미 적혀 있다)
      if (isHoldingCompany(top)) for (const text of texts) expect(text, info.word).toContain("지주회사");
      expect(industryDescription(view).length, industryDescription(view)).toBeLessThanOrEqual(155);
      expect(listName(view), info.word).toContain(`${ranking.companyCount}곳`);
    }
    const [mobis, kia] = ["현대모비스", "기아"].map((name) => viewOf("automotive").ranking.allRows.find((row) => row.nameKo === name)!);
    expect(industryLead(viewOf("automotive"))).toContain(`자동차 부품사 평균연봉 1위는 ${priced(mobis)}, 완성차까지 넣으면 ${priced(kia)}입니다.`);
    expect(industryDescription(viewOf("automotive"))).toContain("1위 현대모비스 1억 3,312만원(완성차까지 넣으면 기아 1억 3,372만원)");
    expect(firstPlace(viewOf("steel"))).toBe("포스코홀딩스(1억 5,162만원), 지주회사를 빼면 고려아연(1억 2,140만원)");
    expect(firstPlace(viewOf("fashion-beauty"))).toMatch(/^지주회사 한세예스24홀딩스\(/);
    // SK하이닉스도 제조업이고 이 목록의 1위보다 높다
    const [first] = viewOf("manufacturing").ranking.allRows;
    expect(rankedRows.find((row) => row.nameKo === "SK하이닉스")!.avgSalaryManwon).toBeGreaterThan(first.avgSalaryManwon);
    expect(industryLead(viewOf("manufacturing"))).toContain("전자·자동차 등을 뺀 제조업 평균연봉 1위는");
    expect(listName(viewOf("manufacturing"))).toBe("전자·자동차 등을 뺀 제조업 412곳");
    // 크래프톤은 어느 값으로 보아도 게임회사 1위인데 두 값이 달라 빠졌다
    expect(elsewhereOf("크래프톤")!.manwon).toBeGreaterThan(viewOf("game").top.avgSalaryManwon);
    expect(industryLead(viewOf("game"))).toContain("크래프톤은 공시 값이 서로 달라 뺐고");
    expect(industryDescription(viewOf("game"))).toContain("(크래프톤 제외)");
    expect(listName(viewOf("game"))).toBe("게임회사 23곳(크래프톤 제외)");
    expect(industryFaq(viewOf("steel"))[2].answer).toContain("포스코는 상장사가 아니라서, 지주회사인 포스코홀딩스만 순위에 있습니다.");
  });

  it("첫 문장이 답이다 — 1위와 금액, 중간값, 신입 어림의 범위. 직원이 적은 회사가 1위면 큰 회사의 1위도 적는다", () => {
    for (const view of views) {
      const { ranking, top, first: answer, also, second, entries, info } = view;
      const lead = industryLead(view);
      const rest = `${ranking.companyCount}곳의 중간값은 ${won(ranking.medianManwon)}, 신입 어림은 약 ${entries.at(-1)!.manwon.toLocaleString("ko-KR")}~${won(entries[0].manwon)}입니다.`;
      const holding = isHoldingCompany(top) && !also && !info.word.includes("지주회사") ? "지주회사 " : "";
      expect(lead, info.word).toMatch(new RegExp(`^${DART_RANKING_YEAR}년 `));
      expect(lead, info.word).toContain(
        also
          ? `${info.word} 평균연봉 1위는 ${priced(answer)}, ${also.phrase} ${priced(also.row)}입니다. ${rest}`
          : `${info.subject ?? info.word} 평균연봉 1위는 ${holding}${priced(top)}이고 ${rest}`,
      );
      expect([answer, also?.row], info.word).toContain(top);
      if (top.employeeCount < 500) expect(second ?? also, info.word).not.toBeNull();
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
      // 신입 칸 설명은 광고 바로 아래 — 광고 바로 위에는 새 글을 넣지 않는다(2026-08-16 규칙)
      expect(html.slice(tables[0].index, secondAd)).not.toContain("어림한 값입니다");
      const note = html.slice(secondAd, tables[1]?.index ?? undefined);
      expect(note).toContain(`신입은 공시 평균으로 어림한 값입니다(평균 오차 ${ENTRY_FIT.meanErrorPct}%).`);
      // 앞 표에 빈칸이 여럿이면 까닭을 함께 적는다
      const blanks = ranking.topRows.slice(0, 20).filter((row) => careerEstimate(row) === null).length;
      expect(plain(note).includes("'—'는 작은 회사와 지주회사, 외국 회사입니다."), info.word).toBe(blanks > 1);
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

  it("작은 지주회사 본사는 신입을 어림하지 않는다 — 업종 코드가 지주회사가 아니어도(세아홀딩스는 철강, NICE 는 회사 본부)", async () => {
    let checked = 0;
    for (const { ranking } of views) {
      for (const row of ranking.allRows) {
        if (!/홀딩스$|지주$/.test(row.nameKo) && !row.ksicCode?.startsWith("6499") && !row.ksicCode?.startsWith("715")) continue;
        if (row.employeeCount >= MIN_HOLDING_EMPLOYEES) continue;
        checked += 1;
        expect(entryEstimate(row), row.nameKo).toBeNull();
      }
    }
    expect(checked).toBeGreaterThan(60);
    const names = viewOf("steel").entries.map(({ row }) => row.nameKo);
    expect(names).not.toContain("세아홀딩스");
    expect(names).toContain("POSCO홀딩스"); // 524명
    expect(plain(await industryBelowHtml("steel"))).toContain(`직원이 ${MIN_HOLDING_EMPLOYEES}명보다 적은 지주회사`);
  });

  it("휴대폰에서 옆으로 밀지 않는다 — 폭을 못박지 않고, 직원 수와 근속은 640px 부터", async () => {
    const html = visible(await industryHtml("securities"));
    const [table] = tablesOf(html);
    expect(html).not.toMatch(/overflow-x-auto|min-w-\[/);
    const heads = [...table.matchAll(/<th\b[^>]*class="([^"]*)"[^>]*>([^<]*)<\/th>/g)].map((m) => [m[2], /(^| )hidden( |$)/.test(m[1]) && m[1].includes("sm:table-cell")]);
    expect(heads).toEqual([["순위", false], ["회사", false], ["평균연봉", false], ["신입(어림)", false], ["직원 수", true], ["평균 근속", true]]);
    // 공시에 전체 근속이 없어도 남녀 근속이 있으면 채운다(상장사 쪽과 같은 값)
    expect(rowsOf(table).find((cells) => cells[1] === "SK증권")![5]).toMatch(/^\d+(\.\d)?년$/);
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
    // 금액은 자료의 초봉에 성과급을 더한 첫해 금액이다 — 자료에 그 금액이 적혀 있는 것처럼 쓰지 않는다
    expect(plain(html)).toContain(CONFIRMED_ENTRY_NOTE);
    expect(html).toContain(">첫해 금액</th>");
    expect(industryFaq(viewOf("pharma-bio"))[0].answer).toContain("초봉이 확인된 곳의 첫해 금액은 ");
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

  it("이름은 낱말 앞에서만 나뉘고 글자는 그대로다. 바뀐 이름이 괄호에 있는 회사는 공시 이름을 쓴다", () => {
    const render = (name: string) => renderToStaticMarkup(createElement(SoftBreak, null, name));
    expect(render("LG에너지솔루션")).toContain("LG<wbr/>에너지<wbr/>솔루션");
    expect(render("한화에어로스페이스")).toContain("한화<wbr/>에어로<wbr/>스페이스");
    expect(render("미래에셋생명")).toContain("미래에셋<wbr/>생명");
    expect(render("기아")).toBe("기아");
    for (const row of rankedRows) {
      const name = rowName(row);
      expect(plain(render(name)).trim(), name).toBe(name);
    }
    expect(rowName(rankedRows.find((row) => row.nameKo === "SOOP")!)).toBe("SOOP");
  });

  it("방문자 글에서 페이지를 '회사 쪽'이라고 하지 않는다 — '회사 측'으로 읽힌다", async () => {
    for (const { info, ranking } of views) expect(plain(await industryBelowHtml(ranking.industryId)), info.word).not.toMatch(/회사 쪽|그 쪽/);
    expect(plain(renderToStaticMarkup(createElement(RankingBelow)))).not.toMatch(/회사 쪽|그 쪽/);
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

  it("거르는 표에는 31~100위만 있고(같은 줄을 두 번 싣지 않는다), 거르는 코드가 읽는 이름과 업종은 둘째 칸의 두 글이다 (2026-12-27)", () => {
    const words = (table: string) =>
      [...table.matchAll(/<td class="w-full [^"]*"><span class="block text-\[13px\][^"]*">([\s\S]*?)<\/span><span class="block text-\[11px\][^"]*">([^<]+)<\/span><\/td>/g)].map((m) => [plain(m[1]).trim(), plain(m[2]).trim()]);
    const expected = bigCompanyRows.map((row) => [row.name, row.industry]);
    const [first, rest] = [tablesOf(html)[0], tablesOf(below)[0]];
    expect(first).toContain('<tbody id="big-top-rows">');
    expect(rest).toContain('<tbody id="big-rest-rows">');
    expect(words(first)).toEqual(expected.slice(0, BIG_OPEN_ROWS));
    expect(words(rest)).toEqual(expected.slice(BIG_OPEN_ROWS));
    expect(rest).not.toMatch(/<tr[^>]* hidden/);
  });

  it("거르는 칸: 서버 HTML 에서는 보이지 않고(스크립트가 없으면 31~100위 표만), 업종은 두 곳 이상인 것만 많은 차례로 (2026-12-27)", () => {
    expect(below).toContain('<div id="big-rest-rows-filter" class="invisible mb-3 min-h-[104px]">');
    const chips = [...below.matchAll(/data-pick="([^"]*)" aria-pressed="(true|false)"[^>]*>([^<]+)</g)].map((m) => [m[1], m[2], m[3]]);
    expect(chips[0]).toEqual(["", "true", "전체"]);
    const counts = new Map<string, number>();
    for (const row of bigCompanyRows) counts.set(row.industry, (counts.get(row.industry) ?? 0) + 1);
    const expected = [...counts].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]);
    expect(chips.slice(1)).toEqual(expected.map(([name, n]) => [name, "false", `${name} ${n}`]));
    // 줄 고르기 — 처음에는 31위부터, 업종을 고르거나 이름을 치면 1위부터 찾는다
    const rows = bigCompanyRows.map((row) => ({ group: row.industry, name: row.name, top: row.rank <= BIG_OPEN_ROWS }));
    const pick = (group: string, query: string) => rows.filter((row) => rowShown(row, group, query)).map((row) => row.name);
    expect(pick("", "")).toEqual(bigCompanyRows.slice(BIG_OPEN_ROWS).map((row) => row.name));
    expect(pick("증권", "")).toEqual(bigCompanyRows.filter((row) => row.industry === "증권").map((row) => row.name));
    expect(pick("증권", "")[0]).toBe(bigCompanyRows.find((row) => row.industry === "증권")!.name);
    expect(pick("", "sk 하이닉스")).toEqual(["SK하이닉스"]);
    expect(pick("은행", "국민")).toEqual(["KB국민은행"]);
    expect(pick("", "없는회사")).toEqual([]);
    // 거르는 코드는 처음 쓸 때만 받는다
    expect(readFileSync("src/components/RankFilter.tsx", "utf8")).not.toMatch(/"use client"/);
    expect(readFileSync("src/components/RankFilterRuntime.tsx", "utf8")).toContain('if (typeof window !== "undefined") import("@/lib/rankFilter")');
  });

  it("줄 뒤의 막대는 1위가 가득이고 두 표가 같은 잣대를 쓴다. 메달은 1~3위뿐이고 순위 글자는 그대로다", () => {
    const shares = [html, below].flatMap((part) => [...tablesOf(part)[0].matchAll(/class="ms-row-bar" style="--v:([\d.]+)"/g)].map((m) => Number(m[1])));
    const top = bigCompanyRows[0].avgSalaryManwon;
    expect(shares).toEqual(bigCompanyRows.map((row) => +(row.avgSalaryManwon / top).toFixed(3)));
    expect(tablesOf(html)[0].match(/ms-medal ms-medal-\d/g)).toEqual(["ms-medal ms-medal-1", "ms-medal ms-medal-2", "ms-medal ms-medal-3"]);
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
    expect(plain(html)).toContain("신입은 확인된 초봉에 성과급을 더한 값이고, '약'이 붙은 값은 어림입니다");
    expect(plain(below)).toContain(CONFIRMED_ENTRY_NOTE);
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
