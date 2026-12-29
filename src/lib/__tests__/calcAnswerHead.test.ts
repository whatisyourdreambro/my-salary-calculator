// 계산기가 함께 쓰는 입력 칸과 답 판 (2026-12-27, 구역 D)
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { siteCss } from "./siteCss";
import AnswerHead from "@/components/calc/AnswerHead";
import WonField from "@/components/calc/WonField";
import { fitFigure } from "@/lib/fitFigure";
import { readBack, room } from "@/lib/moneyWords";

type Rgb = [number, number, number];
const rgb = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb;
const over = (fg: Rgb, alpha: number, bg: Rgb) => fg.map((c, i) => c * alpha + bg[i] * (1 - alpha)) as Rgb;
const light = (c: Rgb) => c.map((v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a: Rgb, b: Rgb) => { const [hi, lo] = [light(a), light(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };

describe("말로 되읽기", () => {
  it.each([
    [120_000_000, "원", "1억 2,000만원"], [48_000_000, "원", "4,800만원"], [123_456_789, "원", "약 1억 2,346만원"], [12_345_678_901, "원", "약 123억원"],
    [9_900, "원", "원"], [36, "개월", "3년"], [30, "개월", "2년 6개월"], [6, "개월", "개월"], [3.5, "%", "%"], [0, "원", "원"],
  ])("%s%s → %s", (value, unit, text) => expect(readBack(value as number, unit as string)).toBe(text));
  it("되읽는 글이 길수록 칸의 오른쪽을 더 비운다", () => {
    expect(room("약 1억 2,345만원")).toBeGreaterThan(room("4,800만원"));
    expect(room("%")).toBeLessThan(2.1);
  });
});

describe("입력 칸(WonField)", () => {
  const field = (props: Partial<Parameters<typeof WonField>[0]>) =>
    renderToStaticMarkup(createElement(WonField, { id: "x", label: "연봉 (세전)", value: "48,000,000", onChange: () => {}, max: 200_000_000, step: 1_000_000, ...props }));
  it("이름은 칸에만, 막대는 보조 — 화면 읽기 도구와 탭 순서에는 칸 하나", () => {
    const html = field({});
    expect(html).toContain('<label for="x"');
    expect(html).toContain('aria-label="연봉 (세전)"');
    expect(html).toContain(">4,800만원</span>");
    expect(html).toMatch(/type="range"[^>]*aria-hidden="true"/);
    expect(html).toMatch(/type="range"[^>]*tabindex="-1"/i);
    expect(html).toMatch(/type="range"[^>]*value="48000000"/);
  });
  it("막대보다 큰 값을 쳐도 막대는 끝에 머물고 칸의 값은 그대로다", () => {
    const html = field({ value: "999,000,000" });
    expect(html).toMatch(/type="range"[^>]*value="200000000"/);
    expect(html).toContain('value="999,000,000"');
  });
});

describe("답 판(AnswerHead)", () => {
  it("머리글 밑에 뜨는 답은 어디서나 기다리는 상자(data-wait) 밖에 있다 — 안에 있으면 드럼이 0 에 서서 '0,000,000원'으로 보인다", () => {
    const source = (file: string) => readFileSync(file, "utf8").replace(/\r\n/g, "\n");
    const head = source("src/components/calc/AnswerHead.tsx");
    expect(head.indexOf("<LiveAnswer to=")).toBeGreaterThan(head.lastIndexOf("</div>"));
    // useShow 로 기다리는 상자를 만드는 다른 부품에는 뜨는 답이 들어 있지 않다
    for (const file of ["calc/BonusScene", "calc/ResultPicture"]) expect(source(`src/components/${file}.tsx`)).not.toContain("<LiveAnswer");
    expect(siteCss).toContain("[data-wait] .ms-reels > i::before { transform: none; }");
  });
  const head = (text: string, tone?: "blue" | "green" | "red" | "gray") => renderToStaticMarkup(createElement(AnswerHead, { id: "net", label: "실수령", text, sub: "세전 100만원", tone }));
  it("답은 처음부터 글로 있고 한 줄이며, 물음은 장식이다", () => {
    const html = head("1,166,865원");
    expect(html).toContain('<span class="sr-only">1,166,865원</span>');
    expect(html).toMatch(/<p id="net" role="status" class="[^"]*whitespace-nowrap/);
    expect(html).toContain('data-ask="얼마일까요?"');
    expect(html).not.toContain(">얼마일까요?<");
  });
  it("320~639px 에서 1,234,567,890원까지 판 안에 들어가고 48px 을 넘지 않는다", () => {
    for (const text of ["762,110원", "+532,183원", "156,448,000원", "1,234,567,890원"]) {
      const em = Number(/\/ ([\d.]+)\)/.exec(String((fitFigure(text, 5) as Record<string, string>)["--fit"]))![1]);
      for (let vw = 320; vw < 640; vw++) {
        const size = Math.min(48, (vw - 80) / em);
        expect(size * em, `${text} @${vw}`).toBeLessThanOrEqual(vw - 72); // 쪽 여백 16+16, 판 여백 20+20
        expect(size).toBeGreaterThan(24);
      }
    }
  });
  it("네 가지 색 판 모두 작은 글씨(흰색 90%)까지 4.5:1 이상", () => {
    for (const tone of ["blue", "green", "red", "gray"] as const) {
      const colours = [...head("1원", tone).matchAll(/#[0-9A-F]{6}/g)].map((m) => rgb(m[0]));
      expect(colours).toHaveLength(2);
      for (const colour of colours) expect(contrast(over([255, 255, 255], 0.9, colour), colour), tone).toBeGreaterThanOrEqual(4.5);
    }
  });
});
