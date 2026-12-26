// 신입 초봉 순위(/new-employee-salary-2026)를 회사가 직접 밝힌 금액으로 바꿈 (2026-12-26)
// - 자료(src/data/officialEntryPay.ts): 줄마다 출처 주소·낸 날·쪽·해·기준이 있고, 비율과 시급은 다시 셈해도 같은 금액이 나온다.
// - 순위는 연봉·월급 금액을 적은 곳만이다. 비율·시급·기본급만 적은 곳, 해가 지났거나 직군이 다른 곳은 순위에 없다.
// - '회사가 직접 밝힌 N곳'에는 보도로만 알려진 LG전자·한독을 넣지 않는다.
// - 광고의 종류·차례·자리는 종전과 같고, 종전의 추정 TOP 50 은 마지막 광고 아래에 접혀 있다. 광고 위 높이는 브라우저로 잰다.
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));
vi.mock("@/components/AppLink", () => ({ default: ({ children, ...props }: { children: ReactNode }) => createElement("a", props, children) }));
// 광고는 이름표로 바꿔 자리와 차례를 본다
vi.mock("@/components/AdPlacement", () => {
  const ad = (name: string) => {
    const Stub = () => createElement("ins", { "data-ad": name });
    Stub.displayName = name;
    return Stub;
  };
  return { CalcResultAd: ad("CalcResultAd"), GuideMidAd: ad("GuideMidAd"), HomeTopAd: ad("HomeTopAd"), InArticleAd: ad("InArticleAd") };
});
vi.mock("@/components/CoupangBanner", () => ({ default: () => createElement("ins", { "data-ad": "Coupang" }) }));
vi.mock("@/components/ShareButtons", () => ({ default: () => null }));
vi.mock("@/components/RelatedCalculators", () => ({ default: () => null }));

import Page, { metadata } from "@/app/new-employee-salary-2026/page";
import { CURRENT_RATES_YEAR } from "@/config/currentRates";
import { MINIMUM_WAGE_2024, MINIMUM_WAGE_2025, MONTHLY_HOURS } from "@/config/minimumWage";
import { officialEntryRows } from "@/data/officialEntryPay";
import { officialEntryPayById } from "@/data/publicEntryPay";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { getListedByStockCode } from "@/lib/salary-data/dartLite";
import {
  basisGroups,
  ENTRY_TOP_ROWS,
  entryAmount,
  entryHref,
  entryName,
  olderEntries,
  pressOnlyCompanies,
  rankedCompanyCount,
  rankedEntries,
  rankedMedianManwon,
  rankedYears,
  SAMYANG_COMPANIES,
  statedCompanyCount,
  topEntriesText,
} from "@/lib/salary-data/officialEntryRanking";

const plain = (html: string) =>
  html.replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();
const companies = new Set(officialEntryRows.map((r) => r.company));
const row = (company: string, unit?: string) => officialEntryRows.find((r) => r.company === company && r.unit === unit)!;

const html = renderToStaticMarkup(createElement(Page));
const body = html.replace(/<script\b[\s\S]*?<\/script>/g, "");
const at = (name: string) => body.indexOf(`data-ad="${name}"`);
const aboveFirstAd = body.slice(0, at("GuideMidAd"));
const fullTables = body.slice(at("GuideMidAd"), at("InArticleAd"));
const belowLastAd = body.slice(at("HomeTopAd"));
const tables = (part: string) => [...part.matchAll(/<table\b[\s\S]*?<\/table>/g)].map((m) => m[0]);
/** 표의 몸통 줄마다 칸의 글 */
const rowsOf = (table: string) =>
  [...table.slice(table.indexOf("<tbody>")).matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g)].map((tr) =>
    [...tr[1].matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/g)].map((cell) => plain(cell[1])),
  );

