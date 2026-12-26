// /calc/samsung-bonus 결과 카드·다년도 누적 카드 — 금액이 중간에서 끊기지 않게
//
// 2026-11-18(R4 SAMSUNG, N2-calc-07 calc-03-F06): 세후 '39,608만원'이 좁은 화면에서 '39,60' / '8만원'으로 끊기던 것을 막았다.
// 2026-12-25: 그래도 '만원'이 다음 줄로 떨어졌고 다섯 자리 만원은 읽기 어려웠다. 이제 '3억 9,608만원'으로 적고, 휴대폰에서는
// 세전·세후를 위아래로 쌓아 금액이 늘 한 줄이다. 두 칸으로 놓는 640px 이상에서 10억 이상은 한 단계 작은 글씨로 잘림을 막는다.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { fmtManwonKo } from "@/app/calc/samsung-bonus/shared";

const read = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8");
const client = read("src/app/calc/samsung-bonus/Client.tsx");
const multi = read("src/app/calc/samsung-bonus/MultiYearBonusSimulator.tsx");
const amountClass = (source: string, value: string) => {
  // 값이 바뀌면 구르는 숫자(AnimatedNumber) — 글은 그대로 fmtManwonKo 가 만든다(2026-12-26)
  const at = source.indexOf(`<AnimatedNumber value={${value}} format={fmtManwonKo} />`);
  expect(at, value).toBeGreaterThan(0);
  return source.slice(source.lastIndexOf("<p", at), at);
};

describe("삼성 성과급 결과 금액 — 한 줄로, 억 단위로", () => {
  it("72,685 는 '7억 2,685만원', 1억 미만은 만원 그대로", () => {
    expect(fmtManwonKo(72_685)).toBe("7억 2,685만원");
    expect(fmtManwonKo(39_607.6)).toBe("3억 9,608만원");
    expect(fmtManwonKo(4_000)).toBe("4,000만원");
    expect(fmtManwonKo(120_000)).toBe("12억원");
  });

  it.each([
    ["개인 결과", client, "personal.totalGrossManwon", "personal.netManwon", "personal.netManwon"],
    ["다년도 누적", multi, "computed.cumGross", "computed.cumNet", "computed.cumNet"],
  ])("%s: 세전·세후 금액은 줄바꿈하지 않고, 휴대폰에서는 위아래로 쌓는다", (_, source, gross, net, value) => {
    expect(amountClass(source, gross)).toContain("whitespace-nowrap");
    expect(amountClass(source, net)).toContain("whitespace-nowrap");
    expect(amountClass(source, net)).toContain(`\${${value} >= 100000 ? "sm:text-3xl" : "sm:text-4xl"}`);
    expect(source).toContain("grid grid-cols-1 divide-y sm:grid-cols-2 sm:divide-x sm:divide-y-0");
    expect(source).not.toMatch(/<wbr \/>만원/);
  });
});
