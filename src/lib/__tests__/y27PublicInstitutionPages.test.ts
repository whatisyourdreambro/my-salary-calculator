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
import { money, publicInstitutionPeers, publicInstitutionText } from "@/lib/publicInstitutionPages";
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
      expect(text.title.length, text.title).toBeLessThanOrEqual(45);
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

describe("화면", () => {
  it.each(["kr", "ncc", "seoul-metro", "reb"])("%s: 공시 금액, 출처, 광고 자리가 상장사 쪽과 같은 순서", async (slug) => {
    const { item, text } = texts.find((entry) => entry.item.slug === slug)!;
    const html = await render(slug);
    expect(html).toContain(`<h1`);
    expect(html).toContain(money(item.entry![0]));
    expect(html).toContain(text.lead);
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

  it("순위표의 이름이 기관별 쪽으로 이어진다", () => {
    const linked = publicPayRows.filter((row) => row[7]?.startsWith("/public-institutions/"));
    expect(linked).toHaveLength(164);
  });
});
