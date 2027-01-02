// R5 AFTERADS (2026-11-18, RL-32 재착지 — 10월 CB-16 de37928ad·605fdc4ae, SJ-02·SE-06 c40f74d43·7604b9581)
// 성과급 계산기 8쪽의 마지막 광고 아래 링크 줄 — 전망·비교 가이드와 실지급률 리포트. 성과급 사실은 보도 기준과 매체를 밝힌다.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

const nav = vi.hoisted(() => ({ pathname: null as string | null }));
vi.mock("next/navigation", () => ({ usePathname: () => nav.pathname }));

import CalcAfterAdsLink from "@/components/CalcAfterAdsLink";
import LinksView from "@/components/calc-after/LinksView";
import { CALC_AFTER_ADS_LINKS, calcAfterAdsFactsFor, calcAfterAdsLinkFor } from "@/components/calc-after/all";
import { AGREEMENT_2026, PS_HISTORY } from "@/app/calc/sk-hynix-bonus/psData";
import { TOPIC_NEXT_STEPS } from "@/lib/topicNextSteps";

const render = (pathname: string) => {
  nav.pathname = pathname;
  const links = calcAfterAdsLinkFor(pathname), facts = calcAfterAdsFactsFor(pathname);
  // 글이 있는 쪽은 자기 글만 next/dynamic 으로 받는다 — 여기서는 같은 그림(LinksView)에 글을 바로 넣어 본다
  return renderToStaticMarkup(links || facts ? createElement(LinksView, { links, facts }) : createElement(CalcAfterAdsLink));
};

const BONUS_PAGES = [
  "/calc/bonus-calculators",
  "/calc/samsung-bonus",
  "/calc/sk-hynix-bonus",
  "/calc/hyundai-bonus",
  "/calc/kia-bonus",
  "/calc/lg-energy-bonus",
  "/calc/lg-display-bonus",
  "/calc/posco-bonus",
];

