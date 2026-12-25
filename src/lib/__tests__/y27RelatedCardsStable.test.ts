// 가이드 아래쪽 '더 깊이 알아보고 싶다면' 카드 여섯 장은 광고 위에 있다 — 고르는 글이 바뀌면 카드 글자 수가 달라져 아래 광고가 움직인다.
// 2027년으로 넘기며 일곱 편의 연도 꼬리표만 바꿨는데 67편의 카드가 다른 글로 바뀌었다(새해 판 측정, 2026-12-25).
// 고르는 결과를 12월 판과 같게 고정한다. 꼬리표나 분류를 일부러 바꿀 때는 광고 위치를 잰 뒤 이 값을 새로 적는다.
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { koGuides } from "@/lib/guidesContent";
import { relationTags } from "@/lib/guideDiscovery";
import { getRelatedGuides } from "@/lib/relatedGuides";

describe("관련 글 카드", () => {
  it("12월 판과 같은 글을 고른다 (모든 가이드)", () => {
    const rows = koGuides
      .map((g) => `${g.slug}:${getRelatedGuides({ currentSlug: g.slug, category: g.category, tags: g.tags }).map((x) => x.slug).join(",")}`)
      .sort((a, b) => (a.split(":")[0] < b.split(":")[0] ? -1 : 1));
    expect(createHash("sha256").update(rows.join("\n")).digest("hex").slice(0, 16)).toBe("d26e60469d9a8557");
  });

  it("연도 꼬리표를 바꾼 글만 종전 꼬리표로 본다", () => {
    expect(relationTags("minimum-wage-2026", ["최저임금", "2027년"])).toEqual(["최저임금", "2026년"]);
    expect(relationTags("sk-hynix-ps-forecast-2027", ["2027"])).toEqual(["2027"]);
  });
});
