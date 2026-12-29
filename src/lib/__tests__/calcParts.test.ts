// 계산기 공용 부품(src/components/calc)이 지키는 것 (2026-12-27, 구역 D):
//  - 답은 처음 HTML 에 글로 들어 있고, 결과 칸의 높이는 금액에 따라 바뀌지 않는다(바로 아래가 결과 직하 광고다)
//  - 입력 칸은 음수를 막고, 단추·막대·접힌 칸은 이름과 상태를 알린다
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import AmountField from "@/components/calc/AmountField";
import { siteCss } from "./siteCss";
import BonusResult from "@/components/calc/BonusResult";
import LiveAnswer from "@/components/calc/LiveAnswer";
import LivePill from "@/components/calc/LivePill";
import MoneyStack, { splitLayers, stackLayers, TOP } from "@/components/calc/MoneyStack";
import ScenarioRace from "@/components/calc/ScenarioRace";
import Slider from "@/components/calc/Slider";
import TaxAssumptions from "@/components/calc/TaxAssumptions";
import { calcBonusNet, fmtEok } from "@/lib/bonusTaxCalc";

const read = (file: string) => readFileSync(path.resolve(process.cwd(), file), "utf8").replace(/\r\n/g, "\n");
const words = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

describe("돈다발", () => {
  it("금액이 클수록 낮아지지 않고, 3단에서 10단 사이다", () => {
    let last = 0;
    for (let won = 100_000; won < 3_000_000_000; won *= 1.17) {
      const now = stackLayers(won);
      expect(now).toBeGreaterThanOrEqual(last);
      expect(now).toBeGreaterThanOrEqual(3);
      expect(now).toBeLessThanOrEqual(TOP);
      last = now;
    }
    expect(last).toBe(TOP);
    expect([0, -5, Number.NaN].map(stackLayers)).toEqual([0, 0, 0]);
  });

  it("받는 돈과 세금의 단을 더하면 전체이고, 세금이 있으면 한 단 이상 옮기되 받는 돈을 남긴다", () => {
    for (const gross of [500_000, 5_000_000, 40_000_000, 726_850_000]) {
      for (const share of [0, 0.004, 0.15, 0.31, 0.55, 0.99]) {
        const [mine, tax] = splitLayers(gross, gross * (1 - share));
        expect(mine + tax).toBe(stackLayers(gross));
        expect(mine).toBeGreaterThanOrEqual(1);
        expect(tax > 0).toBe(share > 0);
      }
    }
    expect(splitLayers(0, 0)).toEqual([0, 0]);
  });

  it("글이 없는 그림이라 화면 읽기 도구에는 숨기고, 요소 수가 금액에 따라 바뀌지 않는다", () => {
    const [small, big] = [[1_000_000, 900_000], [700_000_000, 390_000_000]].map(([gross, net]) => renderToStaticMarkup(createElement(MoneyStack, { gross, net })));
    expect(small).toContain('aria-hidden="true" class="ms-cash"');
    expect(words(small)).toBe("");
    expect(small.match(/<i /g)).toHaveLength(big.match(/<i /g)!.length);
  });

  it("한꺼번에 떨어지는 것은 네 단까지고, 세금 몫은 한 덩어리로 건너가며, 표시를 떼기(2.6초) 전에 다 끝난다", () => {
    const css = siteCss;
    const numbers = (pattern: RegExp) => pattern.exec(css)!.slice(1).map(Number);
    const [fall, beat] = numbers(/\[data-show\] \.ms-pile > i:not\(\[data-off\]\) \{ animation: ms-cash-fall (\d+)ms [^;]*calc\(var\(--i\) \* (\d+)ms\) backwards; \}/);
    expect(Math.ceil(fall / beat)).toBeLessThanOrEqual(4);
    const [cross, same, after] = numbers(/\[data-show\] \.ms-pile\[data-tax\] \{ animation: ms-cash-side (\d+)ms ease-in-out calc\(\(var\(--n\) \+ var\(--t\)\) \* (\d+)ms \+ (\d+)ms\) backwards/);
    expect(same).toBe(beat);
    expect(TOP * beat + after + cross).toBeLessThan(2600);
    expect(read("src/hooks/useShow.ts")).toContain('el.removeAttribute("data-show"), 2600)');
  });

  it("돈다발 바로 아래의 줄은 가만히 있고 그 안의 막대만 찬다", () => {
    const html = renderToStaticMarkup(createElement(BonusResult, { gross: 20_000_000, tax: calcBonusNet(60_000_000, 20_000_000), grossLabel: "총 성과급 (세전)", grossNote: "", parts: [{ label: "가", note: "", value: 3 }, { label: "나", note: "", value: 2 }] }));
    expect(html.match(/data-ms-quiet=""/g)).toHaveLength(2);
    expect(read("src/lib/motion/reveal.ts")).toContain('const STILL = "[data-ms-quiet],');
  });
});

describe("성과급 결과 칸", () => {
  const gross = 37_900_000;
  const tax = calcBonusNet(90_000_000, gross, 0, true);
  const card = (extra: object = {}) => renderToStaticMarkup(createElement(BonusResult, { gross, tax, grossLabel: "총 성과급 (세전)", grossNote: "추정 연봉 대비 42%", ...extra }));

  it("세전·세후·공제와 공제율이 처음 HTML 에 글로 있고, 세금 내역의 합이 공제와 맞는다", () => {
    const text = words(card());
    for (const part of ["내 성과급 계산 결과", "총 성과급 (세전) 3,790만원", "세후 실수령", fmtEok(tax.net), `세금·보험 −${fmtEok(tax.totalDeductions)}`, `공제율 ${tax.effectiveRate}%`]) expect(text).toContain(part);
    expect(text).toContain(`5만원권 ${Math.floor(tax.net / 50_000).toLocaleString("ko-KR")}장`);
    const sum = tax.incomeTaxDelta + tax.localTaxDelta + tax.pensionDelta + tax.healthDelta + tax.empInsDelta;
    expect(Math.abs(sum - tax.totalDeductions)).toBeLessThanOrEqual(3);
  });

  it("금액이 커져도 줄이 늘지 않는다 — 금액은 높이가 정해진 한 줄이다", () => {
    const html = card({ gross: 9_999_990_000_000, tax: { ...tax, net: 5_555_550_000_000, totalDeductions: 4_444_440_000_000 } });
    for (const size of ["h-9", "h-10"]) expect(html.match(new RegExp(`<p class="flex ${size} [^"]*whitespace-nowrap`, "g"))).toHaveLength(1);
    expect(html).toContain('class="ms-cash-note absolute'); // 세금 글은 더미 위 빈자리에 떠 있어 높이가 없다
  });

  it("무엇이 모였는지는 가장 큰 것을 끝까지 채운 막대로 견준다", () => {
    const html = card({ parts: [{ label: "정률", value: 20_000_000, note: "400%" }, { label: "정액", value: 5_000_000, note: "합의" }, { label: "지급률", text: "400%", note: "보도" }] });
    expect([...html.matchAll(/class="ms-meter mt-1 h-1 w-20"><span class="ms-fill" data-ms-bar="" style="--v:([\d.]+)"/g)].map((m) => m[1])).toEqual(["1.0000", "0.2500"]);
    expect(words(html)).toContain("지급률 보도 400%");
  });

  it("뜨는 답은 값을 바꾸기 전에는 없고, 받은 뒤에도 숨은 채로 시작하며, 이름에 금액과 할 일이 들어 있다", () => {
    const props = { to: "bonus-net", label: "세후 실수령", text: "1,103만원" };
    expect(renderToStaticMarkup(createElement(LiveAnswer, props))).toBe("");
    const html = renderToStaticMarkup(createElement(LivePill, props));
    expect(html).toMatch(/^<a hidden="" href="#bonus-net"/);
    expect(html).toContain('aria-label="세후 실수령 1,103만원, 결과로 가기"');
    expect(card()).toContain('id="bonus-net"');
    const source = read("src/components/calc/LivePill.tsx");
    expect(source).toContain(".google-auto-placed"); // 자동광고가 입력 사이에 끼워 넣은 것도 비킨다
    expect(source).not.toMatch(/bottom-\d/); // 아래쪽에는 앵커 광고가 산다
    // 읽기만 하는 방문에는 실리지 않게, 정적으로 가져오지 않는다
    expect(read("src/components/calc/LiveAnswer.tsx")).not.toMatch(/from "@\/components\/calc\/LivePill"/);
  });
});

describe("입력 부품", () => {
  it("금액 칸: 음수를 막고, 막대에 이름과 읽어 줄 값이 있고, 고른 단추를 알린다", () => {
    const html = renderToStaticMarkup(createElement(AmountField, { label: "월 기본급(통상임금) (만원)", value: 300, onChange: vi.fn(), unit: "만원", min: 100, max: 1000, step: 10, chips: [200, 300], chipText: (m: number) => `${m}만` }));
    expect(read("src/components/calc/AmountField.tsx")).toContain("allowNegative={false}");
    expect(html).toContain("월 기본급(통상임금) (만원)</span>");
    expect(html).toMatch(/type="range"[^>]*min="100" max="1000" step="10" aria-label="월 기본급\(통상임금\) 막대" aria-valuetext="300만원"/);
    expect(html.match(/aria-pressed="true"/g)).toHaveLength(1);
    expect(html).toMatch(/aria-pressed="true"[^>]*>300만</);
    expect(html.match(/min-h-11/g)).toHaveLength(2);
  });

  it("막대: 끝을 넘는 값도 칸의 숫자는 그대로 두고 손잡이만 끝에 선다", () => {
    const at = (value: number) => renderToStaticMarkup(createElement(Slider, { label: "월 기본급", value, min: 100, max: 1000, step: 10, text: `${value}만원`, onChange: vi.fn() }));
    expect(at(5000)).toContain("--v:1.0000");
    expect(at(5000)).toContain('aria-valuetext="5000만원"');
    expect(at(0)).toContain("--v:0.0000");
    expect(at(550)).toContain("--v:0.5000");
  });

  it("세금 가정: 단추가 여닫힘을 알리고, 펼치면 막대와 체크 상자가 있다", () => {
    const props = { onToggle: vi.fn(), creditRate: 10, onCreditRate: vi.fn(), applyInsurance: true, onApplyInsurance: vi.fn() };
    const [closed, open] = [false, true].map((value) => renderToStaticMarkup(createElement(TaxAssumptions, { ...props, open: value })));
    expect(closed).toContain('aria-expanded="false"');
    expect(closed).not.toContain("추가 세액공제");
    expect(open).toContain('aria-expanded="true"');
    expect(open).toContain('aria-label="추가 세액공제 막대" aria-valuetext="10%"');
    expect(open).toContain('type="checkbox"');
  });

  it("지급률 견주기: 가장 큰 값이 막대 전체이고 고른 줄만 진하다", () => {
    const html = renderToStaticMarkup(createElement(ScenarioRace, { title: "견주기", rows: [{ label: "가", gross: 5_000_000 }, { label: "나", gross: 20_000_000 }], picked: "가" }));
    expect([...html.matchAll(/--v:([\d.]+)/g)].map((m) => m[1])).toEqual(["0.2500", "1.0000"]);
    expect(html.match(/background:hsl\(var\(--primary\)\)/g)).toHaveLength(1);
  });
});

describe("회사별 성과급 계산기 21곳", () => {
  const slugs = readdirSync("src/app/calc").filter((name) => /-bonus$/.test(name) && !["samsung-bonus", "sk-hynix-bonus", "year-end-bonus", "january-bonus", "holiday-bonus"].includes(name));
  it("모두 공용 결과 칸·금액 칸·가정 칸을 쓰고, 남은 입력 칸도 음수를 막는다", () => {
    expect(slugs).toHaveLength(21);
    for (const slug of slugs) {
      const source = read(`src/app/calc/${slug}/Client.tsx`);
      for (const part of ["<BonusResult", "<AmountField", "<TaxAssumptions"]) expect(source, `${slug} ${part}`).toContain(part);
      for (const [input] of source.matchAll(/<NumberInput\b[\s\S]*?\/>/g)) expect(input, slug).toContain("allowNegative={false}");
      expect(source, slug).not.toMatch(/framer-motion|<\w*Ad\b/);
      // 데스크톱에서는 왼쪽에서 고르고 오른쪽에서 답을 본다. 결과 칸은 언제나 마지막 자식이다
      expect(source, slug).toMatch(/<div className="space-y-6 lg:grid lg:grid-cols-2 lg:grid-rows-\[repeat\(\d,min-content\)_1fr\]/);
    }
  });
});
