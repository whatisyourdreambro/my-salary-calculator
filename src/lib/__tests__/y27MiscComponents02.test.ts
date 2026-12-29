import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import FreelancerCalculator from "@/components/FreelancerCalculator";
import NumberStepper from "@/components/NumberStepper";
import { calculateNetSalary2026 } from "@/lib/calculator";

const read = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8").replace(/\r\n/g, "\n");

// 2026-12-27: 막대 차트(recharts)를 고리와 항목 목록으로 바꿨다 — 지키는 것은 같다: 금액이 잘리지 않고, 칸 높이가 그대로다.
describe("홈 프리랜서 탭 그림 (misc-02, 2026-12-25)", () => {
  const src = read("src/components/FreelancerCalculator.tsx");
  const html = renderToStaticMarkup(createElement(FreelancerCalculator));

  it("항목마다 이름과 금액이 함께 있고 한 줄을 넘기지 않으며, 0원인 항목은 적지 않는다", () => {
    expect(html).toMatch(/소득세<\/span><b[^>]*><span data-ms-number="">60,000원/);
    expect(html).toMatch(/지방소득세<\/span><b[^>]*><span data-ms-number="">6,000원/);
    expect(html).not.toContain("국민연금");
    expect(src).toContain('className="flex items-center justify-between gap-2 whitespace-nowrap');
    expect(html).toContain('aria-label="실수령 98%, 세금 2%"');
  });

  it("그림 칸 높이는 그대로다 — 아래 광고 자리가 움직이지 않는다", () => {
    expect(src).toContain('className="mt-4 flex h-48 items-center');
    expect(src).not.toContain("recharts");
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
  // 2026-12-27: 막대 차트(recharts) 대신 고리와 줄마다의 막대 — 색은 모두 payParts 한 곳에서 온다
  it("고리·상세 공제 내역이 결과 카드·홈과 같은 색 이름을 쓰고, 차트 묶음을 더는 받지 않는다", () => {
    for (const [name, key] of [["국민연금", "pension"], ["건강보험", "health"], ["장기요양", "health"], ["고용보험", "work"], ["소득세", "tax"], ["지방소득세", "tax"]]) {
      expect(src).toMatch(new RegExp(`label: "${name}".*color: "${key}"`));
    }
    expect(src).toContain("payGroups(result)");
    expect(src).not.toMatch(/recharts|next\/dynamic|#0145F2/);
  });
});

describe("놀이 페이지 뒷정리 (misc-02, 2026-12-25)", () => {
  it("월드컵은 페이지를 떠나면 타이머와 축하 효과를 멈추고, 움직임 줄이기 설정을 따른다", () => {
    const src = read("src/components/IdealTypeWorldCup.tsx");
    expect(src).toContain("clearTimeout(transitionTimer.current);");
    // 2026-12-27: 화면 전체에 3초 뿌리던 색종이(광고 위도 지나갔다)를 카드 둘레에서 한 번 터지는 Cheer 로 — 광고 가까이나 동작 줄이기에서는 터지지 않는다
    expect(src).not.toContain("canvas-confetti");
    expect(src).toContain("<Cheer after={900}");
    expect(read("src/components/play/Cheer.tsx")).toContain("return () => clearTimeout(timer);");
    expect(read("src/lib/motion/burst.ts")).toMatch(/if \(!from \|\| calm\(\)/);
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
