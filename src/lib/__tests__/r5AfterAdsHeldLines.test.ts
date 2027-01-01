// R5 AFTERADS (2026-11-18, RL-38 — 10월 c40f74d43 삼성②·SK③, 7604b9581 이 증권거래세 오기 정정 전이라 보류)
// 두 줄은 이 단위의 마지막 커밋이고, 통합은 대상 가이드 2편의 증권거래세 0.20% 정정(GUIDESB)이 들어가는 묶음에서만 싣는다.
import { describe, expect, it } from "vitest";

import { CALC_AFTER_ADS_LINKS } from "@/components/calc-after/all";

describe("보류했던 삼성②·SK③ 링크 줄 (RL-38)", () => {
  // 2027-01-01: 두 쪽의 실지급률 리포트 줄은 '이어서 확인할 내용' 상자로 옮겼다(topicNextSteps.ts) — 이웃한 줄만 달라졌다
  it("삼성 셋째 줄은 OPI·TAI 총정리 다음, 주식과 현금 세금 비교 앞에서 자사주 15조 가이드로 간다", () => {
    const hrefs = CALC_AFTER_ADS_LINKS.get("/calc/samsung-bonus")!.map((i) => i.href);
    const at = hrefs.indexOf("/guides/samsung-bonus-treasury-stock-15-trillion-2026");
    expect(at).toBe(hrefs.indexOf("/guides/samsung-opi-tai-complete-2026") + 1);
    expect(hrefs[at + 1]).toBe("/guides/it-rsu-vs-cash-bonus-2026");
  });

  it("SK 셋째 줄은 연도별 지급률 다음 맨 끝에서 삼성 vs SK 비교 가이드로 간다", () => {
    const hrefs = CALC_AFTER_ADS_LINKS.get("/calc/sk-hynix-bonus")!.map((i) => i.href);
    expect(hrefs.at(-1)).toBe("/guides/samsung-vs-sk-hynix-stock-bonus-2026");
    expect(hrefs.at(-2)).toBe("/guides/sk-hynix-ps-history-2026-prospect");
  });

  it("두 줄의 성과급 사실은 매체 보도 기준이고, 다시 확인하지 못한 '3분의 1 즉시 매도'는 쓰지 않는다", () => {
    const lines = [
      ...CALC_AFTER_ADS_LINKS.get("/calc/samsung-bonus")!.filter((i) => i.href.includes("treasury-stock")),
      ...CALC_AFTER_ADS_LINKS.get("/calc/sk-hynix-bonus")!.filter((i) => i.href.includes("samsung-vs-sk-hynix")),
    ];
    expect(lines).toHaveLength(2);
    for (const l of lines) {
      expect(l.before).toMatch(/\([^()]*파이낸셜뉴스[^()]* 보도 기준\)/);
      expect(l.before).not.toContain("3분의 1");
      expect(l.before).not.toContain("전액");
    }
  });
});
