// 성과급 리포트의 출처 칸·CSV 에 코드 파일 이름이 보이지 않는다
import { describe, expect, it } from "vitest";
import { visibleBonusSource } from "@/app/insights/_lib/reportDatasetMeta";
import { BONUS_PROFILES } from "@/data/bonusData";

describe("visibleBonusSource", () => {
  it("파일 이름 메모만 빼고 출처는 남긴다", () => {
    expect(visibleBonusSource("서울경제 2022 LG화학 850% 보도 (page.tsx 출처)")).toBe("서울경제 2022 LG화학 850% 보도");
    expect(visibleBonusSource("포스코 직고용 보도 (국민일보·부산일보 — page.tsx 출처)")).toBe("포스코 직고용 보도 (국민일보·부산일보)");
    expect(visibleBonusSource("공개 보도 (Client.tsx 시나리오 전사)")).toBe("공개 보도");
    expect(visibleBonusSource("머니S 단독 2024-07-09")).toBe("머니S 단독 2024-07-09");
  });

  it("모든 기록에서 파일 이름이 사라지고 빈 출처가 없으며 괄호가 짝이 맞는다", () => {
    for (const { nameKo, payouts } of BONUS_PROFILES)
      for (const pay of payouts) {
        const text = visibleBonusSource(pay.source);
        expect(text, nameKo).not.toMatch(/\.tsx?|PS_HISTORY|SOURCES/);
        expect(text.length, nameKo).toBeGreaterThan(3);
        expect(text.split("(").length, text).toBe(text.split(")").length);
      }
  });
});
