import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ChartRowLabel } from "@/components/FreelancerCalculator";
import NumberStepper from "@/components/NumberStepper";
import { calculateNetSalary2026 } from "@/lib/calculator";

const read = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8").replace(/\r\n/g, "\n");

describe("홈 프리랜서 탭 차트 (misc-02, 2026-12-25)", () => {
  const row = { name: "실수령액", value: 2_901_000, color: "blue", textColor: "white" };
  const render = (width: number) =>
    renderToStaticMarkup(createElement("svg", null, createElement(ChartRowLabel, { x: 0, y: 0, width, height: 25, row })));

  it("긴 막대는 막대 안에, 짧은 막대는 막대 오른쪽에 이름과 금액을 함께 쓴다", () => {
    expect(render(240)).toContain('x="10"');
    expect(render(240)).toContain('fill="white"');
    expect(render(3)).toContain('x="11"');
    for (const width of [3, 240]) expect(render(width)).toContain("실수령액 2,901,000원");
  });

  it("가장 긴 막대(실수령액)가 차트 폭을 채운다 — 자동 눈금이면 휴대폰에서 금액이 막대 밖으로 나가 잘린다", () => {
    expect(read("src/components/FreelancerCalculator.tsx")).toContain('<XAxis type="number" domain={[0, "dataMax"]} hide />');
  });

  it("차트 칸 높이는 그대로다 — 아래 광고 자리가 움직이지 않는다", () => {
    expect(read("src/components/FreelancerCalculator.tsx")).toContain('<div className="h-48 mt-4">');
  });
});

describe("숫자 올리기·내리기 칸 (misc-02, 2026-12-25)", () => {
  it("칸 이름이 단추 묶음과 이어지고 바뀐 숫자를 알린다", () => {
    const html = renderToStaticMarkup(createElement(NumberStepper, { label: "기간 (년)", value: 10, onValueChange() {}, unit: "년" }));
    const id = /role="group" aria-labelledby="([^"]+)"/.exec(html)?.[1];
    expect(id).toBeTruthy();
    expect(html).toContain(`<span id="${id}"`);
    expect(html).toContain('aria-live="polite"');
    expect(html).not.toContain("<label");
  });
});

describe("시급·주급 표 시뮬레이터 (misc-02, 2026-12-25)", () => {
  const src = read("src/components/InteractiveTable.tsx");
  it("부양가족 1명이 본인이라는 것을 밝히고 한 줄을 넘기지 않는다", () => {
    expect(src).toMatch(/className="whitespace-nowrap [^"]+">\n 부양가족 \(본인 포함\)\n/);
  });
  it("공제가 0원인 조건(주급 10만원·비과세 월 100만원)이 실제로 있고, 그때 비율을 0 으로 나누지 않는다", () => {
    const settings = { isSmeYouth: false, disabledDependents: 0, seniorDependents: 0 };
    expect(calculateNetSalary2026(100_000 * 52, 1_000_000 * 12, 1, 0, settings).totalDeduction).toBe(0);
    expect(src).toContain("totalDeductions > 0 ?");
    expect(src.match(/\/ totalDeductions/g)).toHaveLength(1);
  });
  it("차트 막대 색이 상세 공제 내역의 같은 항목 색과 같다", () => {
    for (const [name, color] of [["국민연금", "#0145F2"], ["고용보험", "#A8BCCD"], ["소득세", "#3D5E78"]]) {
      expect(src).toMatch(new RegExp(`name: "${name}".*color: "${color}"`));
      expect(src).toMatch(new RegExp(`label: "${name}".*color: "${color}"`));
    }
  });
});

describe("놀이 페이지 뒷정리 (misc-02, 2026-12-25)", () => {
  it("월드컵은 페이지를 떠나면 타이머와 축하 효과를 멈추고, 움직임 줄이기 설정을 따른다", () => {
    const src = read("src/components/IdealTypeWorldCup.tsx");
    expect(src).toContain("clearTimeout(transitionTimer.current);");
    expect(src).toContain("if (run !== confettiRun.current) return;");
    expect(src.match(/disableForReducedMotion: true/g)).toHaveLength(2);
    expect(src).not.toContain("Math.random() - 0.5");
  });

  it("추첨 게임은 참가자 수를 넘는 특별상 등수로 시작하지 않는다", () => {
    const src = read("src/components/RandomDrawGame.tsx");
    const guard = src.indexOf("p.rank > names.length");
    expect(guard).toBeGreaterThan(-1);
    expect(guard).toBeLessThan(src.indexOf("ballsRef.current = names.map("));
  });

  it("설치 안내를 닫거나 하단 광고를 보면 1초 주기 확인을 끝낸다", () => {
    // 2026-12-27: 배너는 InstallPwaCard 로 나뉘었고, 닫으면 문지기(InstallPwaBanner)가 통째로 내려 확인도 끝난다
    const src = read("src/components/InstallPwaCard.tsx");
    expect(src).toContain("if (adPresent) clearInterval(interval);");
    expect(src).toContain("return () => clearInterval(interval);");
    expect(src).toMatch(/const handleDismiss = \(\) => \{\n\s+onClose\(\);/);
    expect(read("src/components/InstallPwaBanner.tsx")).toContain("onClose={() => setOffer(null)}");
  });
});
