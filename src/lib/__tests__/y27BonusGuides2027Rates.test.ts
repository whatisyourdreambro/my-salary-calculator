// 표가 2026년 요율인 성과급 글 다섯 편 — 마지막 광고 아래 '2027년에 받으면'(supplements-bonus-2027.ts, 2027-01-02)
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { guideSupplements } from "@/lib/guides/supplements";
import { bonusNet2027, guideSupplementsBonus2027 } from "@/lib/guides/supplements-bonus-2027";
import { bonusNet2026, manwon } from "@/lib/guides/bonusNetFigures2026";
import { guides } from "@/lib/guidesContent";

const SLUGS = ["bonus-1eok-net-payment-2026", "bonus-5000-net-payment-2026", "bonus-health-4-percent-2026", "four-insurance-ceiling-summary-2026", "income-tax-8-step-bracket-2026"];
const won = (n: number) => Math.round(n).toLocaleString("ko-KR");
const text = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

describe("성과급 글의 2027년 견줌", () => {
  it("다섯 편에 하나씩 있고, 보강의 맨 끝에 붙는다", () => {
    expect(Object.keys(guideSupplementsBonus2027).sort()).toEqual([...SLUGS].sort());
    for (const slug of SLUGS) expect(guideSupplements[slug].endsWith(guideSupplementsBonus2027[slug]), slug).toBe(true);
  });

  it("보험료 차이는 요율 차이를 손으로 셈한 값과 같다 — 연봉 1억 2,000만원, 성과급 1억원", () => {
    // 국민연금은 상한을 넘어 그대로. 고용보험 0.9 → 1.0% = 100,000원, 장기요양 건강보험료(3,595,000원)의 13.14 → 13.90% = 27,322원
    const care = 100_000_000 * 0.0359 + 100_000_000 * 0.00005; // 3.595%
    const byHand = 100_000_000 * 0.001 + care * (0.139 - 0.1314);
    expect(Math.round(byHand)).toBe(127_322);
    expect(text(guideSupplementsBonus2027["four-insurance-ceiling-summary-2026"])).toContain("1억2,000만원 4,967,383 5,094,705 +127,322");
    expect(text(guideSupplementsBonus2027["bonus-health-4-percent-2026"])).toContain("1억원 4,067,383 4,094,705 +27,322");
  });

  it("세후는 계산기와 같은 엔진의 값이고, 본문의 2026년 표와 같은 금액에서 시작한다", () => {
    const eok = text(guideSupplementsBonus2027["bonus-1eok-net-payment-2026"]);
    const body = guides.find((g) => g.slug === "bonus-1eok-net-payment-2026")!.content;
    for (const n of [1, 3, 5, 10]) {
      const a = bonusNet2026(100_000_000, n * 100_000_000), b = bonusNet2027(100_000_000, n * 100_000_000);
      expect(eok).toContain(`${n}억원 ${won(a.net)} ${won(b.net)}`);
      expect(body, `${n}억`).toContain(`${manwon(a.net).replace(/원$/, "")}</td>`);
    }
    const five = text(guideSupplementsBonus2027["bonus-5000-net-payment-2026"]);
    expect(five).toContain(`6,000만원 ${won(bonusNet2026(60_000_000, 50_000_000).net)} ${won(bonusNet2027(60_000_000, 50_000_000).net)} −59,549`);
  });

  it("요율과 금액을 손으로 적지 않고, 연도 없는 말을 쓰지 않는다", () => {
    const src = readFileSync("src/lib/guides/supplements-bonus-2027.ts", "utf8").replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");
    expect(src).not.toMatch(/0\.0475|0\.03595|0\.1314|0\.139|4\.75%|3\.595%|13\.14%|13\.90%|9,431,580|4,715,790/);
    for (const slug of SLUGS) expect(text(guideSupplementsBonus2027[slug])).not.toMatch(/올해|내년|작년|지난해|NaN|undefined/);
  });
});
