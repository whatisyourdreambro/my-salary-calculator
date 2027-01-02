// 공기업·공공기관 연봉 순위(/public-institutions)의 광고 네 자리 — 운영자 허락 2027-01-01 '순위 쪽에 광고 넣기' (docs/ad-experiments.md 같은 날 절)
// - 짝이 되는 대기업 순위(/salary-db/ranking)와 같은 종류·같은 차례·한 번씩. 이 쪽에는 그 밖의 광고가 없다.
// - 첫 광고는 답(첫 문장과 공기업 다섯 곳) 다음이다. 광고끼리 잇지 않고, 광고 앞뒤에는 누를 것이 아니라 글이 온다.
//   거리는 브라우저로 재고(기록은 위 문서), 여기서는 차례와 사이에 있는 글만 지킨다.
// - 광고를 감싼 칸은 가만히 있다: 움직임·고정·자르기 없음. 첫 광고의 칸만 회사 쪽 상단 광고(K1)와 같은 높이를 비워 둔다.
import { readFileSync } from "node:fs";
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
  return Object.fromEntries(
    ["HomeTopAd", "CalcResultAd", "ResultAd", "GuideMidAd", "SidebarAd", "InArticleAd", "MultiplexAd", "Display2Ad", "CompanyTopAd"].map((name) => [name, ad(name)]),
  );
});
vi.mock("@/components/CoupangBanner", () => ({ default: () => createElement("ins", { "data-ad": "CoupangBanner" }) }));

import PublicInstitutionsPage from "@/app/public-institutions/page";
import RankingPage from "@/app/salary-db/ranking/page";
import { formatManwonKorean } from "@/lib/manwonFormat";
import { publicCorporations, publicPayRows } from "@/lib/publicPayRows";
import { parseHtml, parseSelector, querySelectorAll } from "../../../scripts/verify-autoads-paths.mjs";

const visible = (html: string) => html.replace(/<script\b[\s\S]*?<\/script>/g, "");
const plain = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const adsOf = (html: string) => [...html.matchAll(/data-ad="([^"]+)"/g)].map((m) => m[1]);
const AD = /<ins data-ad="[^"]+"><\/ins>/;
/** 누를 것 — 링크·단추·접힌 칸의 머리·입력 칸 */
const CONTROL = /<(?:a|button|summary|input|select|textarea)\b/g;

const html = visible(renderToStaticMarkup(createElement(PublicInstitutionsPage)));
const at = (text: string) => {
  const index = html.indexOf(text);
  expect(index, text).toBeGreaterThan(-1);
  return index;
};
const adAt = (name: string) => at(`data-ad="${name}"`);
const asides = [...html.matchAll(/<aside\b([^>]*)>([\s\S]*?)<\/aside>/g)].filter((m) => AD.test(m[2]));

describe("광고의 종류와 차례", () => {
  it("대기업 순위와 같은 네 광고가 같은 차례로 한 번씩 있다", () => {
    const sibling = adsOf(renderToStaticMarkup(createElement(RankingPage)));
    expect(sibling).toEqual(["HomeTopAd", "InArticleAd", "CalcResultAd", "GuideMidAd"]);
    expect(adsOf(html)).toEqual(sibling);
  });

  it("첫 광고는 제목·첫 문장·공기업 다섯 곳 다음, 순위표와 고르는 단추보다 앞이다", () => {
    const first = adAt("HomeTopAd");
    for (const before of ["<h1", "speakable-summary", 'aria-labelledby="top-corporations"']) expect(at(before), before).toBeLessThan(first);
    for (const after of ['id="ranking-heading"', 'aria-label="기관 유형"', 'type="search"']) expect(at(after), after).toBeGreaterThan(first);
  });

  it("둘째는 순위표와 읽는 법 다음, 셋째는 계산기의 결과와 기준 설명 다음, 넷째는 '확인할 네 가지' 다음이다", () => {
    expect(adAt("InArticleAd")).toBeGreaterThan(at("더 보기 (50/"));
    expect(adAt("InArticleAd")).toBeGreaterThan(at("잘못 신고됐을 수 있어 비웠습니다"));
    expect(adAt("InArticleAd")).toBeLessThan(at('id="kind-heading"'));
    expect(adAt("CalcResultAd")).toBeGreaterThan(at('data-testid="public-salary-net-0"'));
    expect(adAt("CalcResultAd")).toBeGreaterThan(at("새로고침하면 입력은 초기화됩니다"));
    expect(adAt("CalcResultAd")).toBeLessThan(at('id="official-sources-heading"'));
    expect(adAt("GuideMidAd")).toBeGreaterThan(at("서로 다른 공시를 한 순위로 합치기 전에"));
  });

  it("마지막 광고 아래에 질문답·자료·이어서 볼 쪽이 있다 — 새 글과 링크의 자리", () => {
    for (const after of ['id="public-faq-heading"', 'id="public-references-heading"', 'data-msy-module="topic-next-steps"']) {
      expect(at(after), after).toBeGreaterThan(adAt("GuideMidAd"));
    }
  });
});