describe("자료 officialEntryPay", () => {
  it("86개·69곳이고, 줄마다 출처 주소·날짜·쪽·해·기준과 원문 문구가 있다", () => {
    expect(officialEntryRows).toHaveLength(86);
    expect(companies.size).toBe(69);
    expect(new Set(officialEntryRows.map((r) => `${r.company}/${r.unit ?? ""}/${r.use}`)).size).toBe(86);
    for (const r of officialEntryRows) {
      const id = entryName(r);
      const host = new URL(r.source.url).hostname;
      expect(r.source.url, id).toMatch(/^https:\/\//);
      expect(host, id).not.toMatch(/(^|\.)(blog|cafe|tistory|brunch|namu|wikipedia|jobkorea|saramin|jobplanet|teamblind)\./);
      expect(r.source.date, id).toMatch(/^20\d{2}-\d{2}(-\d{2})?$/);
      expect(r.source.title.length, id).toBeGreaterThan(3);
      expect(r.quote.length, id).toBeGreaterThan(5);
      expect(r.year, id).toBeGreaterThanOrEqual(2023);
      expect(r.year, id).toBeLessThanOrEqual(2026);
      expect(["base", "total", "unknown"], id).toContain(r.basis);
      expect(r.manwon, id).toBeGreaterThan(2_500);
      expect(r.manwon, id).toBeLessThan(7_000);
      if (r.source.type === "report") expect(r.source.page, id).toBeGreaterThan(0);
      if (r.siteId) expect(companyRepository.getById(r.siteId), id).toBeTruthy();
    }
  });

  it("거래소에 낸 보고서는 접수번호가 든 원문 주소이고, 접수번호의 날과 낸 날이 같다", () => {
    const filed = officialEntryRows.filter((r) => r.source.url.includes("kind.krx.co.kr"));
    expect(filed.length).toBeGreaterThan(65);
    for (const r of filed) {
      const day = /^https:\/\/kind\.krx\.co\.kr\/common\/disclsviewer\.do\?method=search&acptno=(\d{8})\d{6}$/.exec(r.source.url)?.[1];
      expect(day, entryName(r)).toBe(r.source.date.replace(/-/g, ""));
    }
  });

  it("비율과 시급을 다시 셈하면 적힌 금액이 나온다 — 셈법이 남다른 곳에는 까닭이 있다", () => {
    let checked = 0;
    for (const r of officialEntryRows) {
      if (!r.stated || r.how) continue;
      const value = Number(/([\d,.]+)/.exec(r.stated)![1].replace(/,/g, ""));
      const wage = r.year === 2024 ? MINIMUM_WAGE_2024 : MINIMUM_WAGE_2025;
      const yearly = r.kind === "ratio" ? (wage.yearly * value) / 100 : r.kind === "hourly" ? value * MONTHLY_HOURS * 12 : value * 12;
      expect(Math.abs(yearly / 10_000 - r.manwon), `${entryName(r)} ${r.stated}`).toBeLessThanOrEqual(1);
      checked += 1;
    }
    expect(checked).toBeGreaterThan(40);
    expect(officialEntryRows.filter((r) => r.how).map(entryName).sort()).toEqual(
      ["GC녹십자", "NC(엔씨소프트)(개발 직군)", "NC(엔씨소프트)(비개발 직군)", "넷마블(개발 직군)", "넷마블(비개발 직군)", "오뚜기", "한국콜마"].sort(),
    );
  });

  it("한 회사가 두 묶음에 있으면 조건이 섞이지 않고, 대상에 회사 이름을 되풀이하지 않는다", () => {
    const ottogi = officialEntryRows.filter((r) => r.company === "오뚜기");
    expect(ottogi.map((r) => [r.use, r.label])).toEqual([["amount", "대졸"], ["basis", "생산직"]]);
    expect(ottogi[0].note).toContain("B2B 영업");
    // 대졸 모집요강의 조건이 생산직 비율 줄에 붙어 있었다(2026-12-26 두 번째 확인)
    expect(ottogi[1].note).toBe("생산 직군 신입사원 월 급여 ÷ 240시간 ÷ 법정최저시급");
    for (const r of officialEntryRows) expect(r.who.startsWith(r.company), entryName(r)).toBe(false);
  });

  it("남녀 금액이 다르면 둘 다 있고, 표의 금액은 평균이거나 높은 쪽이다", () => {
    const split = officialEntryRows.filter((r) => r.men !== undefined || r.women !== undefined);
    expect(split).toHaveLength(10);
    for (const r of split) {
      expect(r.men, entryName(r)).toBeGreaterThan(r.women!);
      expect([r.men, Math.round((r.men! + r.women!) / 2)].some((v) => Math.abs(v! - r.manwon) <= 6), entryName(r)).toBe(true);
    }
  });
});

describe("묶는 법 officialEntryRanking", () => {
  it("순위는 2025년부터의 연봉·월급 금액 26개·24곳이고, 금액이 같으면 같은 순위다", () => {
    expect(rankedEntries).toHaveLength(26);
    expect(rankedCompanyCount).toBe(24);
    expect(rankedEntries.every((r) => r.use === "amount" && r.year >= 2025 && r.level !== "field")).toBe(true);
    rankedEntries.forEach((r, i) => {
      const before = rankedEntries[i - 1];
      expect(r.rank, entryName(r)).toBe(before && before.manwon === r.manwon ? before.rank : i + 1);
      if (before) expect(before.manwon).toBeGreaterThanOrEqual(r.manwon);
    });
    expect(rankedEntries.slice(0, 4).map(entryName)).toEqual(["HL홀딩스", "교보증권(5급)", "에스엘", "SK하이닉스"]);
    expect(rankedEntries.filter((r) => r.manwon === 5100).map((r) => r.rank)).toEqual([9, 9]);
    expect(rankedMedianManwon).toBe(4790);
    expect(rankedYears).toBe("2025~2026년");
  });

  it("비율·시급·기본급만 적은 곳과 2023년 모집요강, 공무직은 순위에 없다", () => {
    const ranked = new Set(rankedEntries.map(entryName));
    for (const name of ["한화생명", "현대백화점", "미래에셋생명", "하림", "SK증권(주임급)", "GS칼텍스", "기아", "대웅제약", "한진", "농심"]) expect(ranked.has(name), name).toBe(false);
    expect(olderEntries.map((r) => r.company).sort()).toEqual(["JW중외제약", "농심", "대웅제약", "더존비즈온", "한진"].sort());
    // 세 묶음을 더하면 자료의 모든 줄이다
    expect(rankedEntries.length + olderEntries.length + basisGroups.reduce((n, g) => n + g.rows.length, 0)).toBe(officialEntryRows.length);
  });

  it("삼양그룹 네 곳은 직급마다 값과 쪽이 같아 한 줄로 묶는다", () => {
    const grouped = basisGroups.filter((g) => g.rows.length > 1);
    expect(grouped.map((g) => g.rows[0].unit)).toEqual(["R(연구직)", "P3", "P4"]);
    for (const { name, rows } of grouped) {
      expect(name).toBe("삼양그룹 4곳");
      expect(rows.map((r) => r.company).sort()).toEqual([...SAMYANG_COMPANIES].sort());
      expect(new Set(rows.map((r) => `${r.stated}|${r.manwon}|${r.year}|${r.source.page}|${r.quote}`)).size).toBe(1);
    }
  });

  it("회사가 직접 밝힌 곳은 67곳 — 보도로만 알려진 LG전자·한독은 세지 않는다", () => {
    expect(statedCompanyCount).toBe(67);
    expect(pressOnlyCompanies).toEqual(["LG전자", "한독"]);
  });

  it("금액 글: 바꾼 금액과 어림에는 '약', 아래 끝만 적은 곳에는 '이상'", () => {
    expect(entryAmount(row("HL홀딩스"))).toBe("5,556만원");
    expect(entryAmount(row("한화생명"))).toBe("약 6,334만원");
    expect(entryAmount(row("현대백화점"))).toBe("약 5,748만원");
    expect(entryAmount(row("영원무역"))).toBe("4,400~4,500만원");
    expect(entryAmount(row("남양유업"))).toBe("4,400만원 이상");
    expect(entryAmount(row("SK증권", "주임급"))).toBe("5,371만원");
    expect(topEntriesText(3)).toBe("HL홀딩스 5,556만원, 교보증권(5급) 5,476만원, 에스엘 5,440만원");
  });

  it("회사 이름은 실제로 있는 쪽으로만 이어진다", () => {
    let listed = 0;
    for (const r of officialEntryRows) {
      const href = entryHref(r);
      if (r.siteId) expect(href).toBe(`/salary-db/${r.siteId}`);
      else if (href) {
        listed += 1;
        expect(getListedByStockCode(href.split("/").at(-1)!), entryName(r)).toBeTruthy();
      }
    }
    expect(listed).toBeGreaterThan(8);
    // 상장사 쪽이 없는 회사에는 링크를 만들지 않는다. 쪽이 생기면 링크도 함께 생긴다
    for (const r of officialEntryRows) if (!r.siteId && !(r.stock && getListedByStockCode(r.stock))) expect(entryHref(r), entryName(r)).toBeNull();
    expect(entryHref(row("에스엘"))).toBe("/salary-db/listed/005850");
  });
});

describe("쪽 /new-employee-salary-2026", () => {
  it("제목과 h1 은 치는 말로 시작하고, 첫 문장이 답이다", () => {
    const title = (metadata.title as { absolute: string }).absolute;
    expect(title).toBe(`대기업 신입 초봉 순위 ${CURRENT_RATES_YEAR} — 회사가 직접 밝힌 ${statedCompanyCount}곳 | 머니샐러리`);
    expect(title.replace(" | 머니샐러리", "").length).toBeLessThanOrEqual(36);
    expect(plain(/<h1[\s\S]*?<\/h1>/.exec(body)![0])).toBe(`신입 초봉 순위 ${CURRENT_RATES_YEAR}`);
    // 순위는 모은 곳 안에서만 맞는 말이라 곳 수를 밝힌다 — '금액을 밝힌 회사 가운데'라고 쓰면 표에 없는 회사까지 견준 말이 된다
    expect(plain(aboveFirstAd)).toContain(`신입 초봉 금액을 밝힌 ${rankedCompanyCount}곳 가운데 ${topEntriesText(3)} 순으로 높습니다. 2025년 세전 금액이며`);
    expect(String(metadata.description)).toContain(`${topEntriesText(4)}(2025년 세전)`);
    expect(String(metadata.description).length).toBeLessThanOrEqual(160);
  });

  it("첫 광고 위에는 상위 열두 곳이 순위·금액과 함께 있고 모두 같은 해다", () => {
    const top = rankedEntries.slice(0, ENTRY_TOP_ROWS);
    expect(new Set(top.map((r) => r.year))).toEqual(new Set([2025]));
    const shown = tables(aboveFirstAd).flatMap(rowsOf);
    expect(shown).toHaveLength(ENTRY_TOP_ROWS);
    top.forEach((r, i) => {
      expect(shown[i][0]).toBe(String(r.rank));
      expect(shown[i][1].startsWith(r.company), r.company).toBe(true);
      expect(shown[i][2]).toBe(entryAmount(r));
      if (r.kind === "monthly") expect(shown[i][1]).toContain("월급×12");
    });
    expect(shown.find((cells) => cells[1].startsWith("LG전자"))![1]).toContain("보도");
  });

  it("전체 표에 69곳이 모두 있고, 줄마다 원문 링크가 있다", () => {
    const [ranking, older, basis] = tables(fullTables);
    expect(tables(fullTables)).toHaveLength(3);
    expect(rowsOf(ranking)).toHaveLength(rankedEntries.length);
    expect(rowsOf(older)).toHaveLength(olderEntries.length);
    // 비율 표의 몸통은 둘: 비율·시급으로 적은 곳, 그 아래 머리 줄 하나와 기본급만 적은 곳
    const lines = rowsOf(basis);
    const split = lines.findIndex((cells) => cells.length === 1);
    expect(lines[split][0]).toBe("기본급만 밝힌 곳(수당과 상여가 빠진 금액)");
    const base = basisGroups.filter((g) => g.rows[0].basis === "base");
    expect(lines).toHaveLength(basisGroups.length + 1);
    expect(lines.slice(split + 1).map((cells) => cells[0].split(" ")[0])).toEqual(base.map((g) => g.name));
    expect(new Set(base.map((g) => g.name))).toEqual(new Set(["SK증권", "롯데건설", "화승알앤에이", "한독", "GS칼텍스", "HK이노엔"]));
    const text = plain(fullTables);
    for (const company of companies) expect(text, company).toContain(company);
    const links = [...fullTables.matchAll(/<a href="(https:[^"]+)"([^>]*)>/g)].map((m) => ({ url: m[1].replace(/&amp;/g, "&"), rest: m[2] }));
    for (const r of [...rankedEntries, ...olderEntries, ...basisGroups.map((g) => g.rows[0])]) expect(links.some((l) => l.url === r.source.url), entryName(r)).toBe(true);
    for (const link of links) expect(link.rest).toContain('rel="nofollow noopener noreferrer"');
    // 화면 낭독기가 읽는 이름에 보이는 글이 들어 있다
    for (const [, label, shown] of fullTables.matchAll(/aria-label="([^"]+)"[^>]*>([^<]+)</g)) expect(label).toContain(shown);
  });

  it("줄을 CSS 로 나눈 글도 글자만 읽으면 붙지 않는다", () => {
    // 칸과 문단은 줄을 바꾸고 나머지 태그는 빈칸 없이 지웠을 때(글만 읽는 검색 로봇) 이름과 대상, 금액과 출처가 이어지면 안 된다
    const bare = (part: string) => part.replace(/<!--.*?-->/g, "").replace(/<\/(t[dhr]|p|h\d|li|caption)>/g, "\n").replace(/<[^>]+>/g, "");
    const text = bare(fullTables);
    expect(text).toContain("HL홀딩스 대졸 사무직 · 2025년 연봉");
    expect(text).toContain("5,556만원 보고서 124쪽");
    expect(text).toContain("남 199% 여 191%");
    expect(text).toContain("약 5,006만원 여 4,805만원");
    expect(text).not.toMatch(/만원(보고서|모집요강|기사|여 )/);
    expect(bare(belowLastAd)).not.toMatch(/(대기업|외국계|유니콘|스타트업|공기업)약 /);
  });

  it("순위 표의 줄에는 해와 기준이 있고, 비율 표에는 순위가 없다", () => {
    const [ranking, , basis] = tables(fullTables);
    rowsOf(ranking).forEach((cells, i) => {
      expect(cells[0]).toBe(String(rankedEntries[i].rank));
      expect(cells[1]).toMatch(/20\d\d년 (연봉|월급×12|모집요강|보도)/);
    });
    expect(plain(basis)).not.toContain("순위");
    const life = rowsOf(basis)[0];
    expect(life).toEqual(["한화생명", "251.8%", "약 6,334만원", "149쪽"]);
    const text = plain(fullTables);
    expect(text).toContain("순위를 매기지 않았습니다");
    // 맨 위의 바꾼 금액을 초봉으로 단정하지 않는다
    expect(text).toMatch(/한화생명은 2024년 4월 인사 담당자가 1년차 평균 연봉을 ‘5000만원대 중반’ ?이라고 말해, 실제 초봉은 표의 금액보다 낮을 수 있습니다/);
    // 셈법이 남다른 곳에는 * 가 붙고, 까닭은 맨 아래 원문 문구에 있다
    const starred = rowsOf(basis).filter((cells) => cells[0].includes("*")).map((cells) => cells[0].split("*")[0].trim());
    expect(starred.sort()).toEqual(["GC녹십자", "NC(엔씨소프트)", "NC(엔씨소프트)", "넷마블", "넷마블", "오뚜기"].sort());
    for (const r of officialEntryRows.filter((x) => x.how)) expect(plain(belowLastAd), entryName(r)).toContain(r.how!);
    // 남녀가 다르면 둘 다 보인다
    for (const r of officialEntryRows.filter((x) => x.women !== undefined)) expect(text, entryName(r)).toContain(`여 ${r.women!.toLocaleString("ko-KR")}만원`);
    expect(plain(body)).not.toMatch(/연봉 총액 순위|공식 순위/);
  });

  it("광고는 종전과 같은 다섯 개, 같은 차례이고 사이마다 내용이 있다", () => {
    expect([...body.matchAll(/data-ad="([^"]+)"/g)].map((m) => m[1])).toEqual(["GuideMidAd", "InArticleAd", "CalcResultAd", "Coupang", "HomeTopAd"]);
    const parts = body.split(/<ins data-ad="[^"]+"><\/ins>/).map(plain);
    expect(parts).toHaveLength(6);
    for (const part of parts) expect(part.length).toBeGreaterThan(60);
  });

  it("추정은 추정이라고 밝힌다 — 종전 TOP 50 은 마지막 광고 아래에 접혀 있다", () => {
    const above = body.slice(0, at("HomeTopAd"));
    expect(plain(above)).not.toMatch(/영끌/);
    for (const id of ["conglomerate", "unicorn", "foreign"]) {
      const start = body.indexOf(`<section id="${id}"`);
      const section = body.slice(start, body.indexOf("</section>", start));
      const cards = section.match(/href="\/salary-db\//g)!.length;
      expect(cards, id).toBeGreaterThanOrEqual(5);
      expect(plain(section), id).toContain("(추정)");
      expect(plain(section).match(/약 [\d억 ,]+만?원/g), id).toHaveLength(cards);
    }
    const lists = plain(body.slice(at("CalcResultAd"), at("Coupang")));
    expect(lists).toContain("회사가 밝힌 금액이 아니라 2026년 기본급에 평균 성과급을 더한 추정입니다");
    // 공공기관은 추정이 아니라 공시 금액이고, 해가 모두 같다
    expect(lists).toContain(`알리오에 공시된 ${[...new Set([...officialEntryPayById.values()].map((e) => e.fiscalYear))].join()}년 결산 금액입니다`);
    const details = [...belowLastAd.matchAll(/<details\b([^>]*)>([\s\S]*?)<\/details>/g)];
    expect(details).toHaveLength(2);
    for (const [, attrs] of details) expect(attrs).not.toContain("open");
    const estimated = details[1][2];
    expect(plain(estimated)).toContain("머니샐러리 추정 TOP 50");
    expect(estimated.match(/<li/g)).toHaveLength(50);
    expect(estimated.match(/href="\/salary-db\/[a-z0-9-]+"/g)).toHaveLength(50);
    // 원문 문구는 자료의 줄마다(삼양그룹은 직급마다 한 번)
    expect(details[0][2].match(/<dt>/g)).toHaveLength(rankedEntries.length + olderEntries.length + basisGroups.length);
  });

  it("접힌 질문: 평균·기준·성과급 답이 자료와 같고, 구조화 데이터와도 같다", () => {
    const answers = [...body.matchAll(/<p class="faq-answer[^"]*">([\s\S]*?)<\/p>/g)].map((m) => plain(m[1]));
    expect(answers).toHaveLength(5);
    expect(answers[0]).toContain(topEntriesText(3));
    expect(rankedEntries.slice(0, 3).every((r) => r.basis === "unknown")).toBe(true);
    // 직급을 나눠 적은 두 곳(교보증권·상상인증권)이 있어 금액은 26개다
    expect(answers[1]).toContain("24곳(금액 26개)의 가운데 값은 약 4,790만원입니다(2025~2026년)");
    expect(answers[1]).toContain("평균 5,001만원, 전체 평균이 3,675만원이었습니다(2023년 기준");
    expect(answers[2]).toContain("GRI 202-1");
    const excluded = officialEntryRows.filter((r) => r.bonusExcluded && r.basis !== "base").map((r) => r.company);
    const base = officialEntryRows.filter((r) => r.basis === "base").map((r) => r.company);
    // 풀무원은 연봉과 성과급을 나눠 적었을 뿐이라 '성과급을 뺐다고 밝힌 곳'에 넣지 않는다
    expect(excluded).not.toContain("풀무원");
    for (const [names, sentence] of [[excluded, /대부분 적지 않았습니다\. ([^ ]+)은 성과급을 뺀/], [base, /나눠 적었습니다\. ([^ ]+)은 기본급만 밝혔습니다/]] as const) {
      expect(sentence.exec(answers[3])![1].split("·").sort()).toEqual([...new Set(names)].sort());
    }
    for (const name of ["삼성전자", "현대자동차"]) expect(companies.has(name), name).toBe(false);
    const faq = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
      .flatMap((m) => [JSON.parse(m[1])].flat() as { "@type": string; mainEntity?: { acceptedAnswer: { text: string } }[] }[])
      .find((ld) => ld["@type"] === "FAQPage")!;
    expect(faq.mainEntity!.map((q) => q.acceptedAnswer.text)).toEqual(answers);
  });

  it("새해에 틀려지는 말이 없다", () => {
    expect(plain(body)).not.toMatch(/올해(?! LG전자)|내년|작년|이번 달|현재 적용/);
  });
});
