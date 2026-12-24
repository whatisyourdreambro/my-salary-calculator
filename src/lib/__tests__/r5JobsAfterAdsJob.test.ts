// R5 JOBS (2026-11-18) — /job 공무원 계열 9쪽 마지막 광고(MultiplexAd) 아래 계산기 한 줄 (RL-55, 10월 MI-12 e79b621ce 재착지).
//
// 운영자 질문 2(2026-11-13 예): 마지막 광고 아래 새 링크 줄은 동결기에도 허용(새 URL 없음).
// 공무원은 고용보험 적용 제외(고용보험법 제10조)·국민연금 대신 공무원연금 기여금이라 '4대보험' 대신 기여금·건강보험료·소득세로 쓴다
// (계산기도 기여금·건강보험·장기요양·소득세만 뺀다). 해시 프리셋(#general·#teacher·#police·#fire)은 계산기 Client.tsx 에 실재.
// 줄은 페이지의 마지막 광고 뒤에 있고, 대상 밖 직업에는 없으며, 광고 목록·순서는 그대로다.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ permanentRedirect: () => { throw new Error("redirect"); }, notFound: () => { throw new Error("not found"); } }));
vi.mock("@/components/AppLink", () => ({ default: ({ children, ...props }: { children: ReactNode }) => createElement("a", props, children) }));
vi.mock("@/components/AdPlacement", () => {
  const ad = (name: string) => {
    const MockAd = () => createElement("div", { "data-test-ad": name });
    MockAd.displayName = `MockAd(${name})`;
    return MockAd;
  };
  return { CalcResultAd: ad("calc-result"), InArticleAd: ad("in-article"), HomeTopAd: ad("home-top"), GuideMidAd: ad("guide-mid"), MultiplexAd: ad("multiplex") };
});
vi.mock("@/components/CoupangBanner", () => ({ default: () => createElement("div", { "data-test-ad": "coupang" }) }));
vi.mock("@/components/ShareSection", () => ({ default: () => null }));

import JobPage from "@/app/job/[slug]/page";

type Page = (p: { params: Promise<{ slug: string }> }) => Promise<ReactNode>;
const render = async (slug: string) => renderToStaticMarkup((await (JobPage as unknown as Page)({ params: Promise.resolve({ slug }) })) as never);
const ads = (h: string) => [...h.matchAll(/data-test-ad="([^"]+)"/g)].map((m) => m[1]);

const TARGETS: ReadonlyArray<[string, string]> = [
  ["civil-servant-9", "#general"],
  ["civil-servant-7", "#general"],
  ["civil-servant-5", "#general"],
  ["military-civilian", "#general"],
  ["elementary-teacher", "#teacher"],
  ["secondary-teacher", "#teacher"],
  ["kindergarten-teacher", "#teacher"],
  ["police-officer", "#police"],
  ["firefighter", "#fire"],
];

describe("R5 JOBS — /job 공무원 계열 → 공무원 월급 실수령액 계산기 (MultiplexAd 뒤)", () => {
  it.each(TARGETS)("%s → %s", async (slug, hash) => {
    const h = await render(slug);
    const at = h.indexOf('data-msy-module="job-after-ads"');
    expect(at).toBeGreaterThan(h.lastIndexOf('data-test-ad="multiplex"'));
    expect(h.slice(at)).toContain(`href="/calc/civil-servant-net-pay${hash}"`);
    expect(h.slice(at)).toContain("공무원연금 기여금·건강보험료·소득세를 뺀 금액");
    expect(h.slice(at)).not.toContain("4대보험");
    expect(h.slice(at).includes("(국공립 기준)")).toBe(slug === "kindergarten-teacher");
    expect(ads(h)).toEqual(["home-top", "calc-result", "in-article", "guide-mid", "coupang", "multiplex"]);
  });

  it.each(["soldier", "doctor", "professor", "nurse"])("%s 에는 없다", async (slug) => {
    const h = await render(slug);
    expect(h).not.toContain('data-msy-module="job-after-ads"');
    expect(ads(h).at(-1)).toBe("multiplex");
  });

  it("해시 프리셋 4종이 계산기에 실재한다", () => {
    const client = readFileSync(resolve(process.cwd(), "src/app/calc/civil-servant-net-pay/Client.tsx"), "utf8");
    for (const hash of new Set(TARGETS.map(([, h]) => h))) expect(client).toContain(`"${hash}":`);
  });
});
