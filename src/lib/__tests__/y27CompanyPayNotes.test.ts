// 회사별 급여 사실의 자료 규칙 — 본문용(src/data/companyPay/index.ts, 위아래가 광고)과 마지막 광고 아래용(below.ts), 그리고 광고 아래 블록이 서는 자리
import { readdirSync, readFileSync } from "node:fs";
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/components/AppLink", () => ({
  default: ({ children, ...props }: { children: ReactNode }) => createElement("a", props, children),
}));

import CompanyBelowAdsBlocks from "@/components/CompanyBelowAdsBlocks";
import CompanyNarrative from "@/components/CompanyNarrative";
import { COMPANY_BONUS_LINES } from "@/data/companyBonusLines";
import { companyPayNotes } from "@/data/companyPay";
import { companyPayBelowNotes } from "@/data/companyPay/below";
import { COMPANY_PAY_BELOW_IDS } from "@/data/companyPay/belowIds";
import type { CompanyPayTopic } from "@/data/companyPay/types";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { getComparePairs } from "@/lib/salary-data/companyComparePairs";

const SETS = [
  // 위아래가 광고라 520자 이하
  { name: "본문", entries: [...companyPayNotes.entries()], min: 180, max: 520, labels: 150 },
  { name: "마지막 광고 아래", entries: [...companyPayBelowNotes.entries()], min: 200, max: 900, labels: 170 },
] as const;
const entries = SETS.flatMap((set) => [...set.entries]);
const companies = new Map(companyRepository.getAll().map((company) => [company.id, company]));
const sentences = (text: string) => text.split(/(?<=[.?!])\s+/);
const visible = (html: string) =>
  html.replace(/<!--.*?-->|<[^>]+>/g, "").replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const below = (path: string) => renderToStaticMarkup(createElement(CompanyBelowAdsBlocks, { path }));
const modules = (html: string) => [...html.matchAll(/data-msy-module="([^"]+)"/g)].map((match) => match[1]);

