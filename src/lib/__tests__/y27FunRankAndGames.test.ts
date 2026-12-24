// 연봉 순위 두 쪽의 국세청 통계, 광고를 감싼 움직임, 플렉스 예산 막대, 로또 배경 가드 (2026-12-25 전수 읽기, fun-02)
import { readFileSync } from "node:fs";
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";
import { describe, expect, it, vi } from "vitest";

const location = vi.hoisted(() => ({ pathname: "/fun/rank" }));
const stub = vi.hoisted(() => () => null);
vi.mock("next/navigation", () => ({ usePathname: () => location.pathname }));
vi.mock("@/components/AppLink", () => ({ default: ({ children }: { children: ReactNode }) => createElement("a", null, children) }));
vi.mock("@/components/AdPlacement", () => {
  const ad = (name: string) => function InertAd() { return createElement("div", { "data-ad": name }); };
  return { CalcResultAd: ad("result"), HomeTopAd: ad("home"), InArticleAd: ad("article") };
});
vi.mock("@/components/CoupangBanner", () => ({ default: () => createElement("div", { "data-ad": "coupang" }) }));
vi.mock("@/components/AutoBreadcrumb", () => ({ default: stub }));
vi.mock("@/components/AutoShareSection", () => ({ default: stub }));
vi.mock("@/components/PageFooterAds", () => ({ default: stub }));
vi.mock("@/components/ToolExplainerSection", () => ({ default: stub }));
vi.mock("@/components/ResultSharePanel", () => ({ default: stub }));

import FunLayout from "@/app/fun/layout";
import { metadata as rankMetadata } from "@/app/fun/rank/page";
import { metadata as salaryRankMetadata } from "@/app/fun/salary-rank/page";
import SpendingTestPage from "@/app/fun/spending-test/page";
import LottoPage from "@/app/lotto/page";
import { OFFICIAL_WAGE_STATS } from "@/data/officialWageStats";

const read = (file: string) => readFileSync(file, "utf8").replace(/\r\n/g, "\n");
const layoutHtml = (pathname: string) => {
  location.pathname = pathname;
  return renderToStaticMarkup(createElement(FunLayout, null, createElement("h1", null, "본문")));
};

describe("국세청 통계로 본 연봉 위치", () => {
  it.each(["/fun/rank", "/fun/salary-rank"])("%s 의 마지막 광고 아래에 한 번 나온다", (pathname) => {
    const html = layoutHtml(pathname);
    const section = html.indexOf('data-msy-module="official-wage-stats"');
    expect(section).toBeGreaterThan(html.lastIndexOf("data-ad="));
    expect(html.lastIndexOf("data-ad=")).toBeGreaterThan(-1);
    expect(html.split('data-msy-module="official-wage-stats"')).toHaveLength(2);
  });

  it("다른 재미 쪽에는 나오지 않는다", () => {
    for (const pathname of ["/fun", "/fun/tetris", "/fun/salary-slip"]) expect(layoutHtml(pathname)).not.toContain("국세청");
  });

  it("표의 금액은 자료 파일과 같고, 상위 50% 대신 중위로 한 번만 적는다", () => {
    const rows = [...layoutHtml("/fun/rank").matchAll(/<th scope="row"[^>]*>([^<]+)<\/th><td[^>]*>([^<]+)<\/td>/g)].map((m) => [m[1], m[2]]);
    const { points, medianManwon, meanManwon, over100m, year, filersManPeople } = OFFICIAL_WAGE_STATS;
    const won = (n: number) => `${n.toLocaleString("ko-KR")}만원`;
    expect(rows).toEqual([
      ...points.filter(([top]) => top !== 50).map(([top, value]) => [`상위 ${top}%`, won(value)]),
      ["중위(한가운데)", won(medianManwon)],
      ["평균", won(meanManwon)],
      ["1억원 넘는 사람", `${over100m.manPeople}만 명(${over100m.sharePercent}%)`],
    ]);
    expect(rows).toHaveLength(7);
    const text = layoutHtml("/fun/rank").replace(/<[^>]+>/g, "");
    expect(text).toContain(`${year}년에 번 근로소득을 신고한 ${filersManPeople.toLocaleString("ko-KR")}만 명`);
    expect(text).toContain("공식 순위가 아니라 머니샐러리의 자체 참고표");
  });

  it("보도에 정의가 없는 백분위 금액을 '1% 묶음의 평균'이라고 단정하지 않는다", () => {
    const text = layoutHtml("/fun/rank").replace(/<[^>]+>/g, "");
    expect(text).not.toContain("1% 묶음");
    expect(text).toContain(`1억원 넘는 사람만 ${OFFICIAL_WAGE_STATS.over100m.sharePercent}%`);
  });

  it("자료 파일의 출처를 바꾸면 화면의 출처 링크도 같이 바꾼다", () => {
    const data = read("src/data/officialWageStats.ts");
    for (const url of ["https://www.sedaily.com/article/20009950", "https://news.nate.com/view/20251223n01601", "https://v.daum.net/v/20260219162104854"]) {
      expect(data).toContain(url);
      expect(layoutHtml("/fun/rank")).toContain(`href="${url}"`);
    }
  });

  it("검색 설명은 비교용 공식 통계가 있다고만 말하고 계산기 결과를 공식 순위라고 하지 않는다", () => {
    for (const metadata of [rankMetadata, salaryRankMetadata]) {
      expect(metadata.description).toContain(`국세청 ${OFFICIAL_WAGE_STATS.year}년 귀속 통계`);
      expect(metadata.description).toMatch(/공식 전국 (?:순위|백분위)가 아니며/);
    }
  });
});

