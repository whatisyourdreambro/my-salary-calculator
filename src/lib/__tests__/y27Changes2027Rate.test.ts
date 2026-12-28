// /tax-reform-2026 — 고용보험 근로자 부담이 1.0% 로 공포된 날의 모습(2026-12-27). 정본 요율 한 줄만 바꿔도 숫자·문장·표가 함께 바뀌는지 본다.
// 고용노동부공고 제2026-450호(2026-09-22 입법예고, 2027-01-01 시행 예정). 2026년 12월 27일까지는 공포되지 않았다.
import { createElement, type AnchorHTMLAttributes } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/taxConstants2027", async (original) => {
  const real = await original<typeof import("@/lib/taxConstants2027")>();
  return { ...real, INSURANCE_RATES_2027: { ...real.INSURANCE_RATES_2027, EMPLOYMENT_INSURANCE: 0.01 } };
});
vi.mock("@/components/AppLink", () => ({ default: (props: AnchorHTMLAttributes<HTMLAnchorElement>) => createElement("a", props) }));
vi.mock("@/components/AdPlacement", () => ({ HomeTopAd: () => null, InArticleAd: () => null, CalcResultAd: () => null, GuideMidAd: () => null, MultiplexAd: () => null }));
vi.mock("@/components/CoupangBanner", () => ({ default: () => null }));
vi.mock("@/components/ShareButtons", () => ({ default: () => null }));
vi.mock("@/components/RelatedCalculators", () => ({ default: () => null }));

import Page, { metadata } from "@/app/tax-reform-2026/page";
import * as C from "@/lib/changes2027";

const text = renderToStaticMarkup(createElement(Page)).replace(/<script[\s\S]*?<\/script>/g, "").replace(/<!-- -->/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

describe("고용보험 1.0% 판", () => {
  it("월급 300만원은 11,320원 줄고(고용보험 3,000원), 첫 화면·설명·질문이 같은 값을 말한다", () => {
    expect(C.EXAMPLE).toMatchObject({ y2027: 2_615_380, less: 11_320, pension: 7_500, care: 820, employment: 3_000 });
    expect(text).toContain("월급에서 떼는 국민연금·장기요양·고용보험료는 늘어납니다.");
    expect(text).toContain("월급 300만원이면 한 달 실수령이 11,320원 줄어듭니다.");
    expect(text).toContain("국민연금이 7,500원, 장기요양보험료가 820원, 고용보험료가 3,000원 늘기 때문입니다.");
    const description = metadata.description as string;
    expect(description).toContain("월 11,320원 줄어듭니다");
    expect([...description].length).toBeLessThanOrEqual(126);
  });

  it("대기 줄과 '공포되지 않아' 문장이 사라지고 날짜순 표에 한 줄이 생긴다", () => {
    expect(C.EMPLOYMENT_OPEN).toBe(false);
    expect(C.OPEN_ITEMS.some((i) => i.id === "employment-rate")).toBe(false);
    expect(text).not.toMatch(/인상안이|개정안이 공포되면/);
    const january = C.DATED_CHANGES[0].rows;
    expect(january.find((r) => r.id === "employment-rate")).toMatchObject({ before: "0.9%", after: "1.0%" });
    expect(january.slice(0, 5).map((r) => r.id)).toEqual(["minimum-wage", "freelancer", "pension", "long-term-care", "employment-rate"]);
  });
});
