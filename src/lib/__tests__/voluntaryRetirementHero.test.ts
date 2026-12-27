// /calc/voluntary-retirement 결과 금액 글자 크기 (2026-11-15 N2-calc-15 calc-04-F09)
//
// 48px 고정이던 결과 금액(기본 156,448,000원, 48px·900·-0.04em 에서 332.8px)이 viewport-96px 상자에서 430px 아래로는 '원'이
// 다음 줄로 넘어가 결과 카드가 48px 커지고, 320px 에서는 숫자 끝이 잘렸다. 휴대폰에서만 9.5vw 로 줄인다:
// 320px 30.4px · 390px 37.05px · 505px 이상 48px(종전과 같음) · sm(640px) 이상 60px(종전과 같음).
// 임의 크기 클래스는 line-height 를 주지 않으므로 leading-none(종전 text-5xl 과 같은 line-height 1)이 꼭 함께 있어야 한다.
// 생성 CSS(Tailwind 3.4, 프로젝트 설정) 확인: font-size: clamp(1.75rem, 9.5vw, 3rem) — 색이 아니라 글자 크기.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { fitFigure } from "@/lib/fitFigure";

const src = readFileSync(resolve(process.cwd(), "src/app/calc/voluntary-retirement/Client.tsx"), "utf8");

// 2026-12-27: 금액은 공용 답 판(AnswerHead)이 글자 수에 맞춰 그린다 — 폭 계산은 calcAnswerHead.test.ts
describe("희망퇴직 계산기 결과 금액 크기 (calc-04-F09)", () => {
  it("공용 답 판을 쓰고, 48px 로 고정한 금액이 없다", () => {
    expect(src).toMatch(/<AnswerHead (?:dense )?id="[a-z-]+" label=/);
    expect(src).not.toMatch(/text-5xl|text-6xl/);
  });
  it("가장 긴 기본 금액도 휴대폰에서 48px 을 넘지 않는다", () => {
    expect(fitFigure("156,448,000원", 5)).toMatchObject({ "--fit": expect.stringMatching(/^min\(3rem, calc\(\(100vw - 5rem\) \/ [\d.]+\)\)$/) });
  });
});
