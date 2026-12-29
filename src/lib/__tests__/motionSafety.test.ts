// 움직임 효과(2026-12-25, 26)가 광고를 건드리지 않는지 지킨다: 움직이는 것 안에 광고가 없고, 효과는 자리를 차지하지 않는다.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";
import { describe, expect, it, vi } from "vitest";
import { siteCss } from "./siteCss";

vi.mock("@/components/AdPlacement", () => ({ InArticleAd: () => null }));
import SalaryResultCard from "@/components/SalaryResultCard";

const read = (path: string) => readFileSync(path, "utf8").replace(/\r\n/g, "\n");
const css = siteCss;
const files = readdirSync("src", { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".tsx") && !f.includes("__tests__"));
const AD = /<(?:\w*Ad|\w*AdSlot|AdUnit|CoupangBanner\w*|ins)\b/;
/** 광고를 그리는(또는 안에 품는) 컴포넌트 이름 */
const AD_TAG = /^(?:\w*Ad|\w*AdSlot|AdUnit|PageFooterAds|CoupangBanner\w*|AffiliateSlot|OfferSlot|NextActions|ResultNextLinks|SalaryResultCard|ins)$/;

describe("움직임 효과", () => {
  it("떠오르는 목록(ms-rise-list)을 쓰는 파일에는 광고 자리가 없고, 움직임은 공통 엔진이 맡는다", () => {
    const users = files.filter((f) => read(join("src", f)).includes("ms-rise-list"));
    expect(users.length).toBeGreaterThanOrEqual(12);
    for (const f of users) expect(read(join("src", f)), f).not.toMatch(AD);
    expect(read("src/lib/motion/reveal.ts")).toContain(".ms-rise-list>*");
    // CSS 에 따로 움직임을 두면 엔진과 겹쳐 두 번 움직인다
    expect(css).not.toMatch(/\.ms-rise-list[^{]*\{[^}]*animation/);
  });

  it("움직임 표시(data-ms-*, ms-meter)를 단 요소 안에는 광고가 없다", () => {
    const wrong: string[] = [];
    let marked = 0;
    for (const f of files) {
      const text = read(join("src", f));
      if (!text.includes("data-ms-")) continue;
      const source = ts.createSourceFile(f, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
      const adsIn = (node: ts.Node): string[] => {
        const found: string[] = [];
        const seek = (child: ts.Node) => {
          if ((ts.isJsxSelfClosingElement(child) || ts.isJsxOpeningElement(child)) && AD_TAG.test(child.tagName.getText(source))) found.push(child.tagName.getText(source));
          ts.forEachChild(child, seek);
        };
        ts.forEachChild(node, seek);
        return found;
      };
      const visit = (node: ts.Node) => {
        const opening = ts.isJsxElement(node) ? node.openingElement : ts.isJsxSelfClosingElement(node) ? node : null;
        if (opening && /\bdata-ms-(?:enter|reveal|bar|draw|count|cascade)\b/.test(opening.attributes.getText(source))) {
          marked++;
          const ads = [...(AD_TAG.test(opening.tagName.getText(source)) ? [opening.tagName.getText(source)] : []), ...adsIn(node)];
          if (ads.length) wrong.push(`${f}: <${opening.tagName.getText(source)}> 안의 ${ads.join(", ")}`);
        }
        ts.forEachChild(node, visit);
      };
      visit(source);
    }
    expect(marked).toBeGreaterThan(20);
    expect(wrong).toEqual([]);
  });

  it("키프레임은 투명도·이동·크기·자르기·배경 자리·색(바탕색, --ms-lit)만 바꾸고 끝난 뒤 변형을 남기지 않는다", () => {
    const frames = [...css.matchAll(/@keyframes ((?:ms|share|page|search)-[\w-]+) \{(.+)\}\n/g)];
    expect(frames.length).toBeGreaterThanOrEqual(10);
    for (const [, name, body] of frames) {
      const props = [...body.matchAll(/([a-z-]+):/g)].map((m) => m[1]);
      expect(props.filter((prop) => !/^(?:opacity|transform|translate|scale|clip-path|background-(?:color|image|position|size|repeat)|--ms-lit)$/.test(prop)), name).toEqual([]);
      // 개별 속성(translate·scale)으로 움직인 것은 none 으로 끝나 fixed 자식의 기준 상자를 남기지 않는다
      if (/translate:|scale:/.test(body)) expect(body, name).toMatch(/to \{[^}]*(?:translate|scale): none/);
    }
    const rules = css.match(/animation(?:-fill-mode)?:[^;}]+/g) ?? [];
    expect(rules.length).toBeGreaterThanOrEqual(10);
    for (const rule of rules) expect(rule).not.toMatch(/\b(?:both|forwards)\b/);
    // 끝없이 도는 것은 불러오는 동안의 자리표시뿐이다
    expect(rules.filter((rule) => rule.includes("infinite")).every((rule) => rule.includes("shimmer"))).toBe(true);
  });

  it("공제 비율 막대는 절대 위치라 결과 카드 높이가 그대로고, 몫의 합은 1 이다", () => {
    const props = { monthlyNet: 2_900_000, totalDeduction: 400_000, breakdown: { pension: 150_000, health: 110_000, longTermCare: 15_000, employment: 27_000, incomeTax: 89_000, localTax: 9_000 } };
    const html = renderToStaticMarkup(createElement(SalaryResultCard, props));
    // 글자의 조상에 ::after 를 두면 CI 대비 검사가 판정하지 못한다 → 진짜 요소로 그리고 줄의 아래에 붙인다
    expect(css).not.toContain(".ms-share-row");
    expect(html.match(/<dd aria-hidden="true" class="absolute inset-x-0 bottom-0"><span aria-hidden="true" class="ms-meter h-1">/g)).toHaveLength(5);
    const shares = (text: string) => [...text.matchAll(/class="ms-fill" data-ms-bar="" style="background:var\(--pay-\w+\);--v:([\d.]+)"/g)].map((m) => Number(m[1]));
    expect(shares(html)).toHaveLength(5);
    expect(shares(html).reduce((a, b) => a + b, 0)).toBeCloseTo(1, 2);
    // 위의 나눈 막대: 실수령부터 세금까지 다섯 몫이 이어져 끝까지 찬다
    const cuts = [...html.matchAll(/--from:([\d.]+);--v:([\d.]+);--ms-i:(\d)/g)].map((m) => m.slice(1).map(Number));
    expect(cuts.map((cut) => cut[2])).toEqual([0, 1, 2, 3, 4]);
    cuts.slice(1).forEach((cut, i) => expect(cut[0]).toBe(cuts[i][1]));
    expect(cuts.at(-1)![1]).toBe(1);
    const zero = renderToStaticMarkup(createElement(SalaryResultCard, { ...props, totalDeduction: 0 }));
    expect(shares(zero)).toEqual([0, 0, 0, 0, 0]);
  });

  it("구르는 숫자는 서버 HTML 에 마지막 값으로 들어 있다(0 이나 빈칸이 아니다)", () => {
    const props = { monthlyNet: 2_900_000, totalDeduction: 400_000, breakdown: { pension: 150_000, health: 110_000, longTermCare: 15_000, employment: 27_000, incomeTax: 89_000, localTax: 9_000 } };
    for (const stale of [undefined, false, true]) {
      const html = renderToStaticMarkup(createElement(SalaryResultCard, { ...props, stale }));
      expect(html).toContain('<span data-ms-number="">2,900,000</span>');
      expect(html).toContain('-<span data-ms-number="">400,000</span>원');
      expect(html).toContain('aria-label="예상 월 실수령액 2,900,000원"'); // 낭독은 제목의 마지막 값이 맡는다
    }
  });
});
