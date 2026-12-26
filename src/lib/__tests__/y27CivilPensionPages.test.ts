// 공무원 실수령 계산기·2026 봉급표·국민연금 인상·기초연금 쪽의 새해 전후 문구와 마지막 광고 아래 안내 (2026-12-25, pay-01)
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/calc/civil-servant-net-pay" }));
// 2027 봉급표가 공포되기 전의 화면을 본다 — 공포 뒤에는 미리보기가 '2026년보다 얼마 늘었나'로 바뀐다(pay2027Rehearsal.test.ts)
vi.mock("@/lib/payTablesFull2027", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/payTablesFull2027")>()),
  PAY_FULL_2027: null,
}));
vi.mock("@/lib/civilServantAllowances2027", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/civilServantAllowances2027")>()),
  ALLOWANCE_DECREE_2027: null,
}));

import CivilNetPayClient from "@/app/calc/civil-servant-net-pay/Client";
import CivilNetPayPage from "@/app/calc/civil-servant-net-pay/page";
import BasicPensionCalculator from "@/app/basic-pension-2026/Client";
import { CIVIL_DEFAULT_INPUT, computeCivilNetPay, previewCivilNetPay2027 } from "@/lib/civilServantNetPay";

const read = (path: string) => readFileSync(path, "utf8").replace(/\r\n/g, "\n");
/** 주석을 뺀 소스 — 화면에 나가는 문구만 본다 */
const visible = (path: string) => read(path).replace(/^\s*\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");

describe("2027 예산 통과(2026-12-02) 뒤 문구 — 공포 전후 어느 날에도 참", () => {
  it.each([
    "src/app/calc/civil-servant-net-pay/Client.tsx",
    "src/app/calc/civil-servant-net-pay/page.tsx",
    "src/app/civil-servant-pay-2026/page.tsx",
  ])("%s 에 정부안·국회 심의·상대 연도 표현이 없다", (path) => {
    expect(visible(path)).not.toMatch(/정부안|정부 예산안|국회 심의|12월 말 국무회의 (?:확정 전|의결 뒤)|12월 말 갱신|올해|내년|시행 중입니다/);
  });

  it("실수령 계산기 FAQ 는 예산 통과일과 확정 방법을 함께 적는다", () => {
    const html = renderToStaticMarkup(createElement(CivilNetPayPage));
    expect(html).toContain("총보수 3.9% 인상이 담긴 2027년 예산이 2026년 12월 2일 국회를 통과했고");
    expect(html).toContain("급수·호봉별 금액은 공무원보수규정이 공포되면 확정됩니다.");
  });
});

describe("실수령 계산기 2027 미리보기의 '2026 대비'", () => {
  it("기본 화면은 같은 추정 기준의 차액을 보여 준다", () => {
    const diff = previewCivilNetPay2027(CIVIL_DEFAULT_INPUT)!.net - computeCivilNetPay(CIVIL_DEFAULT_INPUT).net;
    expect(renderToStaticMarkup(createElement(CivilNetPayClient))).toContain(`+${diff.toLocaleString("ko-KR")}원`);
  });

  it("기준소득월액을 직접 입력해도 2026 쪽을 추정 기준으로 놓고 비교한다", () => {
    const src = read("src/app/calc/civil-servant-net-pay/Client.tsx");
    expect(src).toContain("effective.baseIncomeOverride ? computeCivilNetPay({ ...effective, baseIncomeOverride: null }, { year: CIVIL_PAY_YEAR, month }) : r");
    expect(src).toContain("p27.net - estimated.net");
    expect(src).not.toContain("p27.net - r.net");
  });
});

describe("국민연금 인상 계산기", () => {
  it("세후 월급 링크는 2027 표로 간다", () => {
    const src = read("src/app/calc/pension-hike-2027/page.tsx");
    expect(src).toContain('href="/table/2027/annual"');
    expect(src).not.toContain("/table/2026/annual");
  });
});

describe("기초연금 계산기", () => {
  const page = read("src/app/basic-pension-2026/page.tsx");

  it("신청 전 안내는 마지막 광고 아래에만 있다", () => {
    expect(page.indexOf('id="basic-pension-apply-title"')).toBeGreaterThan(page.lastIndexOf("<MultiplexAd />"));
  });

  it("수급 결정은 지자체가 한다 (기초연금법 제13조)", () => {
    for (const src of [page, read("src/app/basic-pension-2026/Client.tsx")]) {
      expect(src).not.toMatch(/국민연금공단(?:의 소득·재산 조사와)?\s+심사로/);
    }
  });

  it("가구 유형 단추는 선택 상태를 알리고, 금액 칸은 12자리까지 받는다", () => {
    const html = renderToStaticMarkup(createElement(BasicPensionCalculator));
    expect(html).toMatch(/role="group" aria-labelledby="ms-basic-pension-2026-household"/);
    expect(html.match(/aria-pressed="true"/g)).toHaveLength(1);
    expect(read("src/app/basic-pension-2026/Client.tsx").match(/maxLength=\{12\}/g)).toHaveLength(2);
  });
});
