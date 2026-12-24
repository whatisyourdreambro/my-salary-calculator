import { describe, expect, it } from "vitest";
import { guideCards } from "@/lib/guidesMeta.generated";
import { normalizeOgParams } from "@/lib/ogImageCache";

const title = (value: string) => normalizeOgParams(new URLSearchParams({ type: "guide", title: value })).get("title");

describe("공유 그림 제목의 이모지", () => {
  it("그림 글꼴에 없는 이모지를 빼고 글자는 그대로 둔다", () => {
    expect(title("간호사 연봉 2026: 신규·5년차·수간호사 월급 실수령액 표 💉")).toBe("간호사 연봉 2026: 신규·5년차·수간호사 월급 실수령액 표");
    expect(title("전월세 전환율: 🏘️ 집주인 요구가 적정할까?")).toBe("전월세 전환율: 집주인 요구가 적정할까?");
    expect(title("해외주식 양도소득세 🇺🇸")).toBe("해외주식 양도소득세");
    expect(title("★ 연봉 → 실수령 ① 3.3% (세후)")).toBe("★ 연봉 → 실수령 ① 3.3% (세후)");
  });

  it("이모지만 있는 제목은 기본 제목으로 돌아간다", () => {
    expect(title("💰💸")).toBeNull();
  });

  it("모든 가이드 제목이 이모지 없이 그려진다", () => {
    expect(guideCards.length).toBeGreaterThan(250);
    for (const guide of guideCards) {
      const drawn = title(guide.title);
      expect(drawn, guide.slug).toBeTruthy();
      expect(drawn, guide.slug).not.toMatch(/[\u{1F000}-\u{1FAFF}\u{FE0F}\u{200D}]/u);
    }
  });
});