describe("성과급 계산기 → 전망·비교 가이드·리포트 링크 (RL-32)", () => {
  it("경로별 대상·순서 스냅숏 (RL-38 두 줄 포함 — 삼성·SK 모두 둘째 다음)", () => {
    const snap = Object.fromEntries(BONUS_PAGES.map((p) => [p, (CALC_AFTER_ADS_LINKS.get(p) ?? []).map((i) => i.href)]));
    expect(snap).toEqual({
      // 10월 S18 의 /calc/bonus-home-plan 줄은 뺐다 — 같은 목적지를 TopicNextSteps 가 다른 쪽에서 이미 링크한다
      "/calc/bonus-calculators": ["/insights/bonus-payout-history-2026"],
      "/calc/samsung-bonus": [
        "/guides/samsung-opi-forecast-2027",
        "/guides/samsung-opi-tai-complete-2026",
        "/guides/samsung-bonus-treasury-stock-15-trillion-2026",
        "/guides/it-rsu-vs-cash-bonus-2026",
      ],
      // 2027-01-01: 삼성·SK 의 지급일·지급률 표(/insights/bonus-payout-history-2026) 줄은 '이어서 확인할 내용' 상자로 옮겼다
      "/calc/sk-hynix-bonus": [
        "/guides/sk-hynix-ps-forecast-2027",
        "/calc/bonus-dc-pension", // 2026-12-26 성과급 퇴직연금(DC) 계산기
        "/guides/sk-hynix-ps-history-2026-prospect",
        "/guides/samsung-vs-sk-hynix-stock-bonus-2026",
      ],
      "/calc/hyundai-bonus": ["/guides/lg-hyundai-posco-bonus-2026", "/calc/bonus-dc-pension"], // 2027-01-02 노사가 합의한 퇴직연금 적립
      "/calc/kia-bonus": ["/guides/lg-hyundai-posco-bonus-2026", "/insights/bonus-payout-history-2026"],
      "/calc/lg-energy-bonus": ["/guides/lg-hyundai-posco-bonus-2026"],
      "/calc/lg-display-bonus": ["/guides/lg-hyundai-posco-bonus-2026"],
      "/calc/posco-bonus": ["/guides/lg-hyundai-posco-bonus-2026"],
    });
  });

  it("같은 비교 가이드로 가는 다섯 줄은 문장이 모두 다르다(유사 템플릿 신호 완화)", () => {
    const befores = ["/calc/hyundai-bonus", "/calc/kia-bonus", "/calc/lg-energy-bonus", "/calc/lg-display-bonus", "/calc/posco-bonus"].map(
      (p) => CALC_AFTER_ADS_LINKS.get(p)![0].before,
    );
    expect(new Set(befores).size).toBe(5);
  });

  it("성과급 수치가 든 문장은 '(매체 보도 기준)' 또는 공식 출처를 밝힌다", () => {
    for (const p of BONUS_PAGES) {
      for (const item of CALC_AFTER_ADS_LINKS.get(p) ?? []) {
        if (!/\d+%|\d+주|만원/.test(item.before)) continue;
        expect(item.before, `${p}: ${item.before}`).toMatch(/\((?:[^()]*·)?[^()]+ 보도 기준\)|\(국세청[^()]*\)/);
      }
    }
  });

  it("삼성 첫 줄은 특별경영성과급 시기를 3월 말~4월 초(보도 기준)로 적고, OPI 와 같은 1월 지급처럼 쓰지 않는다", () => {
    const first = CALC_AFTER_ADS_LINKS.get("/calc/samsung-bonus")![0].before;
    expect(first).toContain("3월 말~4월 초 특별경영성과급(아이뉴스24 보도 기준)");
    expect(first).not.toMatch(/1월 OPI와 특별경영성과급/);
  });

  it("LG에너지솔루션 줄은 최대 75%(뉴스웨이)", () => {
    expect(CALC_AFTER_ADS_LINKS.get("/calc/lg-energy-bonus")![0].before).toContain("최대 75%(뉴스웨이 보도 기준)");
  });

  it("SK 줄의 PS 지급률·지급일·지급 비율은 psData 정본과 같다", () => {
    const ps2025 = PS_HISTORY.find((r) => r.year === 2025)!;
    const line = CALC_AFTER_ADS_LINKS.get("/calc/sk-hynix-bonus")!.find((i) => i.href === "/guides/sk-hynix-ps-history-2026-prospect")!.before;
    expect(line).toContain(`기본급의 ${(ps2025.psRatePct ?? 0).toLocaleString("ko-KR")}%(2026년 2월 5일 지급)`);
    expect(ps2025.note).toContain("2026-02-05");
    const n = AGREEMENT_2026.newSplit;
    expect(line).toContain(`현금 ${n.cashNowPct}%·자사주 ${n.stockNowPct}%에 1·2년 뒤 자사주 ${n.stockYear1Pct}%씩`);
    expect(n.stockYear2Pct).toBe(n.stockYear1Pct);
    expect(AGREEMENT_2026.status).toBe("ratified");
  });

  it("링크 줄 대상은 같은 쪽의 TopicNextSteps 상자와 겹치지 않는다", () => {
    for (const p of BONUS_PAGES) {
      const boxed = new Set(TOPIC_NEXT_STEPS[p] ?? []);
      for (const item of CALC_AFTER_ADS_LINKS.get(p) ?? []) expect(boxed.has(item.href), `${p} → ${item.href}`).toBe(false);
    }
  });

  it("삼성은 기준표 1 + 링크 4(RL-38 포함), 허브는 링크 1 을 서버 HTML 에 낸다(기준표가 링크 줄보다 먼저)", () => {
    const html = render("/calc/samsung-bonus");
    expect(html.indexOf("calc-after-ads-facts")).toBeLessThan(html.indexOf('href="/guides/samsung-opi-forecast-2027"'));
    expect(html.match(/data-msy-module="calc-after-ads"/g)).toHaveLength(4);
    expect(render("/calc/bonus-calculators").match(/data-msy-module="calc-after-ads"/g)).toHaveLength(1);
  });
});