describe("광고의 이웃", () => {
  it("두 광고 사이에는 늘 글이 있다(가장 가까운 두 곳도 300자 이상)", () => {
    const between = html.split(AD).slice(1, -1);
    expect(between).toHaveLength(3);
    for (const part of between) expect(plain(part).length).toBeGreaterThan(300);
  });

  it("광고 바로 앞과 뒤에는 누를 것이 아니라 글이 온다 — 앞은 30자 이상, 뒤는 제목 하나 이상", () => {
    const parts = html.split(AD);
    for (const [i, name] of ["HomeTopAd", "InArticleAd", "CalcResultAd", "GuideMidAd"].entries()) {
      const before = parts[i];
      const last = [...before.matchAll(CONTROL)].at(-1)!.index;
      // 마지막으로 누를 것이 닫힌 뒤부터 광고까지의 글
      expect(plain(before.slice(before.indexOf("</", last))).length, `${name} 앞`).toBeGreaterThan(30);
      const next = parts[i + 1].search(CONTROL);
      expect(plain(parts[i + 1].slice(0, next)).length, `${name} 뒤`).toBeGreaterThanOrEqual(8);
    }
  });

  it("공무원·사학연금을 고르면 생기는 링크도 기준 설명 위에 있다(광고에 붙지 않게)", () => {
    const source = readFileSync("src/app/public-institutions/PublicInstitutionSalaryClient.tsx", "utf8");
    expect(source.indexOf('pensionSystem === "other" && <Link')).toBeGreaterThan(-1);
    expect(source.indexOf('pensionSystem === "other" && <Link')).toBeLessThan(source.indexOf("일반 근로자 공제 모형과"));
  });
});

describe("광고를 감싼 칸", () => {
  it("광고마다 이름표가 달린 aside 하나이고 안에는 광고 하나뿐이다", () => {
    expect(asides).toHaveLength(4);
    for (const [, attrs, inner] of asides) {
      expect(attrs).toContain('aria-label="광고"');
      expect(attrs).toMatch(/data-msy-ad="public-[a-z]+"/);
      expect(inner).toMatch(new RegExp(`^${AD.source}$`));
    }
  });

  it("움직이거나 고정되거나 자르지 않고, 위아래 간격은 40px 이상이다", () => {
    for (const [, attrs] of asides) {
      const classes = /class="([^"]*)"/.exec(attrs)![1].split(" ");
      expect(attrs).not.toMatch(/data-ms-|style=/);
      expect(classes.filter((name) => /sticky|fixed|absolute|overflow|animate|transition|transform|opacity|order-/.test(name))).toEqual([]);
      const gap = (side: string) => Number(classes.find((name) => new RegExp(`^m(?:y|${side})-\\d+$`).test(name))?.split("-")[1] ?? 0) * 4;
      expect(gap("b"), attrs).toBeGreaterThanOrEqual(40);
      // 둘째 광고의 위 간격은 앞 구역(순위표)의 아래 여백이 맡는다
      if (!attrs.includes("public-table")) expect(gap("t"), attrs).toBeGreaterThanOrEqual(40);
    }
    expect(html).toContain('<section aria-labelledby="ranking-heading" class="mb-10">');
  });

  it("첫 광고의 칸은 회사 쪽 상단 광고(K1)와 같은 높이를 비워 둔다", () => {
    const reserve = "min-h-[344px] lg:min-h-[324px]";
    expect(readFileSync("src/app/salary-db/[id]/page.tsx", "utf8")).toContain(reserve);
    expect(asides[0][1]).toContain(reserve);
  });

  it("첫 광고 바로 위의 다섯 곳은 머리의 움직임에서 빠져 있다", () => {
    expect(html).toContain('<header data-ms-enter="each" class="wage-head">');
    expect(html).toContain('<div class="wage-top mt-5 max-w-3xl">');
    expect(readFileSync("src/components/stats/looks.css", "utf8")).toContain(".wage-top { animation: none; }");
  });
});

