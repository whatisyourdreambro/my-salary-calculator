// /salary-db/ranking 검색 설명(meta description)이 표에 실제로 있는 회사만 든다 — 2026-11-15 app-data-pages-b04-F01.
// 종전 설명은 '삼성전자, SK하이닉스, 네이버, 카카오 등'이었지만 이 페이지의 정렬로 삼성전자 264위·네이버 53위·카카오 163위라
// TOP 30 표에 없었다. 설명은 표와 같은 모듈 스코프 순위에서 만든다.
// 2026-12-26: 표가 시니어 총보상 추정 30곳에서 직원 1,000명 이상 공시기업의 평균연봉 100곳(본 쪽 30곳)으로 바뀌어 제목·설명·ItemList 의
// 기대값도 바꿨다. 지키는 것은 같다 — 설명·표·구조화 데이터가 한 순위에서 나온다. 새 표의 자세한 시험은 y27RankingPages.test.ts.
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

const { stub } = vi.hoisted(() => ({ stub: () => null }));
vi.mock("@/components/AdPlacement", () => ({
  HomeTopAd: stub,
  CalcResultAd: stub,
  GuideMidAd: stub,
  InArticleAd: stub,
}));
vi.mock("@/components/AppLink", () => ({
  default: ({ children, ...props }: { children: ReactNode }) => createElement("a", props, children),
}));

import RankingPage, { metadata } from "@/app/salary-db/ranking/page";

const TOP_N = 30;
const html = renderToStaticMarkup(createElement(RankingPage));
const tbody = html.slice(html.indexOf("<tbody>"), html.indexOf("</tbody>"));
const tableHrefs = [...tbody.matchAll(/href="(\/salary-db\/[^"]+)"/g)].map((m) => m[1]);
const itemList = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
  .map((m) => JSON.parse(m[1]))
  .find((ld) => ld["@type"] === "ItemList") as { itemListElement: Array<{ name: string; url: string }> };
const listNames = itemList.itemListElement.map((e) => e.name);
const description = String(metadata.description);

describe("/salary-db/ranking 메타 설명 — 표의 실제 순위", () => {
  it("표는 30행이고 ItemList(100곳)의 앞부분과 같은 순서다", () => {
    expect(tableHrefs).toHaveLength(TOP_N);
    expect(listNames).toHaveLength(100);
    expect(itemList.itemListElement.slice(0, TOP_N).map((e) => e.url.replace("https://www.moneysalary.com", ""))).toEqual(tableHrefs);
  });

  it("설명이 드는 회사는 1~3위 그대로다", () => {
    const named = /평균연봉은 (.+?) 순입니다\./.exec(description)![1].split(", ").map((part) => part.replace(/ \d.*$/, ""));
    expect(named).toEqual(listNames.slice(0, 3));
  });

  it("표 밖 회사를 설명·키워드에 들지 않는다", () => {
    for (const name of ["삼성전자", "네이버", "카카오", "현대자동차"]) {
      if (!listNames.slice(0, 3).includes(name)) expect(description).not.toContain(name);
    }
    expect(metadata.keywords).not.toContain("삼성전자 연봉");
    expect(metadata.keywords).toContain("SK하이닉스 연봉");
    expect(listNames.slice(0, TOP_N)).toContain("SK하이닉스");
  });

  it("제목은 '대기업 연봉 순위'로 시작한다", () => {
    const title = metadata.title as string | { absolute: string };
    expect(typeof title === "string" ? title : title.absolute).toMatch(/^대기업 연봉 순위 20\d\d — 평균연봉 공시 TOP 100과 신입 초봉 \|/);
  });
});
