// N2-app-pages-14 (app-pages-b05-F02, 2026-11-15): /retirement-pension-2026 연령별 추천 50대 카드가
// 'DC→DB 전환 검토'를 권했지만 같은 페이지 FAQ(FAQPage JSON-LD 포함)는 'DC→DB는 불가'라고 답한다.
// 카드를 중립 문구(안전자산 비중 점진 확대)로 바꾼다. 카드는 CalcResultAd 와 GuideMidAd 사이(광고 위)라
// 옛 문구보다 좁아야 한다 — 사이트 글꼴 advance 폭으로 전략 143.2 → 116.6px(굵게), 설명 384.1 → 376.1px,
// 0.25px 간격 모든 폭에서 줄 수가 옛 문구 이하(실측은 통합 단계 1px 스윕). 쪽 날짜는 2026-12-25 정정 때 함께 올렸다.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const src = readFileSync(resolve(process.cwd(), "src/app/retirement-pension-2026/page.tsx"), "utf8");

describe("/retirement-pension-2026 50대 연령 카드", () => {
  it("DC→DB 전환을 권하지 않고 FAQ 의 'DC→DB는 불가'는 그대로", () => {
    expect(src).toContain('strategy: "DC 안정 강화 + IRP 안전"');
    expect(src).toContain('"위험자산 30%+. 안전자산 비중 점진 확대. IRP는 안정성 우선 TDF로 일임도 옵션."');
    expect(src).not.toContain("DC→DB 전환 검토");
    expect(src).not.toContain("DB 옵션 있다면 전환 검토");
    expect(src).toContain("DC→DB는 불가");
  });

  it("화면의 50대 카드 문구가 옛 문구보다 글자 수가 적다(광고 위 폭 하한 가드)", () => {
    const card = /age: "50대",\s*strategy: "([^"]+)",\s*detail:\s*"([^"]+)"/.exec(src);
    expect(card, "50대 카드").not.toBeNull();
    const [, strategy, detail] = card!;
    expect([...strategy].length).toBeLessThan([..."DC→DB 전환 검토 + IRP 안전"].length);
    // 설명: 한글 1음절이 늘지만 'DB'와 빈칸 하나가 빠진다(글꼴 폭 −8.0px). 한글은 그 1음절보다 더 늘지 않는다.
    const OLD_DETAIL = "위험자산 30%+. DB 옵션 있다면 전환 검토. IRP는 안정성 우선 TDF로 일임도 옵션.";
    const hangul = (s: string) => [...s].filter((c) => /[가-힣]/.test(c)).length;
    expect(hangul(detail)).toBeLessThanOrEqual(hangul(OLD_DETAIL) + 1);
    expect([...detail].length).toBeLessThan([...OLD_DETAIL].length);
  });

  it("화면·OG 날짜는 마지막 내용 정정일(2026-12-25)", () => {
    expect(src).toContain('<PublishedMeta publishedDate="2026-02-01" updatedDate="2026-12-25" className="mb-2" />');
    expect(src).toContain('modifiedTime: "2026-12-25"');
  });
});
