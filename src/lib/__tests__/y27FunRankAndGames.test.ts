// 연봉 순위 두 쪽의 광고 아래 통계 표, 광고를 감싼 움직임, 플렉스 예산 막대, 로또 배경 가드 (2026-12-25 전수 읽기, fun-02)
import { readFileSync } from "node:fs";
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";
import { beforeAll, describe, expect, it, vi } from "vitest";

const location = vi.hoisted(() => ({ pathname: "/fun/rank" }));
const stub = vi.hoisted(() => () => null);
vi.mock("next/navigation", () => ({ usePathname: () => location.pathname }));
// 쪽마다 따로 불러오는 표도 그린다 — 불러오기가 끝난 뒤(beforeAll)에 렌더한다
vi.mock("next/dynamic", () => ({
  default: (load: () => Promise<{ default: (props: object) => ReactNode }>) => {
    let Loaded: ((props: object) => ReactNode) | null = null;
    void load().then((module) => { Loaded = module.default; });
    return function Dynamic(props: object) { return Loaded ? createElement(Loaded, props) : null; };
  },
}));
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

describe("연봉 순위·백분위 쪽의 광고 아래 통계", () => {
  beforeAll(async () => { await vi.dynamicImportSettled(); });

  it.each([
    ["/fun/rank", ["연봉 백분위표: 상위 0.1%~100% (2024년 귀속)", "상위 10%씩 나눈 평균 연봉 (2025년 귀속)"]],
    ["/fun/salary-rank", ["연봉 5,000만원, 1억원은 상위 몇 %?", "월급 300만원, 400만원, 500만원은 상위 몇 %?", "20대·30대·40대 상위 10%는 월 얼마?"]],
  ])("%s 의 표는 마지막 광고 아래에 한 번 나온다", (pathname, headings) => {
    const html = layoutHtml(pathname);
    expect(html.lastIndexOf("data-ad=")).toBeGreaterThan(-1);
    expect(html.split('data-msy-module="official-wage-stats"')).toHaveLength(2);
    for (const heading of headings) expect(html.indexOf(heading), heading).toBeGreaterThan(html.lastIndexOf("data-ad="));
    expect(html).toContain("2026-12-23 공개");
    expect(html).not.toMatch(/NaN|undefined|Infinity/);
  });

  it("두 쪽은 서로 다른 질문에 답한다 — 같은 제목이 없다", () => {
    const headings = (pathname: string) => [...layoutHtml(pathname).matchAll(/<h[23][^>]*>([^<]+)</g)].map((m) => m[1]).filter((t) => t !== "자주 묻는 질문" && !t.includes("해볼 만한"));
    const both = headings("/fun/rank").filter((t) => headings("/fun/salary-rank").includes(t));
    expect(both).toEqual([]);
  });

  it("다른 재미 쪽에는 나오지 않는다", () => {
    for (const pathname of ["/fun", "/fun/tetris", "/fun/salary-slip"]) expect(layoutHtml(pathname)).not.toContain("국세청");
  });

  it("마지막 광고까지의 순서는 종전과 같다", () => {
    for (const pathname of ["/fun/rank", "/fun/salary-rank"]) {
      expect([...layoutHtml(pathname).matchAll(/data-ad="([^"]+)"/g)].map((m) => m[1])).toEqual(["result", "coupang", "home"]);
    }
  });

  it("검색 설명은 국세청 통계임을 밝히고, 옛 자체 참고표를 말하지 않는다", () => {
    for (const metadata of [rankMetadata, salaryRankMetadata]) {
      expect(metadata.description).toContain(`국세청 ${OFFICIAL_WAGE_STATS.year}년 귀속`);
      expect(JSON.stringify(metadata)).not.toMatch(/자체 참고|시뮬레이터|공식 전국/);
    }
  });
});

/** 광고 태그를 감싼 motion 요소의 initial 값과, 등장 움직임이 있는 상자(play.module.css·data-ms-enter·animate-)를 모은다 */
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
    } else if (ts.isJsxElement(node) && /styles\.(?:next|prev|reveal|face|tile|unroll|stamp|print)\b|data-ms-enter|animate-/.test(node.openingElement.getText(ast))) next = [...wrappers, "등장 움직임"];
    ts.forEachChild(node, (child) => visit(child, next));
  };
  visit(ast, []);
  return { ads, found };
}

describe("결과 광고를 감싼 상자는 투명·축소로 시작하지 않는다 (BRAND-15)", () => {
  it.each([
    // 2026-12-27 framer-motion 을 걷어낸 쪽 — 감싼 상자에 움직임이 아예 없다
    ["src/app/fun/rich-dna-test/RichDNAClient.tsx", []],
    ["src/app/fun/spending-test/page.tsx", []],
    ["src/app/fun/financial-mbti/page.tsx", []],
    ["src/app/fun/iq-test/IQTestClient.tsx", []],
    ["src/app/fun/fortune/page.tsx", []],
    ["src/app/fun/reincarnation/page.tsx", []],
    ["src/app/fun/meme-coin/page.tsx", []],
    ["src/app/fun/escape-plan/page.tsx", []],
    ["src/components/WeekendDutyGame.tsx", []],
    ["src/components/RandomDrawGame.tsx", []],
    ["src/app/fun/salary-slip/page.tsx", []],
    ["src/app/fun/what-to-buy/page.tsx", []],
    ["src/app/fun/lunch-roulette/page.tsx", []],
    ["src/app/fun/salary-battle/SalaryBattleClient.tsx", []],
  ])("%s", (file, found) => {
    expect(motionAroundAds(file)).toEqual({ ads: 1, found });
    expect(read(file).includes("framer-motion")).toBe(found.length > 0);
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
