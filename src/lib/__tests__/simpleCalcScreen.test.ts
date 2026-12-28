// 간이 계산기 202종의 새 화면 (2026-12-27, 구역 D) — 막대 눈금, 결과 그림, 서버가 그린 첫 화면
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/calc/loan-monthly-payment", useSearchParams: () => new URLSearchParams() }));
vi.mock("@/components/AdPlacement", () => ({ CalcResultAd: () => createElement("div", { "data-ad": "result" }), GuideMidAd: () => createElement("div", { "data-ad": "mid" }), InArticleAd: () => createElement("div", { "data-ad": "article" }) }));

import SimpleCalculatorArticle, { SimpleCalculatorHeader } from "@/components/SimpleCalculatorArticle";
import SimpleCalculatorView from "@/components/SimpleCalculatorView";
import { isValidCalculationNumber } from "@/lib/calculationMeasurement";
import { allCalculators, defaultInputsOf, toClientCalculator } from "@/lib/simpleCalculators";
import { SITE_CONFIG } from "@/lib/seo";
import { fieldHint, fieldViews } from "@/lib/simpleCalculators/fieldView";
import { PICTURES, pictureOf, readPicture } from "@/lib/simpleCalculators/pictures";
import { pick, plot, rowsOf, under, unitOf, usesAnswer, type Scale } from "@/lib/simpleCalculators/pictureMath";
import type { CalculatorDef } from "@/lib/simpleCalculators/types";

let seed = 11;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
/** 예시 값의 0.55~1.5 배로 흔든 입력 */
function shaken(calc: CalculatorDef) {
  const inputs = defaultInputsOf(calc);
  for (const f of calc.fields) {
    if (f.choices) { inputs[f.name] = f.choices[Math.floor(random() * f.choices.length)].value; continue; }
    if (f.monthDay) { inputs[f.name] = 20270101 + Math.floor(random() * 28); continue; }
    let v = f.defaultValue * (0.55 + random() * 0.95);
    if (f.suffix === "원") v = Math.round(v / 100) * 100; else if (!/%/.test(f.suffix ?? "")) v = Math.round(v);
    inputs[f.name] = Math.min(f.max ?? Infinity, Math.max(f.min ?? -Infinity, v));
  }
  return inputs;
}

describe("입력 칸의 막대", () => {
  it("697개 칸 모두: 예시 값이 막대 안에 있고, 양 끝도 계산이 받는 값이며, 눈금이 너무 성기지 않다", () => {
    for (const calc of allCalculators) for (const f of fieldViews(calc)) {
      if (f.choices || f.monthDay) { // 단추로 고르는 칸과 날짜 칸에는 막대가 없다
        expect(f.scale, `${calc.slug}.${f.name}`).toBeUndefined();
        if (f.choices) expect(f.choices.some((c) => c.value === f.defaultValue), `${calc.slug}.${f.name}`).toBe(true);
        // 고를 때 함께 넣는 값도 그 칸이 받는 값이다
        for (const c of f.choices ?? []) for (const [key, value] of Object.entries({ ...c.sets, ...c.example })) {
          const other = fieldViews(calc).find((x) => x.name === key)!;
          expect(isValidCalculationNumber(String(value), other.min, other.max), `${calc.slug}.${f.name} ${c.label} → ${key} ${value}`).toBe(true);
        }
        continue;
      }
      const [from, to, step] = f.scale!, where = `${calc.slug}.${f.name} [${from}, ${to}] / ${step}`;
      expect(to, where).toBeGreaterThan(from);
      expect(f.defaultValue >= from && f.defaultValue <= to, where).toBe(true);
      expect((to - from) / step, where).toBeGreaterThanOrEqual(6);
      for (const end of [from, to]) expect(isValidCalculationNumber(String(end), f.min, f.max), where).toBe(true);
    }
  });
  it("틀 문장 안내는 빼고, 그 칸에만 있는 안내는 남긴다", () => {
    const hint = (slug: string, name: string) => fieldHint(allCalculators.find((c) => c.slug === slug)!.fields.find((f) => f.name === name)!);
    expect(hint("gift-tax-quick", "deduction")).toBe("배우자 6억, 직계비속 5천만(미성년 2천만)");
    expect(hint("refinance-break-even", "hold")).toBeUndefined(); // "1~600개월 범위의 가정값입니다."
    expect(hint("online-order-profit", "quantity")).toBeUndefined();
    const left = new Set(allCalculators.flatMap((c) => c.fields.map(fieldHint)).filter(Boolean));
    expect(left.size).toBeGreaterThan(30);
    for (const text of left) expect(text).not.toMatch(/범위의 가정값입니다/);
  });
});