describe("자동광고가 배운 자리", () => {
  // 자동광고는 자리를 '클래스 경로의 몇 번째'로 적는다(scripts/autoads-placements.snapshot.json). 광고 네 자리를 넣으며 더한 글이 종전 글의 순번을 밀면
  // 유형별 평균 아래의 자리가 순위표의 고르는 단추 바로 위로 옮겨 온다.
  it.each([
    ["순위표", 'id="ranking-heading"', 'aria-label="기관 유형"'],
    ["원문 안내", 'id="official-sources-heading"', "<a "],
  ])("%s 제목 아래에 더한 안내는 종전 문단과 같은 클래스(text-sm)를 쓰지 않는다", (_, from, to) => {
    const added = html.slice(at(from), html.indexOf(to, at(from)));
    expect(added).toMatch(/<p class="[^"]*text-muted-foreground/);
    expect(added).not.toMatch(/class="(?:[^"]* )?text-sm[ "]/);
    // 견주는 종전 문단(유형별 평균 아래)은 그 클래스 그대로다
    expect(html.slice(at('id="kind-heading"'))).toContain('<p class="mt-3 text-sm leading-7 text-muted-foreground">기관마다 한 표씩');
  });

  // 저장소의 경로 함수(verify-autoads-paths.mjs)로 앞 판(b9f3973e4)의 자리를 지금 쪽에서 다시 찾는다: 'n 번째'가 가리키는 구역이 그대로여야 한다
  type Node = { attrs: Record<string, string>; parent: Node | null };
  const dom = parseHtml(html);
  const answered = (selector: string) => (querySelectorAll(dom, parseSelector(selector)!) as Node[]).map((element) => {
    for (let node: Node | null = element; node; node = node.parent) if (node.attrs?.["aria-labelledby"]) return node.attrs["aria-labelledby"];
    return "";
  });

  it("같은 경로의 몇 번째 자리가 앞 판과 같은 구역이다", () => {
    expect(answered("SECTION>P.text-sm.text-muted-foreground")).toEqual(["kind-heading", "calculator-heading", "calculator-heading", "reading-disclosure-heading"]);
    expect(answered("SECTION>DIV.grid")).toEqual(["kind-heading", "calculator-heading", "official-sources-heading", "reading-disclosure-heading"]);
    expect(answered("SECTION>DIV").slice(0, 3)).toEqual(["ranking-heading", "kind-heading", "calculator-heading"]);
    expect(answered("DIV.mx-auto>SECTION").slice(0, 3)).toEqual(["ranking-heading", "kind-heading", "calculator-heading"]);
  });

  it("머리의 배지는 휴대폰에서 숨기되 클래스를 지우지 않는다", () => {
    expect(answered("HEADER>P.inline-flex.items-center.rounded-full.bg-accent.text-sm.font-semibold.text-accent-foreground")).toHaveLength(1);
    expect(html).toMatch(/<p class="mb-3 inline-flex [^"]*max-sm:hidden">/);
  });
});

describe("첫 화면의 답 — 공기업 다섯 곳", () => {
  const table = /<table aria-labelledby="top-corporations"[\s\S]*?<\/table>/.exec(html)![0];
  const rows = [...table.slice(table.indexOf("<tbody")).matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g)].map((row) => [...row[1].matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/g)].map((cell) => plain(cell[1])));

  it("자료의 공기업을 신입 초봉이 높은 순서로 다섯 곳, 금액도 순위표와 같다", () => {
    const expected = publicPayRows.filter((row) => row[1] === 0).sort((a, b) => b[3]! - a[3]!).slice(0, 5);
    expect(publicCorporations).toHaveLength(30);
    expect(rows).toEqual(expected.map((row, i) => [String(i + 1), row[0], formatManwonKorean(row[3]!), formatManwonKorean(row[5])]));
  });

  it("다섯 곳 아래의 글은 어느 화면에서나 세 줄이라 마지막 링크와 첫 광고가 120px 넘게 떨어져 있다", () => {
    expect(html).toMatch(/<p class="wage-note mt-3 text-sm leading-6 [^"]*">알리오/);
    expect(readFileSync("src/components/stats/looks.css", "utf8")).toContain(".wage-note { max-width: 22.5rem; }");
  });

  it("'신입 초봉에는 성과급이 빠져 있다'는 말이 다섯 곳의 자료와 맞는다", () => {
    expect(plain(html)).toContain("신입 초봉은 대졸 사무직 기준이고 성과급이 빠져 있습니다. 평균연봉에는 들어 있습니다.");
    expect(publicCorporations.slice(0, 5).map((row) => row[8])).toEqual([0, 0, 0, 0, 0]);
  });

  it("쪽이 있는 기관은 그 쪽으로, 순위 보기는 아래 표의 제목으로 간다", () => {
    const linked = publicCorporations.slice(0, 5).flatMap((row) => (row[7] ? [row[7]] : []));
    expect(linked.length).toBeGreaterThanOrEqual(4);
    for (const href of linked) expect(table).toContain(`href="${href}"`);
    expect(html).toContain('<a href="#ranking-heading"');
    expect(html).toContain('<h2 id="ranking-heading"');
  });
});
