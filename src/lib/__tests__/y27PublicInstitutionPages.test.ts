// 기관별 연봉 쪽 164곳(2026-12-26) — 숫자는 순위 자료와 같은 공시 값이고, 없는 칸이 문장에 새지 않는다.
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ notFound: () => { throw new Error("not found"); }, usePathname: () => "/public-institutions/kr" }));
vi.mock("@/components/AdPlacement", () => {
  const ad = (name: string) => { const Mock = () => createElement("div", { "data-test-ad": name }); Mock.displayName = name; return Mock; };
  return { CalcResultAd: ad("calc-result"), GuideMidAd: ad("guide-mid"), InArticleAd: ad("in-article"), HomeTopAd: ad("home-top") };
});
vi.mock("@/components/CoupangBanner", () => ({ default: () => createElement("div", { "data-test-ad": "coupang" }) }));
vi.mock("@/components/AutoShareSection", () => ({ default: () => null }));

import PublicInstitutionPage, { generateStaticParams } from "@/app/public-institutions/[slug]/page";
import { allCompanies } from "@/data/companies";
import { PUBLIC_INSTITUTIONS } from "@/data/publicInstitutions";
import { PUBLIC_PAY_ALL } from "@/data/publicPayAll";
import { money, notableGroup, publicInstitutionAliases, publicInstitutionNotable, publicInstitutionPath, publicInstitutionPeers, publicInstitutionText } from "@/lib/publicInstitutionPages";
import { INSTITUTION_NICKNAMES } from "@/data/publicInstitutionNicknames";
import { searchEntries } from "@/lib/searchIndex";
import { publicPayRows } from "@/lib/publicPayRows";

const texts = PUBLIC_INSTITUTIONS.map((item) => ({ item, text: publicInstitutionText(item) }));
const render = async (slug: string) => renderToStaticMarkup((await PublicInstitutionPage({ params: Promise.resolve({ slug }) })) as ReactNode as never);

