// 비교 페이지 복지 환산액 문구 — 환산 항목 수 차이로 생긴 '약 746% 높음'·'약 22567% 높음' 같은 배율을 쓰지 않는다 (2026-12-25 검수)
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

const { stub } = vi.hoisted(() => ({ stub: () => null }));
vi.mock("@/components/AdPlacement", () => ({
  HomeTopAd: stub,
  CalcResultAd: stub,
  GuideMidAd: stub,
  SidebarAd: stub,
  InArticleAd: stub,
  MultiplexAd: stub,
  Display2Ad: stub,
  ResultAd: stub,
}));
vi.mock("@/components/CoupangBanner", () => ({ default: stub }));
vi.mock("@/components/CompareViewTracker", () => ({ default: stub }));
vi.mock("@/components/RelatedCalculators", () => ({ default: stub }));
vi.mock("@/components/ShareButtons", () => ({ default: stub }));
vi.mock("@/components/AppLink", () => ({
  default: ({ children, ...props }: { children: ReactNode }) => createElement("a", props, children),
}));
vi.mock("next/navigation", () => ({
  usePathname: () => "/salary-db",
  permanentRedirect: () => {
    throw new Error("redirect");
  },
}));

import ComparePage from "@/app/salary-db/compare/[slug]/page";
import { getComparePairs } from "@/lib/salary-data/companyComparePairs";

/** 복지 환산 카드의 비교 문장만 뽑는다. 카드가 없으면 null */
async function benefitsSentence(slug: string): Promise<string | null> {
  const html = renderToStaticMarkup(await ComparePage({ params: Promise.resolve({ slug }) }));
  const text = html.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<[^>]+>/g, "");
  return text.match(/복지 금전가치 \(연 환산\).*?개 항목\) — (.*?니다\.)/)?.[1] ?? null;
}

describe("비교 페이지 복지 환산액 문구", () => {
  it("차이가 300%를 넘으면 배율 없이 어느 쪽이 높은지만 쓴다", async () => {
    expect(await benefitsSentence("daewoo-enc-vs-lh")).toBe("대우건설이 더 높습니다.");
  });

  it("모든 비교 쌍에서 300%를 넘는 배율이 없고, 그 이하는 배율을 그대로 쓴다", async () => {
    const tooBig: string[] = [];
    let withPercent = 0;
    let withoutPercent = 0;
    for (const { slug } of getComparePairs()) {
      const sentence = await benefitsSentence(slug);
      if (!sentence) continue;
      const percent = sentence.match(/약 (\d+)% 높습니다/)?.[1];
      if (percent) withPercent++;
      else if (sentence.includes("더 높습니다")) withoutPercent++;
      if (percent && Number(percent) > 300) tooBig.push(`${slug}: ${sentence}`);
    }
    expect(tooBig).toEqual([]);
    expect(withPercent).toBeGreaterThan(100);
    expect(withoutPercent).toBeGreaterThan(50);
  }, 120_000);
});
