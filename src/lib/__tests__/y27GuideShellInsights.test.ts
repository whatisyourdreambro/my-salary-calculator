// 가이드 틀·데이터 리포트·/tips·/report 전수 읽기(guides-01, 2026-12-25)에서 고친 문장과 구조를 고정한다.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BONUS_PROFILES } from "@/data/bonusData";

const read = (p: string) => readFileSync(p, "utf8").replace(/\r\n/g, "\n");

describe("/tips — 2027년에도 맞는 문장", () => {
  const src = read("src/app/tips/page.tsx");
  it("2027년 사용분부터 없어지는 대중교통 40%, 지역마다 달라지는 감면 기간을 적지 않는다", () => {
    expect(src).not.toContain("대중교통(40%)"); // 조세특례제한법 제126조의2 (법률 제22152호)
    expect(src).not.toContain("5가지 공제"); // 카드 설명은 두 가지만 말한다
    expect(src).not.toContain("최대 5년간 소득세 90%"); // 제30조: 2027년 취업분부터 사업장 권역에 따라 5~10년
  });
  it("사업소득에 없는 분리과세 선택, 내일배움카드와 다른 K-디지털 크레딧을 섞지 않는다", () => {
    expect(src).toContain("필요경비 처리로 세부담을 낮출 수 있습니다.");
    expect(src).toContain("국민내일배움카드로 최대 300만~500만원의 교육비를");
    expect(src).not.toContain("분리과세 선택");
    expect(src).not.toContain("K-디지털 크레딧");
  });
});

describe("데이터 리포트", () => {
  it("성과급 리포트 인용문은 2026년 하반기 삼성 TAI(메모리 100%·생활가전 12.5% = 8배)", () => {
    const src = read("src/app/insights/bonus-payout-history-2026/page.tsx");
    expect(src).toContain("집계에 따르면 2026년 하반기 삼성전자 TAI");
    expect(src).toContain("최대 8배까지 갈렸다");
    // 표의 삼성 TAI 행이 하반기 값일 때(bonus-11 커밋이 합쳐진 뒤) 인용문의 100%·8배가 표와 같아야 한다.
    const h2 = BONUS_PROFILES.filter((p) => p.calcSlug === "samsung-bonus")
      .flatMap((p) => p.payouts)
      .filter((p) => p.year === 2026 && p.scheme === "TAI" && p.note?.startsWith("2026년 하반기"));
    if (h2.length) {
      const rates = h2.map((p) => p.percentOfBase ?? NaN);
      expect(h2.find((p) => p.division === "메모리")?.percentOfBase).toBe(100);
      expect(Math.max(...rates) / Math.min(...rates)).toBe(8);
    }
    expect(src).not.toContain("대조 스크립트");
  });
  it("지켜지지 않는 분기 발행·분기 갱신 약속이 없다", () => {
    expect(read("src/app/insights/page.tsx")).not.toContain("분기마다");
    expect(read("src/app/insights/entry-salary-by-industry-2026/page.tsx")).not.toContain("분기마다");
  });
});

describe("가이드 본문 틀", () => {
  it("글은 서버가 그리고(방문자에게 본문 코드가 가지 않는다), 읽기 진행 바의 마운트 상태는 작은 부품 안에만 있다", () => {
    const src = read("src/app/guides/[slug]/GuidePageClient.tsx");
    const page = src.slice(src.indexOf("export default function GuidePageClient"));
    expect(src).not.toMatch(/^["']use client["']/m);
    expect(page).toContain("<ReadingProgressBar headings={headings} minutes={readingTime} terms={guideTerms(articleContent.html)} />");
    expect(page).not.toMatch(/useState|useEffect/);
    expect(read("src/components/guides/ReadingProgressBar.tsx")).toMatch(/^"use client";/);
  });
});
