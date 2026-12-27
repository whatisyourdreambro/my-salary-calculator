// src/lib/__tests__/y27TaxReformPages.test.ts
//
// 2026-12-22 공포된 세법(소득세법 제22151호·조세특례제한법 제22152호·종합부동산세법 제22153호)을 여섯 쪽이 같은 값으로 말하는지.
//   · 정부안 단계 문구(국회 통과 필요·1,200만원)가 남아 있지 않다
//   · 새로 더한 안내(2027년 양도세·종부세)는 마지막 광고 아래에만 있다
//   · 2026년 귀속 계산기의 기준(월세 한도 1,000만원 등)은 그대로다
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { RENT_CREDIT_2026 } from "@/lib/taxConstants2026";

/** /tax-reform-2026 은 2026-12-27 부터 세 파일로 나뉜다: 쪽, 마지막 광고 아래의 긴 글, 날짜순 표의 자료 */
const FILES: Record<string, string[]> = {
  "tax-reform-2026": ["src/app/tax-reform-2026/page.tsx", "src/app/tax-reform-2026/ReformMore.tsx", "src/lib/changes2027.ts"],
};
/** 주석을 뺀 소스 — 정부안 단계 기록은 주석에만 남아 있어도 된다 */
const src = (route: string) =>
  (FILES[route] ?? [`src/app/${route}/page.tsx`])
    .map((file) => readFileSync(resolve(process.cwd(), file), "utf8"))
    .join("\n")
    .replace(/\r\n/g, "\n")
    .replace(/\{?\/\*[\s\S]*?\*\/\}?/g, "")
    .replace(/^\s*\/\/.*$/gm, "");
const flat = (route: string) => src(route).replace(/\s+/g, " ");

describe("2026년 세법개정 — 공포본 문구", () => {
  it.each(["tax-reform-2026", "rent-tax-credit-2026", "tax-rates-2026", "tax-changes-2026", "year-end-tax-2026", "property-holding-tax-2026"])(
    "/%s: 정부안 단계 문구·상대 연도 표현이 없다",
    (route) => {
      expect(src(route)).not.toMatch(/국회 통과 (필요|전)|국회를 통과하면|올해|작년|내년/);
    },
  );

  it("/tax-reform-2026: 월세 1,400만원·청년 총급여 8,000만원 조건·종부세 14억/12억, 근거 없는 이주수당은 없다", () => {
    const s = flat("tax-reform-2026");
    expect(s).toContain("월세 세액공제 한도 연 1,000만 → 1,400만원");
    expect(s).toContain("총급여 8,000만원 이하 청년은 2029년 월세까지 17%입니다");
    expect(s).toContain("종부세 1주택 기본공제 — 실거주 14억·비거주 12억");
    expect(s).toContain("status: DECREE_PENDING");
    expect(s).not.toMatch(/이주수당|총급여 수준과 관계없이 17%/);
  });

  it("/rent-tax-credit-2026: 2027년 지급분 1,400만원 안내, 계산 한도는 2026년 귀속 1,000만원 그대로", () => {
    const s = flat("rent-tax-credit-2026");
    expect(s).toContain("<strong>연 1,400만원</strong>으로 늘어납니다");
    expect(s).toContain("조세특례제한법 법률 제22152호 (2026년 12월 22일 공포)");
    expect(s).not.toContain("1,200만원");
    expect(RENT_CREDIT_2026.CAP).toBe(10_000_000);
  });

  it("새 안내 구역은 마지막 광고(MultiplexAd) 아래", () => {
    for (const [route, id] of [["tax-rates-2026", "transfer-tax-2027-heading"], ["property-holding-tax-2026", "holding-tax-2027-heading"]]) {
      const s = src(route);
      expect(s.indexOf(`id="${id}"`), route).toBeGreaterThan(s.lastIndexOf("<MultiplexAd />"));
      expect(s.lastIndexOf("<MultiplexAd />"), route).toBeGreaterThan(-1);
    }
  });

  it("/tax-rates-2026: 마지막 구간은 '초과' 로 읽히고 억 단위에 불필요한 .0 이 없다", () => {
    const s = src("tax-rates-2026");
    expect(s).toContain("`${formatKrw(bracket.min)} 초과`");
    expect(s).not.toContain("toFixed(1)}억");
  });

  it("/year-end-tax-2026: 2026년 신고 마감은 6월 1일(5월 31일은 일요일)", () => {
    expect(new Date(Date.UTC(2026, 4, 31)).getUTCDay()).toBe(0);
    expect(src("year-end-tax-2026")).toContain('{ date: "6월 1일", event: "신고·납부 마감일"');
  });

  it("/year-end-tax-2026: 분납 기한은 6월 1일에서 2개월 뒤 8월 1일(토) 다음 월요일(소득세법 제77조·국세기본법 제5조)", () => {
    expect(new Date(Date.UTC(2026, 7, 1)).getUTCDay()).toBe(6);
    expect(src("year-end-tax-2026")).toContain('{ date: "8월 3일", event: "분납 2차분 납부 기한"');
  });

  it("종부세 2027년분: 2주택 이하 12억원 초과 구간과 9억원 공제 변경도 두 쪽이 같이 말한다", () => {
    for (const route of ["tax-reform-2026", "property-holding-tax-2026"]) {
      expect(flat(route), route).toContain("12억원 초과 구간");
      expect(flat(route), route).toContain("1.5~3.5%로 오릅니다");
      expect(flat(route), route).toMatch(/4억원에 거주주택 비중만큼\(최대 5억원\)/);
    }
    expect(flat("property-holding-tax-2026")).toContain("2.0~3.5% (2028년분부터 3.0~5.0%)");
  });

  it("/tax-changes-2026: 중과 완화를 모든 주택에 적용되는 것처럼 쓰지 않는다", () => {
    expect(flat("tax-changes-2026")).toContain("2027~2028년에는 일부 중과가 완화됩니다.");
  });
});
