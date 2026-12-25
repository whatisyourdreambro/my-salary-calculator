import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import CivilPayHandoffDialog from "@/components/CivilPayHandoffDialog";
import CurrencyInput from "@/components/CurrencyInput";
import CustomBarLabel from "@/components/CustomBarLabel";

const read = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8").replace(/\r\n/g, "\n");
const label = (value: number) =>
  renderToStaticMarkup(createElement("svg", null, createElement(CustomBarLabel, { x: 0, y: 0, width: 100, height: 20, value })))
    .replace(/<[^>]+>/g, "");

describe("환율 영향 계산기 (misc-01, 2026-12-25)", () => {
  it("막대 옆 금액은 여백 안에 드는 짧은 단위로 쓴다", () => {
    expect(label(100_000_000)).toBe("1억");
    expect(label(95_234_567)).toBe("9523만");
    expect(label(10_730_000_000)).toBe("107.3억");
    expect(label(1234.5)).toBe("1,234.5");
    expect(label(Number.NaN)).toBe("");
  });

  it("원화가 아닌 통화의 더하기 단추를 '만원'이라고 읽지 않는다", () => {
    const base = { label: "자산", value: "0", onValueChange() {}, quickAmounts: [100_000_000] };
    const currencies = [{ id: "USD", name: "미국 달러", flag: "", symbol: "$" }];
    expect(renderToStaticMarkup(createElement(CurrencyInput, base))).toContain('aria-label="자산 10,000만원 추가"');
    expect(renderToStaticMarkup(createElement(CurrencyInput, { ...base, currencies, selectedCurrency: "USD", onCurrencyChange() {} })))
      .toContain('aria-label="자산 10,000만 USD 추가"');
  });

  it("입력 칸에 이름이 있고, 홈 h1 아래라 제목은 h2 이며, 하루 한 번 바뀌는 고시를 되풀이해 받지 않는다", () => {
    const src = read("src/components/ExchangeRateDisplay.tsx");
    expect(src).not.toContain("<h1");
    for (const id of ["exchange-comparison-currency", "exchange-past-date"]) {
      expect(src).toContain(`htmlFor="${id}"`);
      expect(src).toContain(` id="${id}"`);
    }
    expect(src).toContain("aria-label={`과거 환율 (");
    expect(src).toContain("aria-label={`현재 환율 (");
    expect(src).toContain("if (Date.now() < nextUpdateAt) return;");
    // 안내 두 줄(32px)과 간격(16px)을 더한 만큼 아래 여백을 줄여 Display2Ad 를 밀지 않는다
    expect(src).toContain('className="page-width pt-12 pb-8"');
  });
});

describe("공무원 실수령액 확인 창 (misc-01, 2026-12-25)", () => {
  it("국회를 통과한 2027년 예산을 정부안이라고 부르지 않는다", () => {
    const html = renderToStaticMarkup(createElement(CivilPayHandoffDialog, {
      open: false, selectionLabel: "9급 1호봉", assumptions: ["가정"], onConfirm() {}, onEdit() {},
    }));
    expect(html).toContain("2027년 미리보기와 다르며");
    expect(html).not.toContain("정부안");
  });
});

describe("연봉 배틀 게임 (misc-01, 2026-12-25)", () => {
  it("총보상이 같으면 두 회사의 공격 확률과 세기가 같다", () => {
    const src = read("src/components/BoxingGame.tsx");
    expect(src).toContain('const damageA = compWinner === "b" ? 8 : 15;');
    expect(src).toContain('const damageB = compWinner === "a" ? 8 : 15;');
    expect(src).toContain(": roll < 0.5;");
  });
});
