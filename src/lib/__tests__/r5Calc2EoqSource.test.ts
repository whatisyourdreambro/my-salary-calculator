// R5 CALC2 (2026-11-18) N2-simple-calc-06 1단계(simple-calc-b06-F02) — /calc/inventory-order-quantity '공식 계산방법 참고' 링크.
// ocw.ump.edu.my 는 도메인이 없어(NXDOMAIN, 2026-11-18 다시 확인) 죽은 링크였다. 비슷한 길이의 영문 위키백과 EOQ 항목으로 바꾼다.
// 이 블록은 calc/layout 의 InArticleAd·CoupangBanner·HomeTopAd 위다. 링크 줄은 min-h-11(44px) 안에서 14px 두 줄(40px)까지
// 높이가 그대로이고, 새 제목은 종전보다 좁다(500 굵기 256.80 -> 254.78px, 150~1000px 줄 수 증가 0). 이 커밋만 되돌리면 이 파일도 빠진다.
import { describe, expect, it } from "vitest";
import { getCalculatorBySlug } from "@/lib/simpleCalculators";

describe("경제적 발주량 계산기 출처 링크", () => {
  it("살아 있는 위키백과 EOQ 항목 하나, publishedAt 은 그대로(링크 교체)", () => {
    const c = getCalculatorBySlug("inventory-order-quantity");
    expect(c?.sources).toEqual([{ title: "Wikipedia(영문) — 경제적 발주량(EOQ) 모형", url: "https://en.wikipedia.org/wiki/Economic_order_quantity" }]);
    expect(new URL(c?.sources?.[0]?.url ?? "").host).toBe("en.wikipedia.org");
    expect(c?.publishedAt).toBe("2026-09-10");
  });
});