describe("자료", () => {
  it("주소가 겹치지 않고 주소로 쓸 수 있는 글자뿐이다", () => {
    expect(generateStaticParams()).toHaveLength(164);
    expect(new Set(PUBLIC_INSTITUTIONS.map((item) => item.slug)).size).toBe(164);
    for (const { slug } of PUBLIC_INSTITUTIONS) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it("신입 초봉과 평균은 순위 자료의 값과 같다", () => {
    const rows = new Map(PUBLIC_PAY_ALL.map((row) => [row[1], row]));
    for (const item of PUBLIC_INSTITUTIONS) expect([rows.get(item.name)?.[4], rows.get(item.name)?.[5]], item.name).toEqual([item.entry![0], item.average[0]]);
  });

  it("이미 회사 연봉 쪽이 있는 기관은 없다", () => {
    const names = new Set(allCompanies.map((company) => company.name.ko.replace(/\s/g, "")));
    expect(PUBLIC_INSTITUTIONS.filter((item) => names.has(item.name)).map((item) => item.name)).toEqual([]);
  });

  it("공무직 평균은 정규직보다 높지 않고, 항목의 합은 합계와 같다", () => {
    for (const item of PUBLIC_INSTITUTIONS) {
      if (item.contract) expect(item.contract[0], item.name).toBeLessThanOrEqual(item.average[0]);
      if (item.entryParts) expect(Math.abs(item.entryParts.reduce((a, b) => a + b, 0) - item.entry![0]), item.name).toBeLessThanOrEqual(5);
      if (item.averageParts) expect(Math.abs(item.averageParts.reduce((a, b) => a + b, 0) - item.average[0]), item.name).toBeLessThanOrEqual(5);
    }
  });
});

describe("문장", () => {
  it("제목과 설명이 겹치지 않고 길지 않으며 빈 값이 새지 않는다", () => {
    expect(new Set(texts.map(({ text }) => text.title)).size).toBe(164);
    for (const { item, text } of texts) {
      expect(`${text.title} | 머니샐러리`.length, text.title).toBeLessThanOrEqual(60);
      expect(text.title.startsWith(text.name), text.title).toBe(true);
      expect(text.description.length, text.description).toBeLessThanOrEqual(150);
      expect(JSON.stringify(text), item.name).not.toMatch(/undefined|NaN|null만|-만원|, 입니다|\(\)|(?<![\d,])0(?:명|만원)/);
    }
  });

  it("같은 부처의 가까운 기관 여섯 곳을 고르고 자기 자신은 없다", () => {
    for (const item of PUBLIC_INSTITUTIONS) {
      const peers = publicInstitutionPeers(item);
      expect(peers).toHaveLength(6);
      expect(peers).not.toContain(item);
    }
  });
});

describe("사람들이 부르는 이름", () => {
  it("줄임말은 첫 문장에 한 번 적고, 줄임말·옛 이름·영문 머리글자로 찾으면 그 기관이 맨 앞이다", () => {
    const slugs = new Set(PUBLIC_INSTITUTIONS.map((item) => item.slug));
    for (const slug of Object.keys(INSTITUTION_NICKNAMES)) expect(slugs.has(slug), slug).toBe(true);
    for (const { item, text } of texts) {
      const { called, search } = INSTITUTION_NICKNAMES[item.slug] ?? {};
      expect(text.lead.includes("("), item.name).toBe(Boolean(called) || Boolean(item.tenure));
      if (called) { expect(text.lead.split(`(${called})`), item.name).toHaveLength(2); expect(text.title, item.name).toContain(`${text.name}(${called}) 연봉`); }
      // 이름이 같은 말을 먼저 가진 회사가 있으면 그 회사가 앞일 수 있다 — 여기 적은 줄임말과 옛 이름에는 그런 것이 없다
      for (const word of [called, ...(search?.split("|") ?? [])]) if (word) expect(searchEntries(word, 3)[0]?.href, `${item.name} ← ${word}`).toBe(publicInstitutionPath(item));
    }
    const used = new Map<string, string>();
    for (const item of PUBLIC_INSTITUTIONS) for (const name of publicInstitutionAliases(item)) { expect(used.get(name), `${name}: ${item.name}`).toBeUndefined(); used.set(name, item.name); }
    for (const [query, slug] of [["경북대병원 연봉", "knuh"], ["감정원 초봉", "reb"], ["KOTI", "koti"], ["kistep 연봉", "kistep"], ["SRT", "srail"], ["서울지하철 연봉", "seoul-metro"]]) expect(searchEntries(query, 3)[0]?.href, query).toBe(`/public-institutions/${slug}`);
  });
});

describe("이 기관만의 숫자", () => {
  const notable = PUBLIC_INSTITUTIONS.map((item) => ({ item, facts: publicInstitutionNotable(item) }));

  it("쪽마다 셋이고, 빈 값이 없고, 164쪽의 문장이 서로 다르다", () => {
    const seen = new Map<string, string>();
    for (const { item, facts } of notable) {
      expect(facts, item.name).toHaveLength(3);
      expect(new Set(facts.map((fact) => fact.id)).size, item.name).toBe(3);
      const all = facts.map((fact) => `${fact.figure} ${fact.text} ${fact.rank}`).join(" ");
      expect(all, item.name).not.toMatch(/undefined|NaN|Infinity|null|-만원|\(\)/);
      expect(seen.get(all), item.name).toBeUndefined();
      seen.set(all, item.name);
    }
    // 고른 항목의 짝도 쪽마다 다르다 — 한 짝이 열다섯 쪽을 넘지 않는다
    const sets = new Map<string, number>();
    for (const { facts } of notable) { const key = facts.map((fact) => fact.id).sort().join("+"); sets.set(key, (sets.get(key) ?? 0) + 1); }
    expect(sets.size).toBeGreaterThan(50);
    expect(Math.max(...sets.values())).toBeLessThanOrEqual(15);
  });

  it("비율과 순위는 공시 값에서 그대로 나온다", () => {
    const of = (slug: string) => notable.find((row) => row.item.slug === slug)!;
    const reb = of("reb");
    // 공무직 8,686만원 ÷ 정규직 9,360만원 = 92.8%, 값이 있는 117곳 가운데 두 번째로 높다
    const shares = PUBLIC_INSTITUTIONS.filter((item) => item.kind !== 3 && item.contract).map((item) => item.contract![0] / item.average[0]).sort((a, b) => b - a);
    expect(shares).toHaveLength(117);
    expect(shares.indexOf(reb.item.contract![0] / reb.item.average[0])).toBe(1);
    expect(reb.facts[0]).toMatchObject({ id: "contract", figure: "93%", rank: "117곳 가운데 2번째로 정규직에 가깝습니다." });
    // 지방공기업은 지방공기업끼리 견준다
    expect(of("seoul-metro").facts[0]).toMatchObject({ id: "size", figure: "16,882명", rank: "34곳 가운데 가장 큽니다." });
    expect([notableGroup(reb.item), notableGroup(of("seoul-metro").item)]).toEqual(["공공기관 130곳", "지방공기업 34곳"]);
  });
});

describe("화면", () => {
  it.each(["kr", "ncc", "seoul-metro", "reb"])("%s: 공시 금액, 출처, 광고 자리가 상장사 쪽과 같은 순서", async (slug) => {
    const { item, text } = texts.find((entry) => entry.item.slug === slug)!;
    const html = await render(slug);
    expect(html).toContain(`<h1`);
    expect(html).toContain(money(item.entry![0]));
    expect(html).toContain(text.lead);
    for (const fact of publicInstitutionNotable(item)) expect(html).toContain(fact.text);
    // 이어서 보기는 마지막 광고 아래에 있다
    expect(html.indexOf('data-msy-module="institution-more"')).toBeGreaterThan(html.lastIndexOf("data-test-ad="));
    expect(html).toContain(item.apbaId ? `apbaId=${item.apbaId}` : "cleaneye.go.kr");
    expect([...html.matchAll(/data-test-ad="([^"]+)"/g)].map((match) => match[1])).toEqual(["calc-result", "guide-mid", "home-top", "in-article", "coupang"]);
    expect(html.match(/<h1/g)).toHaveLength(1);
  });

  it("세운 지 얼마 안 된 곳은 값이 있는 해까지만 적는다", async () => {
    const [sports, cheonan] = [await render("kospole"), await render("cheonan-uc")];
    expect(sports).toContain("2025년에 세워져 그 전 해의 값은 없습니다.");
    expect(sports).not.toMatch(/>2024<|[^\d,]0만원|5년 동안/);
    expect(cheonan).toContain("3년 동안 얼마나 달라졌나요?");
    expect(cheonan).toContain("신입 초봉은 2023년 3,647만원에서");
    expect(cheonan).not.toContain(">2022<");
  });

  it("성과상여금이 없는 곳에는 '그중 성과급' 칸을 그리지 않고, 어느 쪽에도 0만원이 없다", async () => {
    expect(await render("knuh")).not.toContain("그중 성과급");
    expect(await render("reb")).toContain("그중 성과급");
    for (const { slug } of PUBLIC_INSTITUTIONS) expect((await render(slug)).replace(/<script[\s\S]*?<\/script>/g, ""), slug).not.toMatch(/(?<![\d,.])0만원/);
  }, 60_000);

  it("순위표의 이름이 기관별 쪽으로 이어진다", () => {
    const linked = publicPayRows.filter((row) => row[7]?.startsWith("/public-institutions/"));
    expect(linked).toHaveLength(164);
  });
});