describe("회사별 급여 사실", () => {
  it.each(SETS)("$name: 실재하는 회사에만 있고 길이를 지킨다", ({ entries: list, min, max, labels }) => {
    for (const [id, notes] of list) {
      expect(companies.has(id), id).toBe(true);
      expect(notes.checkedOn, id).toMatch(/^202[67]-\d{2}-\d{2}$/);
      expect(notes.points.length, id).toBeGreaterThanOrEqual(3);
      expect(notes.points.length, id).toBeLessThanOrEqual(5);
      const total = notes.points.reduce((n, p) => n + p.title.length + p.text.length, 0);
      expect(total, `${id} 글자 수`).toBeGreaterThanOrEqual(min);
      expect(total, `${id} 글자 수`).toBeLessThanOrEqual(max);
      for (const point of notes.points) {
        expect(point.title.length, `${id} ${point.title}`).toBeLessThanOrEqual(26);
        expect(point.text, `${id} ${point.title}: 숫자`).toMatch(/\d/);
      }
      expect(notes.sources.map((s) => s.label).join("").length, `${id} 출처 길이`).toBeLessThanOrEqual(labels);
    }
  });

  it("새해에 틀려지는 말, 추정, 부풀린 말, 사내 자료 표현이 없다", () => {
    for (const [id, notes] of entries)
      for (const point of notes.points)
        expect(`${point.title} ${point.text}`, id).not.toMatch(/올해|내년|작년|지난해|이번 달|다음 달|조만간|추정|최고의|완벽|꿀팁|블라인드|사내 공지|내부 자료|관계자에 따르면/);
  });

  it("직접 연 자료 두 곳 이상을 https 로 적고 블로그·위키·채용 후기는 쓰지 않는다", () => {
    for (const [id, notes] of entries) {
      expect(notes.sources.length, id).toBeGreaterThanOrEqual(2);
      expect(notes.sources.length, id).toBeLessThanOrEqual(5);
      expect(new Set(notes.sources.map((s) => s.url)).size, id).toBe(notes.sources.length);
      for (const source of notes.sources) {
        expect(source.url, id).toMatch(/^https:\/\//);
        expect(new URL(source.url).hostname, id).not.toMatch(/blog|tistory|brunch|namu\.wiki|wikipedia|jobkorea|saramin|jobplanet|teamblind|catch\.co|incruit|cafe\./);
      }
    }
  });

  it("두 회사에 같은 문장이 없다 (두 자료를 통틀어)", () => {
    const seen = new Map<string, string>();
    for (const [id, notes] of entries)
      for (const sentence of notes.points.flatMap((p) => sentences(p.text)).filter((s) => s.length >= 18)) {
        expect(seen.get(sentence), `${id}: ${sentence}`).toBeUndefined();
        seen.set(sentence, id);
      }
  });

  it("본문에 그려지고, 자료가 없는 회사에는 소제목도 없다", () => {
    for (const company of companies.values()) {
      const html = renderToStaticMarkup(createElement(CompanyNarrative, { company }));
      expect(html.includes("보도와 공시로 확인한 것"), company.id).toBe(companyPayNotes.has(company.id));
    }
  });
});

/** 제목에 적은 말마다 그 말을 뒷받침하는 글이 있어야 한다 */
const TOPIC_WORDS: Record<CompanyPayTopic, RegExp> = {
  초봉: /초봉|초임|신입|대졸|최소연봉|제조기술직|조리직|공장 연봉/,
  성과급: /성과급|성과금|인센티브|상여|격려금|OPI|TAI|PI|PS/,
  임금협상: /임금|임단협|교섭|기본급|연봉|본봉/,
  "연봉 인상": /연봉[^.]*(?:더|인상|올리)/,
  "평균 급여": /평균|중간값|중앙값|1인당/,
  급여: /급여|월급|보수/,
  시급: /시급/,
  "주식 보상": /주식|RSU/,
  스톡옵션: /스톡옵션/,
  복지: /복지|지원|대출|기숙사/,
  채용: /채용|모집|공채|공고|인턴|뽑/,
};

describe("마지막 광고 아래의 급여 사실(CompanyPayFacts)", () => {
  it("84곳이고 본문용과 겹치지 않으며, 이름만 적은 목록(belowIds.ts)과 같다", () => {
    expect(companyPayBelowNotes.size).toBe(84);
    expect([...companyPayBelowNotes.keys()].filter((id) => companyPayNotes.has(id))).toEqual([]);
    expect([...COMPANY_PAY_BELOW_IDS].sort()).toEqual([...companyPayBelowNotes.keys()].sort());
  });

  it("숫자와 회사 이름만 다른 문장, 회사끼리 같은 소제목이 없다 (본문용 회사와 견주어서도)", () => {
    const mask = (id: string, sentence: string) => sentence.replaceAll(companies.get(id)!.name.ko, "@").replace(/[\d,.]+/g, "#").replace(/\s+/g, "");
    const seen = new Map<string, string>();
    const titles = new Map<string, string>();
    for (const [id, notes] of entries) {
      const isBelow = companyPayBelowNotes.has(id);
      for (const sentence of notes.points.flatMap((p) => sentences(p.text)).filter((s) => s.length >= 12)) {
        const key = mask(id, sentence);
        if (isBelow) expect(seen.get(key), `${id}: ${sentence}`).toBeUndefined();
        seen.set(key, id);
      }
      for (const { title } of notes.points) {
        if (isBelow) expect(titles.get(title), `${id}: ${title}`).toBeUndefined();
        titles.set(title, id);
      }
    }
  });

  it("제목에는 글에 있는 것만 세 가지까지 적는다", () => {
    for (const [id, { topics, points }] of companyPayBelowNotes) {
      expect(topics.length, id).toBeGreaterThanOrEqual(1);
      expect(topics.length, id).toBeLessThanOrEqual(3);
      expect(new Set(topics).size, id).toBe(topics.length);
      for (const topic of topics)
        expect(points.some((point) => TOPIC_WORDS[topic].test(`${point.title} ${point.text}`)), `${id}: ${topic}`).toBe(true);
    }
  });

  it("마지막 광고 아래의 첫 블록으로 이 회사들에만 그리고, 글과 출처가 모두 나온다", () => {
    for (const { id, name } of companies.values()) {
      const html = below(`/salary-db/${id}`);
      const notes = companyPayBelowNotes.get(id);
      expect(modules(html).filter((module) => module === "company-pay-facts"), id).toHaveLength(notes ? 1 : 0);
      if (!notes) continue;
      expect(modules(html)[0], id).toBe("company-pay-facts");
      const block = html.slice(0, html.indexOf("</aside>"));
      expect(block.startsWith('<aside data-msy-module="company-pay-facts"'), id).toBe(true);
      const text = visible(block);
      expect(text.startsWith(`${name.ko.replace(/\s*\([^()]*\)$/, "")} ${notes.topics.join("·")}, 보도와 공시로 확인한 것${notes.points[0].title}`), id).toBe(true);
      for (const point of notes.points) {
        expect(block, `${id} ${point.title}`).toMatch(/<h3 [^>]*>/);
        expect(text, `${id} ${point.title}`).toContain(point.title + point.text);
      }
      for (const { label, url } of notes.sources) {
        expect(text, id).toContain(label);
        expect(block, id).toContain(`href="${url.replace(/&/g, "&amp;")}" target="_blank" rel="nofollow noopener noreferrer"`);
      }
      expect(text, id).toContain(`확인 ${notes.checkedOn} · 출처:`);
      expect(text, id).not.toMatch(/undefined|NaN|\[object/);
      expect(block, id).not.toMatch(/adsbygoogle|data-ad-/);
    }
  }, 30_000);

  it("광고 위(page.tsx)에는 두지 않고, 네 곳에서만 읽는다", () => {
    expect(readFileSync("src/app/salary-db/[id]/page.tsx", "utf8")).not.toMatch(/CompanyPayFacts|companyPay\/below/);
    const users = readdirSync("src", { recursive: true, encoding: "utf8" })
      .map((file) => file.replaceAll("\\", "/"))
      .filter((file) => /\.tsx?$/.test(file) && !file.includes("__tests__") && !file.startsWith("data/companyPay/"))
      .filter((file) => /from "@\/data\/companyPay\/below"/.test(readFileSync(`src/${file}`, "utf8")));
    // 글이 통째로 실리는 자료라 서버에서만 읽는다. companyFaqItems 는 닫힌 질문의 공식 평균(average)만 쓴다
    // companyBonusCard(2027-01-01)는 첫 화면 '최근 성과급' 칸의 두 낱말(card)만 꺼낸다.
    expect(users.sort()).toEqual(["components/CompanyBelowAdsBlocks.tsx", "lib/companyBonusCard.ts", "lib/companyFaqItems.ts", "lib/companyPageMetadata.ts"]);
    for (const file of [...users, "components/CompanyPayFacts.tsx"]) expect(readFileSync(`src/${file}`, "utf8"), file).not.toMatch(/^["']use client["']/m);
  });

  it("성과급 한 줄이 있는 회사는 그 세후 금액을 이 블록 안에 넣고 따로 그리지 않는다", () => {
    const both = [...companyPayBelowNotes.keys()].filter((id) => COMPANY_BONUS_LINES[id]);
    expect(both).toEqual(["lg-innotek"]);
    for (const id of both) {
      const html = below(`/salary-db/${id}`);
      expect(modules(html), id).not.toContain("company-bonus-line");
      const text = visible(html.slice(0, html.indexOf("</aside>")));
      expect(text, id).toContain(COMPANY_BONUS_LINES[id].title + COMPANY_BONUS_LINES[id].text);
      // 네 해치 비율이 있는 블록 안에서 같은 말을 되풀이하지 않는다
      expect(COMPANY_BONUS_LINES[id].text, id).not.toContain("380%");
    }
    expect(modules(below("/salary-db/samsung-sdi"))).toContain("company-bonus-line");
  });

  it("비교 쪽은 광고 아래용 자료도 쓰고, 그 쪽에 없는 표를 가리키지 않는다", () => {
    const pairs = getComparePairs().filter(({ aId, bId }) => companyPayBelowNotes.has(aId) || companyPayBelowNotes.has(bId));
    const shown = pairs.filter(({ slug }) => modules(below(`/salary-db/compare/${slug}`)).includes("compare-pay-facts"));
    expect(shown.length).toBeGreaterThanOrEqual(15);
    const nexon = visible(below("/salary-db/compare/nexon-vs-krafton"));
    for (const id of ["nexon", "krafton"]) for (const point of companyPayBelowNotes.get(id)!.points.slice(0, 2)) expect(nexon).toContain(point.text);
    for (const [id, notes] of companyPayBelowNotes) for (const point of notes.points) expect(point.text, id).not.toMatch(/(?:아래|위) (?:표|연봉표)|이 (?:쪽|페이지)/);
  });
});