/** 광고 태그를 감싼 motion 요소의 initial 값(글자)을 모은다 */
function motionAroundAds(file: string) {
  const ast = ts.createSourceFile(file, read(file), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const found: string[] = [];
  let ads = 0;
  const visit = (node: ts.Node, wrappers: string[]) => {
    if (ts.isJsxSelfClosingElement(node) && node.tagName.getText(ast) === "InArticleAd") { ads++; found.push(...wrappers); }
    let next = wrappers;
    if (ts.isJsxElement(node) && node.openingElement.tagName.getText(ast).startsWith("motion.")) {
      const initial = node.openingElement.attributes.properties.find((p) => ts.isJsxAttribute(p) && p.name.getText(ast) === "initial");
      next = [...wrappers, initial && ts.isJsxAttribute(initial) ? initial.initializer?.getText(ast) ?? "" : "없음"];
    }
    ts.forEachChild(node, (child) => visit(child, next));
  };
  visit(ast, []);
  return { ads, found };
}

describe("결과 광고를 감싼 상자는 투명·축소로 시작하지 않는다 (BRAND-15)", () => {
  it.each([
    "src/app/fun/meme-coin/page.tsx",
    "src/app/fun/rank/RankClient.tsx",
    "src/app/fun/reincarnation/page.tsx",
    "src/app/fun/rich-dna-test/RichDNAClient.tsx",
    "src/app/fun/salary-slip/page.tsx",
    "src/app/fun/spending-test/page.tsx",
  ])("%s", (file) => {
    expect(motionAroundAds(file)).toEqual({ ads: 1, found: ["{false}"] });
  });

  it("소비 성향 첫 질문은 서버 HTML 에서 바로 보인다", () => {
    const html = renderToStaticMarkup(createElement(SpendingTestPage));
    expect(html).toContain("월급날, 가장 먼저 하는 일은?");
    expect(html).not.toMatch(/opacity:\s*0(?:[;"}]|$)/);
  });
});

describe("/fun/what-to-buy 예산 막대", () => {
  const source = read("src/app/fun/what-to-buy/page.tsx");
  const code = source.slice(source.indexOf("const MIN_BUDGET"), source.indexOf("export default"));
  const { toBudget, toPosition } = new Function(
    `${ts.transpileModule(code, { compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.None } }).outputText}
    return { toBudget: positionToBudget, toPosition: budgetToPosition };`,
  )() as { toBudget: (p: number) => number; toPosition: (b: number) => number };

  it("천원에서 가장 비싼 예시까지 닿는다", () => {
    const prices = [...source.matchAll(/price: (\d+),/g)].map((m) => Number(m[1]));
    expect(toBudget(0)).toBe(1_000);
    expect(toBudget(150)).toBe(Math.max(...prices));
    expect(toBudget(toPosition(100_000))).toBeGreaterThanOrEqual(90_000);
  });

  it("한 칸마다 금액이 늘고, 화살표 키가 같은 칸에 갇히지 않는다", () => {
    for (let p = 0; p <= 150; p++) {
      expect(toPosition(toBudget(p)), `${p}`).toBe(p);
      if (p > 0) expect(toBudget(p)).toBeGreaterThan(toBudget(p - 1));
    }
  });
});

describe("/lotto", () => {
  it("서버와 브라우저가 같은 HTML 을 그린다(배경 장식에 난수 없음)", () => {
    const render = () => renderToStaticMarkup(createElement(LottoPage));
    expect(render()).toBe(render());
  });

  it("생성 전략은 생성기가 실제로 가진 세 가지뿐이다", () => {
    const options = [...read("src/app/lotto/page.tsx").matchAll(/<option value="(\w+)">/g)].map((m) => m[1]);
    const type = /export type GenerationStrategy =([\s\S]*?);/.exec(read("src/lib/lottoGenerator.ts"))![1];
    expect(options).toEqual([...type.matchAll(/"(\w+)"/g)].map((m) => m[1]));
  });
});
