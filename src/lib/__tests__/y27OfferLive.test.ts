// 이직 오퍼 비교 — 넣는 대로 보이는 답 (2026-12-28). 금액은 단추를 눌러 보는 자세한 비교와 같은 엔진의 값이어야 한다.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { compareOffers, initialOfferComparisonState, offerComparisonReducer, type OfferInput } from "@/lib/offerComparison";
import { firstEmpty, gapWords, leadOf, liveOffers } from "@/lib/offerLive";
import { OFFER_NAMES_KEY, takeOfferNames } from "@/lib/offerNames";

vi.mock("next/navigation", () => ({ usePathname: () => "/calc/offer-compare" }));

const settings = initialOfferComparisonState.settings;
const offer = (id: number, salary: string, more: Partial<OfferInput> = {}): OfferInput => ({ id, companyName: `${"ABC"[id - 1]} 회사`, salary, bonus: "", overtime: "", ...more });

describe("넣는 대로 보이는 답", () => {
  it("둘 다 넣으면 자세한 비교와 똑같은 값이다", () => {
    const offers = [offer(1, "42,000,000", { bonus: "6,000,000" }), offer(2, "45,000,000")];
    const live = liveOffers(offers, settings);
    const full = compareOffers(offers, settings);
    if (!full.ok) throw new Error(full.error);
    expect(live.problem).toBeNull();
    expect(live.comparison).toEqual(full.comparison);
    for (const row of live.rows) expect(row?.monthlyNet).toBe(full.comparison.results.find((result) => result.id === row?.id)?.monthlyNet);
    const lead = leadOf(live.rows)!;
    expect(lead.lead?.id).toBe(1);
    expect(lead.month).toBe(full.comparison.results[0].monthlyNet - full.comparison.results[1].monthlyNet);
    expect(lead.year).toBe(lead.month * 12);
    expect(lead.gross).toBe(3_000_000);
  });

  it("하나만 넣어도 그 오퍼의 월 실수령이 보이고, 자세한 비교는 아직 없다", () => {
    const live = liveOffers([offer(1, "42,000,000"), offer(2, "")], settings);
    expect(live.rows[1]).toBeNull();
    expect(live.comparison).toBeNull();
    expect(live.problem).toBeNull();
    expect(leadOf(live.rows)).toBeNull();
    const both = liveOffers([offer(1, "42,000,000"), offer(2, "45,000,000")], settings);
    expect(live.rows[0]).toEqual(both.rows[0]);
  });

  it("비어 있는 첫 칸을 찾는다", () => {
    expect(firstEmpty([offer(1, ""), offer(2, "")])).toBe(0);
    expect(firstEmpty([offer(1, "42,000,000"), offer(2, "0")])).toBe(1);
    expect(firstEmpty([offer(1, "42,000,000"), offer(2, "45,000,000")])).toBe(-1);
  });

  it("셀 수 없으면 어느 오퍼 때문인지 말한다", () => {
    const live = liveOffers([offer(1, "42,000,000"), offer(2, "4,200")], settings);
    expect(live.rows[1]).toBeNull();
    expect(live.problem).toMatch(/^B 회사의 /);
    expect(liveOffers([offer(1, "42,000,000"), offer(2, "4,200", { companyName: " " })], settings).problem).toMatch(/^오퍼 2의 /);
    // 가족 수가 어긋나면 오퍼 탓으로 돌리지 않는다
    expect(liveOffers([offer(1, "42,000,000"), offer(2, "45,000,000")], { ...settings, children: 2 }).problem).toMatch(/^공통 조건/);
  });

  it("같은 금액이면 앞선 쪽이 없다", () => {
    const live = liveOffers([offer(1, "42,000,000"), offer(2, "42,000,000")], settings);
    expect(leadOf(live.rows)).toEqual({ lead: null, month: 0, year: 0, gross: 0 });
  });

  it("세전 차이와 세후 차이를 한 줄로 적는다", () => {
    expect(gapWords({ year: 2_220_000, gross: 3_000_000 })).toBe("1년이면 세전 300만원, 세후 222만원 차이예요.");
    expect(gapWords({ year: 2_220_000, gross: 0 })).toBe("1년이면 222만원 차이예요.");
    expect(gapWords({ year: 1_200, gross: 3_000 })).toBe("세금과 4대보험을 뺀 예상 금액이에요.");
  });
});

describe("고르는 쪽에서 넘어온 두 회사의 이름", () => {
  const storage = (value: string | null) => {
    const kept = new Map(value === null ? [] : [[OFFER_NAMES_KEY, value]]);
    return { getItem: (key: string) => kept.get(key) ?? null, removeItem: (key: string) => void kept.delete(key), kept };
  };

  it("한 번 읽고 지운다", () => {
    const box = storage(JSON.stringify(["토스", "한화오션"]));
    expect(takeOfferNames(box)).toEqual(["토스", "한화오션"]);
    expect(box.kept.size).toBe(0);
    expect(takeOfferNames(box)).toBeNull();
  });

  it("엉뚱한 값은 버린다", () => {
    for (const bad of ["", "{", "[]", '["한 곳"]', '["a",1]', '["",""]', JSON.stringify(["가".repeat(61), "나"])]) expect(takeOfferNames(storage(bad)), bad).toBeNull();
  });
});

describe("화면", () => {
  it("오퍼 둘이 먼저, 답이 그다음, 공통 조건은 접힌 채 마지막에 온다", async () => {
    const { default: SalaryComparator } = await import("@/components/SalaryComparator");
    const html = renderToStaticMarkup(createElement(SalaryComparator));
    const at = (text: string) => { const found = html.indexOf(text); expect(found, text).toBeGreaterThan(-1); return found; };
    expect(at('aria-label="오퍼 1 계약 연봉 (세전)"')).toBeLessThan(at('aria-label="오퍼 2 계약 연봉 (세전)"'));
    expect(at('aria-label="오퍼 2 계약 연봉 (세전)"')).toBeLessThan(at('id="offer-live"'));
    expect(at('id="offer-live"')).toBeLessThan(at("모든 오퍼에 적용할 조건"));
    expect(html).toContain("비과세 월 20만원 · 부양가족 없음");
    expect(html).not.toMatch(/<details[^>]* open/);
    expect(html.match(/class="ms-lane"/g)).toHaveLength(2);
    expect(html).toContain("자세히 비교하기");
    // 두 개일 때는 지울 것이 없다
    expect(html).not.toContain("지우기");
  });

  it("셋째 오퍼를 더하고 지우는 일은 종전 규칙 그대로다", () => {
    const three = offerComparisonReducer(initialOfferComparisonState, { type: "add" });
    expect(three.offers.map((item) => item.id)).toEqual([1, 2, 3]);
    expect(offerComparisonReducer(three, { type: "remove", id: 2 }).offers.map((item) => item.id)).toEqual([1, 3]);
    expect(offerComparisonReducer(initialOfferComparisonState, { type: "remove", id: 2 })).toBe(initialOfferComparisonState);
  });
});
