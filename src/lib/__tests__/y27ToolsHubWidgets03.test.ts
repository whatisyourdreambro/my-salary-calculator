// tools-03 (2026-12-25): 부동산 도구·임베드 위젯 회귀 가드
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { runInNewContext } from "node:vm";
import { describe, expect, it, vi } from "vitest";
import { calcBonusNet } from "@/lib/bonusTaxCalc";
import { calcAcquisitionTax } from "@/lib/acquisitionTax";
import { GET as getBonus } from "@/app/widget/bonus/route";
import { GET as getDsr } from "@/app/widget/dsr/route";
import { GET as getMinimumWage } from "@/app/widget/minimum-wage/route";
import { GET as getYearEndTax } from "@/app/widget/year-end-tax/route";

vi.mock("@/components/AdPlacement", () => ({ CalcResultAd: () => null, GuideMidAd: () => null }));

/** 위젯의 첫 인라인 스크립트만 가짜 DOM 에서 돌린다(브라우저·네트워크·광고 없음) */
async function runWidget(get: () => Promise<Response>, values: Record<string, string>) {
  type El = { value: string; textContent: string; innerHTML: string; className: string; attrs: Record<string, string> } & Record<string, unknown>;
  const elements = new Map<string, El>();
  const getElementById = (id: string) => {
    if (!elements.has(id)) {
      const attrs: Record<string, string> = {};
      elements.set(id, {
        value: values[id] ?? "", textContent: "", innerHTML: "", className: "", attrs,
        setAttribute: (k: string, v: string) => { attrs[k] = v; },
        removeAttribute: (k: string) => { delete attrs[k]; },
        addEventListener() {},
      });
    }
    return elements.get(id)!;
  };
  const html = await (await get()).text();
  runInNewContext(html.match(/<script>([\s\S]*?)<\/script>/)![1], { document: { getElementById } }, { timeout: 2000 });
  return getElementById;
}

describe("성과급 위젯 — 10만원 간격 공제표", () => {
  // 100만원 간격이던 때는 세액공제 한도가 꺾이는 연봉에서 공제가 최대 12.9만원 달랐다
  it.each([[7030, 100], [6000, 1030], [12060, 500], [11000, 1060], [5000, 1000]])("연봉 %i만 + 성과급 %i만: 엔진과 1만원 이내", async (s, b) => {
    const el = await runWidget(getBonus, { salary: String(s), bonus: String(b) });
    const shown = Number(el("ded").innerHTML.replace(/<.*$/, "").replace(/,/g, ""));
    expect(Math.abs(shown - calcBonusNet(s * 10_000, b * 10_000).totalDeductions / 10_000)).toBeLessThanOrEqual(1);
  });

  it("처음 화면부터 입력 칸에 aria-valuenow 가 있다", async () => {
    const el = await runWidget(getBonus, { salary: "5,000", bonus: "1,000" });
    expect(el("salary").attrs["aria-valuenow"]).toBe("5000");
  });
});

describe("위젯 문구 — 해가 바뀌어도 맞는 말", () => {
  it("최저임금 카드에 '현행'이 없고 연도와 적용 기간만 적는다", async () => {
    const html = await (await getMinimumWage()).text();
    expect(html).not.toContain("현행");
    expect(html).toContain("2027 (2027.1.1~)");
    expect(html).toContain("2026 (~2026.12.31)");
  });
  it("연말정산 카드에 '올해'가 없다", async () => {
    const html = await (await getYearEndTax()).text();
    expect(html).not.toContain("올해");
    expect(html).toContain('id="resLabel">결정세액(추정)<');
  });
  it("DSR 위젯은 제목에 연도를 박지 않고, 스트레스 금리를 넣지 않았다고 밝힌다", async () => {
    const html = await (await getDsr()).text();
    expect(html).toContain("<title>DSR 대출 한도 계산기 — 머니샐러리</title>");
    expect(html).toContain("스트레스 금리와 기존 대출 원리금을 넣지 않아");
  });
});

describe("증여세·취득세 계산기 첫 화면", () => {
  it("결과가 투명하지 않은 HTML 로 나오고, 선택 버튼에 묶음 이름과 선택 상태가 있다", async () => {
    const Gift = (await import("@/app/tools/real-estate/gift-tax/page")).default;
    const Acq = (await import("@/app/tools/real-estate/acquisition-tax/page")).default;
    const gift = renderToStaticMarkup(createElement(Gift));
    const acq = renderToStaticMarkup(createElement(Acq));
    for (const html of [gift, acq]) {
      expect(html).not.toContain("opacity:0");
      expect(html).toContain('role="status"');
    }
    expect(gift).toContain("4,850,000"); // 성년 자녀 1억: (1억 − 5천만) × 10% × 97%
    expect(gift.match(/aria-pressed="true"/g)).toHaveLength(3);
    for (const id of ["gift-relation-label", "gift-age-label", "gift-marriage-label"]) expect(gift).toContain(`aria-labelledby="${id}"`);
    expect(acq).toContain("85㎡ 초과 (농특세 0.2%)");
    expect(calcAcquisitionTax(500_000_000, false, "apt", true).agriSpecial).toBe(3_000_000); // 8% 가정이면 0.6%
  });
});
