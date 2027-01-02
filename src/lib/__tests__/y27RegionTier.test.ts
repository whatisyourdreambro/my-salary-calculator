// 중소기업 감면·고향사랑 공제의 권역 표(/calc/smb-income-tax-break#region-tier, 2027-01-02)
// 근거: 행정안전부고시 제2026-66호 「지방우대지수 운영 및 관리 규정」 별표(2026-11-03) — 시·군·구 229곳(1권역 58, 2권역 55, 3권역 55, 4권역 61).
// 감면을 이 권역으로 나눈다는 안내: 재정경제부 「2027년부터 이렇게 달라집니다」 17쪽, 고향사랑 공제는 18쪽(2026-12-31).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { html, REGION_TIERS } from "@/components/calc-articles/smb-income-tax-break";

/** '전 지역' 으로 적은 곳이 별표에서 차지하는 곳 수 — 서울 25구, 세종과 제주는 한 곳씩 */
const WHOLE: Record<string, number> = { 서울: 25, 세종: 1, 제주: 1 };

describe("권역 표", () => {
  const places = REGION_TIERS.map(({ tier, areas }) => ({
    tier,
    count: areas.reduce((sum, [sido, names]) => sum + (names === "전 지역" ? WHOLE[sido] : names.split(" ").length), 0),
    keys: areas.flatMap(([sido, names]) => names.split(" ").map((name) => `${sido} ${name}`)),
  }));

  it("네 권역의 시·군·구 수가 별표와 같다", () => {
    expect(places.map(({ tier, count }) => [tier, count])).toEqual([["1권역", 58], ["2권역", 55], ["3권역", 55], ["4권역", 61]]);
  });

  it("한 시·군·구는 한 권역에만 있다", () => {
    const keys = places.flatMap(({ keys }) => keys);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("찾는 사람이 많은 곳의 권역과 재정경제부 보기(통영시 4권역)", () => {
    const tierOf = (sido: string, name: string) => places.find(({ keys }) => keys.includes(`${sido} ${name}`))?.tier;
    expect([tierOf("경기", "수원시"), tierOf("충북", "청주시"), tierOf("경남", "창원시"), tierOf("경북", "포항시"), tierOf("경남", "통영시"), tierOf("경기", "광주시"), tierOf("광주", "광산구")])
      .toEqual(["1권역", "2권역", "3권역", "3권역", "4권역", "1권역", "2권역"]);
  });

  it("표는 이름과 감면 기간을 함께 보여 주고, 다른 쪽의 링크가 가리키는 자리가 있다", () => {
    expect(html).toContain('<h2 id="region-tier">');
    for (const words of ["청년 5년<br>그 외 70%", "청년 6년<br>그 외 75%", "청년 7년<br>그 외 80%", "청년 10년<br>그 외 90%"]) expect(html).toContain(words);
    for (const file of ["src/app/donation-tax-credit-2026/page.tsx", "src/lib/guides/supplements-2026-12-f.ts"]) {
      expect(readFileSync(file, "utf8"), file).toContain("/calc/smb-income-tax-break#region-tier");
    }
    // 시행령이 그대로인지는 2027년 2월 정기 개정 때 다시 본다
    expect(html).toContain("세법 시행령은 2027년 2월에 바뀔 예정이니 그 뒤에 한 번 더 확인하세요.");
  });
});
