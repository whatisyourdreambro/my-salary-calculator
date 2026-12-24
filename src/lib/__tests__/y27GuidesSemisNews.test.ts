// 2026-12-25 — 반도체 성과급 뉴스 6편이 '정해지지 않음·예정' 대신 이미 확정된 사실로 답하는지 지킨다.
import { describe, expect, it } from "vitest";

import { semiconductorBonusNews202609Guides } from "@/lib/guides/semiconductor-bonus-news-2026-09";
import { semiconductorBonusNews202610Guides } from "@/lib/guides/semiconductor-bonus-news-2026-10";

const guides = [...semiconductorBonusNews202609Guides, ...semiconductorBonusNews202610Guides];
const get = (slug: string) => {
  const g = guides.find((x) => x.slug === slug);
  if (!g) throw new Error(slug);
  return `${g.title}\n${g.description}\n${g.content}`;
};

const HYNIX = "sk-hynix-bonus-renegotiation-sept-2026";
const HYNIX_CASH = "sk-hynix-ps-cash-vs-stock-scenarios-2026";
const TREASURY = "samsung-bonus-treasury-stock-15-trillion-2026";
const VERSUS = "samsung-vs-sk-hynix-stock-bonus-2026";
const PREVIEW = "samsung-special-bonus-q3-preview-2027";

describe("반도체 성과급 뉴스 — 확정된 사실 반영", () => {
  it("여섯 편 모두 지나간 시점의 '아직 모름' 문구가 없다", () => {
    for (const g of guides) {
      const text = get(g.slug);
      for (const old of [
        "9월 3일 현재", "9월 3일 기준", "재교섭 일정", "11월 21일", "[9/16 업데이트]", "→ 9/16 가결",
        "컨센서스 109", "확정될 예정", "0.15%", "60조~80조원", "60~80조원", "올해", "내년",
      ]) {
        expect(text, `${g.slug}: ${old}`).not.toContain(old);
      }
    }
  });

  it("SK하이닉스 두 편은 9/16 가결안(현금 50%+자사주 50%)을 기준으로 답한다", () => {
    expect(get(HYNIX)).toContain("50% = 3억 5,000만원");
    expect(get(HYNIX)).toContain("30% = 2억 1,000만원");
    expect(get(HYNIX_CASH)).toContain("9/16 가결안(현금 50%+자사주 50%)");
    expect(get(HYNIX_CASH)).toContain("기본급의 1,000% 미만이면");
    expect(get(VERSUS)).toContain("SK하이닉스 PS(9/16 가결안)");
  });

  it("가결안 예시 산수(세전 7억원)가 서로 맞는다", () => {
    const total = 70_000;
    const [cash, now, deferred] = [total * 0.5, total * 0.3, total * 0.2];
    expect([cash, now, deferred]).toEqual([35_000, 21_000, 14_000]);
    const won = (man: number) =>
      `${Math.floor(man / 10_000)}억${man % 10_000 ? ` ${(man % 10_000).toLocaleString("en-US")}만` : ""}원`;
    for (const [label, move] of [["+20%", 1.2], ["+50%", 1.5], ["−20%", 0.8]] as const) {
      const stock = Math.round(now * move);
      const later = Math.round(deferred * move);
      const row = get(HYNIX_CASH).split("<tr>").find((r) => r.includes(label) && r.includes(won(cash)));
      expect(row, label).toBeTruthy();
      for (const v of [stock, later, cash + stock, cash + stock + later]) expect(row, label).toContain(won(v));
    }
    for (const [price, all, first, each] of [[150, 233, 140, 47], [170, 206, 124, 41], [200, 175, 105, 35]]) {
      expect([Math.round((cash + 0) / price), Math.round(now / price), Math.round(deferred / 2 / price)]).toEqual([all, first, each]);
      const row = get(HYNIX_CASH).split("<tr>").find((r) => r.startsWith(`<td>${price}만원`));
      for (const v of [all, first, each]) expect(row).toContain(`${v}주`);
    }
  });

  it("삼성 세 편은 자사주 매입 완료·3분기 실적·지급 시기를 담는다", () => {
    for (const slug of [TREASURY, VERSUS, PREVIEW]) expect(get(slug), slug).toContain("10월 6일");
    expect(get(TREASURY)).toContain("254조 1,300억원");
    expect(get(PREVIEW)).toContain("107조 4,000억원");
    for (const slug of [TREASURY, PREVIEW]) expect(get(slug), slug).toContain("3월 말~4월 초");
    // 지급 조건 200조원은 회사 전체가 아니라 DS부문 기준(파이낸셜뉴스 2026-09-27)
    expect(get(PREVIEW)).toContain("보도된 조건은 DS부문 영업이익 2026~2028년 200조원 이상");
  });
});
