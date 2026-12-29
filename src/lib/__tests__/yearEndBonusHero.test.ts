// /calc/year-end-bonus 결과 금액 글자 크기 (2026-11-15 N2-calc-15 calc-b01-F04)
//
// 48px 고정 결과 금액이 viewport-96px 상자에서 넘쳐 '원'이 둘째 줄로 내려갔다: 기본(과장) 6,096,879원 273.2px → 369px 아래,
// 임원 23,397,087원 297.0px → 393px 아래(360px Galaxy 포함). 결과 카드가 48px 커져 바로 아래 CalcResultAd 가 내려갔다.
// 휴대폰에서만 10vw 로 줄인다: 320px 32px · 360px 36px · 390px 39px · 480~639px 48px(종전과 같음) · sm 이상 60px(그대로).
// 임의 크기 클래스는 line-height 를 주지 않으므로 leading-none(종전 text-5xl 과 같은 line-height 1)이 함께 있어야 한다.
// 생성 CSS(Tailwind 3.4, 프로젝트 설정) 확인: font-size: clamp(1.75rem, 10vw, 3rem).
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { fitFigure } from "@/lib/fitFigure";

const src = readFileSync(resolve(process.cwd(), "src/app/calc/year-end-bonus/Client.tsx"), "utf8");

// 2026-12-27: 금액은 공용 답 판(AnswerHead)이 글자 수에 맞춰 그린다 — 폭 계산은 calcAnswerHead.test.ts
describe("성과급 세금 계산기 결과 금액 크기 (calc-b01-F04)", () => {
  it("공용 답 판을 쓰고, 48px 로 고정한 금액이 없다", () => {
    expect(src).toMatch(/<AnswerHead (?:dense )?id="[a-z-]+" label=/);
    expect(src).not.toMatch(/text-5xl|text-6xl/);
  });
  it("가장 긴 기본 금액도 휴대폰에서 48px 을 넘지 않는다", () => {
    expect(fitFigure("23,403,411원", 5)).toMatchObject({ "--fit": expect.stringMatching(/^min\(3rem, calc\(\(100vw - 5rem\) \/ [\d.]+\)\)$/) });
  });
});