describe("결과 그림", () => {
  const bySlug = new Map(allCalculators.map((c) => [c.slug, c]));
  it("적어 둔 계산기가 모두 있고, 이름이 가리키는 값이 있으며, 견주는 두 값의 단위가 같다", () => {
    for (const [slug, note] of Object.entries(PICTURES)) {
      const calc = bySlug.get(slug)!, picture = readPicture(note);
      expect(calc, slug).toBeTruthy();
      if (picture.kind === "curve") { expect(calc.fields.some((f) => f.name === picture.x), `${slug} ${picture.x}`).toBe(true); continue; }
      const inputs = defaultInputsOf(calc), result = calc.compute(inputs), items = picture.kind === "gauge" ? picture.marks : picture.parts;
      expect(items.length, slug).toBeGreaterThan(0);
      for (const { k, l } of items) { expect(pick(k, result, inputs), `${slug} ${k}`).toSatisfy(Number.isFinite); expect(l.length, slug).toBeGreaterThan(0); }
      if (picture.kind !== "gauge") expect(new Set(items.map(({ k }) => unitOf(k, result, calc.fields) ?? "")).size, `${slug} 단위`).toBe(1);
    }
  });
  it("나눈 막대의 몫은 흔든 입력에서도 언제나 합과 같다", () => {
    for (const [slug, note] of Object.entries(PICTURES)) {
      const picture = readPicture(note), calc = bySlug.get(slug)!;
      if (picture.kind !== "split") continue;
      const lead = usesAnswer(picture.parts.map(({ k }) => k));
      const shape = rowsOf(calc.compute(defaultInputsOf(calc)), lead);
      for (let turn = 0; turn < 40; turn++) {
        const inputs = turn ? shaken(calc) : defaultInputsOf(calc), result = calc.compute(inputs);
        if (result.status === "invalid" || rowsOf(result, lead) !== shape) continue;
        const parts = picture.parts.map(({ k }) => pick(k, result, inputs)), whole = pick(picture.whole!, result, inputs);
        expect(Math.abs(parts.reduce((sum, v) => sum + v, 0) - whole), `${slug} ${JSON.stringify(inputs)}`).toBeLessThanOrEqual(Math.max(3, Math.abs(whole) * 1e-6));
      }
    }
  });
  it("선으로 그리는 계산기는 모두 그릴 선이 있고, 지금 자리는 칸 안에 있다", () => {
    let lines = 0;
    for (const calc of allCalculators) {
      const picture = pictureOf(calc);
      if (picture.kind !== "curve") continue;
      const field = fieldViews(calc).find((f) => f.name === picture.x)!, inputs = defaultInputsOf(calc);
      const drawn = plot((x) => calc.compute({ ...inputs, [field.name]: x }), field.scale as Scale, field.defaultValue, calc.compute(inputs))!;
      expect(drawn, calc.slug).toBeTruthy();
      expect(drawn.line, calc.slug).toMatch(/^M[\d.]+ [\d.]+L/);
      expect(drawn.line, calc.slug).not.toContain("NaN");
      lines++;
    }
    expect(lines).toBeGreaterThan(50);
  });
  it("선: 0 에서 시작하고, 답이 없는 곳에서 끊기고, 1/x 꼴의 치솟는 끝은 자른다", () => {
    const answer = (value: number) => ({ primary: { label: "답", value, suffix: "원" } });
    expect(plot((x) => answer(x * 2), [0, 4, 1], 1, answer(2))).toEqual({ line: "M0 100L25 75L50 50L75 25L100 0", x: 25, y: 75 });
    expect(plot((x) => (x < 2 ? { ...answer(0), status: "invalid" as const } : answer(x)), [0, 4, 1], 3, answer(3))!.line).toBe("M50 50L75 25L100 0");
    const steep = plot((x) => answer(100 / x), [0, 50, 1], 10, answer(10))!;
    expect(steep.line.startsWith("M0")).toBe(false);
    expect(steep.y).toBeGreaterThan(20);
    expect(plot(() => answer(0), [0, 4, 1], 1, answer(0))).toBeNull();
    // 단위나 이름이 바뀐 답은 같은 선에 섞지 않는다
    expect(plot((x) => (x < 2 ? answer(x) : { primary: { label: "답", value: x, suffix: "개월" } }), [0, 4, 1], 1, answer(1))!.line).toBe("M0 100L25 0");
    expect(under("M0 50L10 20M60 5L70 5")).toBe("M0 100L0 50L10 20L10 100ZM60 100L60 5L70 5L70 100Z");
  });
});

