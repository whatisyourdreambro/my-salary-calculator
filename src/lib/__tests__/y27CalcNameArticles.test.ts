// 이름을 새로 지은 계산기의 마지막 광고 아래 글 (2026-12-27) — 표의 금액을 계산기 엔진과 손셈으로 한 칸씩 다시 맞춘다
import { describe, expect, it } from "vitest";
import { html as withholdingHtml } from "@/components/calc-articles/freelancer-yearly-quick";
import { html as hourlyHtml } from "@/components/calc-articles/hourly-to-yearly";
import { html as prorateHtml } from "@/components/calc-articles/unpaid-leave-budget";
import { MINIMUM_WAGE_2026, MINIMUM_WAGE_2027 } from "@/config/minimumWage";
import { hourlyPay } from "@/lib/hourlyPay";
import { prorate } from "@/lib/proratedPay";
import { calcIncomeTax2026 } from "@/lib/taxConstants2026";
import { withheld } from "@/lib/withholding";

const won = (n: number) => `${Math.round(n).toLocaleString("ko-KR")}원`;
/** 글의 n 번째 표를 칸의 글로 */
const table = (html: string, n: number) => (html.match(/<table[\s\S]*?<\/table>/g) ?? [])[n].match(/<tr>[\s\S]*?<\/tr>/g)!.slice(1)
  .map((row) => [...row.matchAll(/<td>([\s\S]*?)<\/td>/g)].map((cell) => cell[1]));

describe("3.3% 계산기 글", () => {
  it("금액표는 10만원부터 1,000만원까지이고 두 세율의 차이는 대금의 1.1% 안팎이다", () => {
    const rows = table(withholdingHtml, 0);
    expect(rows).toHaveLength(14);
    expect(rows[5]).toEqual(["100만원", "967,000", "978,000", "11,000"]);
    expect(rows[13]).toEqual(["1,000만원", "9,670,000", "9,780,000", "110,000"]);
    for (const [name, before, after, gap] of rows) {
      const gross = Number(name.replace(/[^\d]/g, "")) * 10_000, n = (text: string) => Number(text.replace(/,/g, ""));
      expect([n(before), n(after), n(gap)], name).toEqual([withheld(gross, 33).net, withheld(gross, 22).net, withheld(gross, 22).net - withheld(gross, 33).net]);
      expect(Math.abs(n(gap) - gross * 0.011)).toBeLessThan(20);
    }
    expect(withholdingHtml).toContain("3.3%일 때 1,034,120원, 2.2%일 때 1,022,480원");
  });

  it("5월 환급 보기: 한 해 2,400만원, 단순경비율 61.7%", () => {
    const [cut, income, due, back] = table(withholdingHtml, 1);
    const before = withheld(2_000_000, 33).tax * 12, after = withheld(2_000_000, 22).tax * 12;
    expect(cut.slice(1)).toEqual([won(before), won(after)]);
    // 24,000,000 × (1 − 0.617) = 9,192,000 → 기본공제 150만원 → 7,692,000 × 6% = 461,520 → 표준세액공제 7만원 → 391,520 + 지방 39,150
    const base = 24_000_000 * 383 / 1000;
    expect(income[1]).toBe(won(base));
    const national = calcIncomeTax2026(base - 1_500_000) - 70_000, tax = national + Math.floor(national / 100) * 10;
    expect(tax).toBe(430_670);
    expect(due.slice(1)).toEqual([won(tax), won(tax)]);
    expect(back.slice(1)).toEqual([won(before - tax), won(after - tax)]);
  });

  it("지급일이 기준이고, 3.3% 가 남는 네 업종과 과세최저한을 말한다", () => {
    for (const word of ["2027년 1월 1일 이후 지급하는", "의료보건 용역", "보험 모집인", "방문판매원", "음료 배달원", "12만 5,000원", "2004다29736", "/tools/finance/freelance-tax", "/guides/freelancer-tax-essentials", "/health-insurance-fee-2026"]) expect(withholdingHtml, word).toContain(word);
  });
});

describe("시급 계산기 글", () => {
  it("주 근무시간별 월급", () => {
    const rows = table(hourlyHtml, 0);
    expect(rows).toHaveLength(7);
    for (const [name, rest, a, b] of rows) {
      const hours = parseInt(name, 10), first = hourlyPay(MINIMUM_WAGE_2026.hourly, hours, 0, 0), next = hourlyPay(MINIMUM_WAGE_2027.hourly, hours, 0, 0);
      expect([a, b], name).toEqual([won(first.gross), won(next.gross)]);
      expect(rest, name).toBe(hours < 15 ? "없음" : `${Math.min(hours, 40) / 5}시간`);
    }
  });

  it("시급별 월급과 떼는 돈", () => {
    for (const [name, month, year] of table(hourlyHtml, 1)) {
      const pay = hourlyPay(Number(name.replace(/[^\d]/g, "")), 40, 0, 0);
      expect([month, year], name).toEqual([won(pay.gross), won(pay.yearly)]);
    }
    const [none, cut] = table(hourlyHtml, 2);
    expect(none.slice(1)).toEqual([40, 20].map((h) => won(hourlyPay(MINIMUM_WAGE_2027.hourly, h, 0, 0).net)));
    expect(cut.slice(1)).toEqual([40, 20].map((h) => won(hourlyPay(MINIMUM_WAGE_2027.hourly, h, 0, 22).net)));
  });

  it("글 속의 단가", () => {
    // 10,700 × 1.2 · 10,320 × 1.2 · × 1.5 · × 2 · × 0.9
    for (const amount of ["12,840원", "12,384원", "16,050원", "21,400원", "9,630원"]) expect(hourlyHtml).toContain(amount);
    expect([10_700 * 1.2, 10_320 * 1.2, 10_700 * 1.5, 10_700 * 2, 10_700 * 0.9].map(Math.round)).toEqual([12_840, 12_384, 16_050, 21_400, 9_630]);
  });
});

describe("월급 일할계산기 글", () => {
  it("입사일별 금액", () => {
    for (const [name, a, b, c] of table(prorateHtml, 0)) {
      const out = prorate({ salary: 3_000_000, kind: "join", day: 20270100 + parseInt(name, 10) });
      if (typeof out === "string") throw new Error(out);
      expect([a, b, c], name).toEqual([won(out.byCalendar), won(out.byWorkdays), won(out.byHours)]);
      expect(new Date(Date.UTC(2027, 0, parseInt(name, 10))).getUTCDay(), name).toBe(1); // 월요일
    }
    expect(prorateHtml).toContain(`31일인 달은 ${won(3_000_000 / 31)}, 28일인 2월은 ${won(3_000_000 / 28)}`);
  });
});