describe("첫 스크립트", () => {
  it("화면은 seo·structuredData·레지스트리를 가져오지 않고, 주소는 SITE_CONFIG 와 같다", () => {
    const view = readFileSync("src/components/SimpleCalculatorView.tsx", "utf8");
    expect(view).not.toMatch(/from "@\/lib\/(seo|structuredData|simpleCalculators)"/);
    expect(view).not.toMatch(/import (?!type)[^;]*simpleCalculators\/(pictures|fieldView)"/);
    expect(view).toContain(`const SITE = "${SITE_CONFIG.url}";`);
  });
});

describe("서버가 그린 첫 화면", () => {
  const page = (calc: CalculatorDef) => {
    const client = toClientCalculator(calc), inputs = defaultInputsOf(calc), result = calc.compute(inputs), fields = fieldViews(calc), picture = pictureOf(calc);
    const across = picture.kind === "curve" ? fields.find((f) => f.name === picture.x) : undefined;
    return renderToStaticMarkup(createElement(SimpleCalculatorView, {
      slug: calc.slug, calc: { title: calc.title, description: calc.description, fields }, batch: "batch1", initialResult: result, picture,
      initialPlot: across ? plot((x) => calc.compute({ ...inputs, [across.name]: x }), across.scale as Scale, across.defaultValue, result) : null,
      header: createElement(SimpleCalculatorHeader, { calc: client }),
    }, createElement(SimpleCalculatorArticle, { calc: client })));
  };
  it("202쪽 모두: 답·그림·막대가 처음부터 있고, 칸마다 이름이 있으며, 광고 세 자리의 순서는 그대로다", () => {
    for (const calc of allCalculators) {
      const html = page(calc), result = calc.compute(defaultInputsOf(calc));
      expect(html, calc.slug).not.toMatch(/NaN|undefined|Infinity/);
      expect(html, calc.slug).toContain(`>${result.primary.label}</p>`);
      // 치는 칸마다 막대 하나, 단추 묶음을 뺀 칸마다 이름표 하나. 단추 묶음에는 묶음의 이름이 있다
      const typed = calc.fields.filter((f) => !f.choices && !f.monthDay), grouped = calc.fields.filter((f) => f.choices && !f.half);
      expect(html.match(/type="range"/g), calc.slug).toHaveLength(typed.length);
      expect(html.match(/<label for="[^"]+"/g), calc.slug).toHaveLength(calc.fields.length - grouped.length);
      expect(html.match(/<div role="group" aria-label(?:ledby)?="[^"]+"/g) ?? [], calc.slug).toHaveLength(grouped.length);
      // 막대는 칸과 같은 값이라 화면 읽기 도구와 탭 순서에는 내놓지 않는다
      expect(html.match(/type="range"[^>]*aria-hidden="true"[^>]*tabindex="-1"/gi), calc.slug).toHaveLength(typed.length);
      expect(html, calc.slug).toMatch(/class="ms-plot|data-ms-pour|ms-fill|ms-dot/);
      expect(Array.from(html.matchAll(/data-ad="(\w+)"/g), (m) => m[1]), calc.slug).toEqual(calc.explanation ? ["result", "mid", ...(calc.faqs?.length ? ["article"] : [])] : ["result", ...(calc.faqs?.length ? ["article"] : [])]);
      // 결과 카드 바로 다음이 광고다
      expect(html, calc.slug).toMatch(/<\/section><div data-ad="result">/);
    }
  }, 60_000);
  it("칸 오른쪽은 금액을 말로 되읽고, 물음은 글이 아니라 장식으로만 있다", () => {
    const html = page(bySlugOf("loan-monthly-payment"));
    expect(html).toContain(">1억원</p>");
    expect(html).toContain('data-ask="얼마일까요?"');
    expect(html).not.toContain(">얼마일까요?<");
    expect(html).toContain("예시 값입니다. 내 조건으로 바꿔 보세요.");
    expect(html).not.toContain("예시 값으로</button>"); // 바꾼 뒤에만 나온다
    expect(page(bySlugOf("refinance-break-even"))).toContain('data-ask="몇 개월일까요?"');
  });
  it("반 칸: 긴 금액은 좁은 화면에서 단위를 빼고, 잘려 보일 '예:' 글은 두지 않는다", () => {
    // 320px 의 반 칸에는 숫자 자리가 69px 뿐이라 "3,500,000"(89px)이 "3,500,0"으로 보였다(2026-12-28)
    const html = page(bySlugOf("severance-pay-quick"));
    expect(html).toContain('value="3,500,000"');
    expect(html.match(/max-\[359px\]:!pr-3/g)).toHaveLength(1);
    expect(html.match(/max-\[359px\]:hidden/g)).toHaveLength(1);
    expect(html.includes('placeholder="예')).toBe(false);
    expect(page(bySlugOf("night-shift-pay-quick")).includes("max-[359px]:!pr-3")).toBe(false); // "15,000" 은 단위와 함께 들어간다
    expect(page(bySlugOf("employee-cost-quick")).includes('placeholder="예')).toBe(true); // 넓은 칸은 그대로
  });
  function bySlugOf(slug: string) { return allCalculators.find((c) => c.slug === slug)!; }
});
