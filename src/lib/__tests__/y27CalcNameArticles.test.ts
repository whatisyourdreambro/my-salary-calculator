// 이름을 새로 지은 계산기의 마지막 광고 아래 글 (2026-12-27) — 표의 금액을 계산기 엔진과 손셈으로 한 칸씩 다시 맞춘다
import { describe, expect, it } from "vitest";
import { html as withholdingHtml } from "@/components/calc-articles/freelancer-yearly-quick";
import { html as hourlyHtml } from "@/components/calc-articles/hourly-to-yearly";
import { html as dailyHtml } from "@/components/calc-articles/daily-pay";
import { html as taxHtml } from "@/components/calc-articles/earned-income-tax-quick";
import { html as costHtml } from "@/components/calc-articles/employee-cost-quick";
import { html as nightHtml } from "@/components/calc-articles/night-shift-pay-quick";
import { html as overtimeHtml } from "@/components/calc-articles/overtime-pay-quick";
import { html as severanceHtml } from "@/components/calc-articles/severance-pay-quick";
import { html as prorateHtml } from "@/components/calc-articles/unpaid-leave-budget";
import { html as weekendHtml } from "@/components/calc-articles/weekend-pay-quick";
import { CURRENT_INSURANCE_RATES, CURRENT_RATES_YEAR, pctLabel } from "@/config/currentRates";
import { MINIMUM_WAGE_2026, MINIMUM_WAGE_2027 } from "@/config/minimumWage";
import { hourlyPay } from "@/lib/hourlyPay";
import { prorate } from "@/lib/proratedPay";
import { calcIncomeTax2026, EMPLOYER_ONLY_RATES_2026 } from "@/lib/taxConstants2026";
import { defaultInputsOf, getCalculatorBySlug } from "@/lib/simpleCalculators";
import { withheld } from "@/lib/withholding";

const plain = (n: number) => Math.round(n).toLocaleString("ko-KR");
const won = (n: number) => `${plain(n)}원`;
/** 글의 n 번째 표를 칸의 글로 — '원'이 머리에 한 번만 있는 표는 칸이 숫자뿐이다 */
const table = (html: string, n: number) => (html.match(/<table[\s\S]*?<\/table>/g) ?? [])[n].match(/<tr>[\s\S]*?<\/tr>/g)!.slice(1)
  .map((row) => [...row.matchAll(/<td>([\s\S]*?)<\/td>/g)].map((cell) => cell[1].replace(/<wbr>/g, "")));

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
    const [none, cut, insured] = table(hourlyHtml, 2);
    expect(none.slice(1)).toEqual([40, 20].map((h) => won(hourlyPay(MINIMUM_WAGE_2027.hourly, h, 0, 0).net)));
    expect(cut.slice(1)).toEqual([40, 20].map((h) => won(hourlyPay(MINIMUM_WAGE_2027.hourly, h, 0, 22).net)));
    // 요율의 해를 바꾸는 커밋에서 이 줄의 이름과 두 금액을 함께 바꾼다
    expect(insured).toEqual([`4대보험과 소득세 (${CURRENT_RATES_YEAR}년 요율)`, ...[40, 20].map((h) => won(hourlyPay(MINIMUM_WAGE_2027.hourly, h, 0, 4).net))]);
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

/** "223만 6,300원" → 2236300 */
const wonOf = (text: string) => { const [, man, rest] = /^(?:([\d,]+)만\s?)?([\d,]+)?원$/.exec(text)!; return Number((man ?? "0").replace(/,/g, "")) * 10_000 + Number((rest ?? "0").replace(/,/g, "")); };
const run = (slug: string, inputs: Record<string, number>) => {
  const calc = getCalculatorBySlug(slug)!, out = calc.compute({ ...defaultInputsOf(calc, "2027-01-02"), ...inputs });
  return [out.primary.value, ...out.secondary!.map((row) => row.value)];
};

describe("야간·야근·휴일 수당 글 — 표는 계산기의 값이다", () => {
  it("야간수당", () => {
    for (const [salary, hour, one, eight] of table(nightHtml, 0)) {
      const out = run("night-shift-pay-quick", { hourly: wonOf(salary), hours: 8 });
      expect([hour, one, eight], salary).toEqual([won(out[3]), won(run("night-shift-pay-quick", { hourly: wonOf(salary), hours: 1 })[0]), won(out[0])]);
    }
    expect(nightHtml).toContain(`야근 1시간은 ${won(run("night-shift-pay-quick", { hourly: 3_000_000, hours: 1 })[2])}`);
  });
  it("야근수당 — 6시 퇴근, 11시까지: 3시간은 1.5배, 1시간은 2배", () => {
    for (const [salary, hour, one, late, month] of table(overtimeHtml, 0)) {
      const out = run("overtime-pay-quick", { hourly: wonOf(salary), hours: 1 });
      expect([hour, one, late, month], salary).toEqual([plain(out[3]), plain(out[0]), plain(out[2]), plain(run("overtime-pay-quick", { hourly: wonOf(salary), hours: 20 })[0])]);
    }
    const three = run("overtime-pay-quick", { hourly: 3_000_000, hours: 3 })[0], late = run("overtime-pay-quick", { hourly: 3_000_000, hours: 1 })[2];
    expect(overtimeHtml).toContain(`${won(three)}과 ${won(late)}을 더한 ${won(three + late)}`);
  });
  it("휴일근무수당 — 8시간과 10시간(8 × 1.5 + 2 × 2)", () => {
    for (const [salary, eight, ten] of table(weekendHtml, 0)) expect([eight, ten], salary).toEqual([8, 10].map((hours) => won(run("weekend-pay-quick", { hourly: wonOf(salary), hours })[0])));
    // 10,700 × 8 = 85,600, × 1.5 = 128,400
    expect(weekendHtml).toContain("85,600원과 128,400원을 더한 214,000원");
  });
  it("시급 칸에 월급을 넣으면 209시간으로 나눈다", () => {
    // 3,000,000 ÷ 209 = 14,354.07 → 5시간 × 1.5배 = 107,656
    // 월급을 받는 사람은 그 시간의 임금을 이미 받았으므로 더 받는 50%(35,885원)가 큰 답이다
    expect(run("night-shift-pay-quick", { hourly: 3_000_000, hours: 5 })).toEqual([35_885, 107_656, 143_541, 14_354]);
    expect(run("night-shift-pay-quick", { hourly: 15_000, hours: 5 })).toEqual([112_500, 37_500, 150_000, 15_000]);
    expect(run("overtime-pay-quick", { hourly: 199_999, hours: 1 })[3]).toBe(199_999);
  });
});

describe("일당 계산기 글", () => {
  it("고용보험료율은 요율 설정에서 오고, 글에 적은 요율도 같다", () => {
    const calc = getCalculatorBySlug("daily-pay")!, rate = pctLabel(CURRENT_INSURANCE_RATES.EMPLOYMENT_INSURANCE);
    expect(calc.compute(defaultInputsOf(calc, "2027-01-02")).secondary![1].label).toBe(`고용보험료 (${rate})`);
    for (const text of [dailyHtml, calc.faqs!.map((f) => f.a).join(" ")]) expect(text).toContain(`고용보험료 ${rate}`);
  });
  it("일용직 세금: 15만원을 넘는 돈의 2.7%, 1,000원 미만은 떼지 않는다", () => {
    for (const [day, tax, insurance, net] of table(dailyHtml, 0)) expect([tax, insurance, net], day).toEqual([1, 2, 0].map((i) => won(run("daily-pay", { amount: wonOf(day), kind: 1 })[i])));
    // 187,000: 37,000 × 6% × 45% = 999 → 0. 188,000: 1,026 → 1,020 + 100
    expect(run("daily-pay", { amount: 187_000, kind: 1 })[1]).toBe(0);
    expect(run("daily-pay", { amount: 188_000, kind: 1 })[1]).toBe(1_120);
    expect(dailyHtml).toContain(`3.3%를 떼면 ${won(withheld(150_000, 33).tax)}, 일용직으로 바르게 떼면 고용보험료 1,350원`);
  });
  it("월급·연봉을 고르면 예시 금액도 그에 맞는 것으로 바뀐다(손대지 않은 칸만) — 연봉 20만원의 하루치 800원이 뜨지 않게", () => {
    const kind = getCalculatorBySlug("daily-pay")!.fields.find((f) => f.name === "kind")!;
    expect(kind.choices!.map((c) => [c.label, c.example?.amount])).toEqual([["일당", 200_000], ["월급", 3_000_000], ["연봉", 50_000_000]]);
  });
  it("연봉을 하루로", () => {
    for (const [year, day, ordinary, hour] of table(dailyHtml, 1)) {
      const out = run("daily-pay", { amount: wonOf(year), kind: 3 });
      expect([day, ordinary, hour], year).toEqual([won(out[0]), won(out[1]), won(out[3])]);
    }
  });
});

describe("퇴직금·인건비·근로소득세 글", () => {
  it("퇴직금: 세금 떼고 받는 돈", () => {
    // 350만원 × 5년 = 1,750만원: 근속연수공제 500만원 → 환산급여 3,000만원 → 공제 2,120만원 → 880만원 × 6% ÷ 12 × 5 = 220,000 + 지방 22,000
    expect(run("severance-pay-quick", { monthly: 3_500_000, years: 5 })).toEqual([17_500_000, 242_000, 17_258_000, 3_500_000]);
    for (const [salary, ...cells] of table(severanceHtml, 0)) expect(cells.map(wonOf), salary).toEqual([1, 3, 5, 10].map((years) => run("severance-pay-quick", { monthly: wonOf(salary), years })[2]));
  });
  it("퇴직금: 1년이 안 되면 0원이고 그 까닭이 답의 이름이다(근로자퇴직급여 보장법 제4조)", () => {
    const calc = getCalculatorBySlug("severance-pay-quick")!;
    expect(calc.compute({ monthly: 3_000_000, years: 0.99 })).toMatchObject({ primary: { label: "1년이 안 되면 퇴직금이 없습니다", value: 0 } });
    expect(run("severance-pay-quick", { monthly: 3_000_000, years: 0.99 })).toEqual([0, 0, 0, 3_000_000]);
    expect(run("severance-pay-quick", { monthly: 3_000_000, years: 1 })[0]).toBe(3_000_000);
  });
  it("퇴직금: 표에서 세금이 차지하는 비율(가장 작은 값과 큰 값)", () => {
    const share = table(severanceHtml, 0).flatMap(([salary, ...cells]) => cells.map((cell, i) => 1 - wonOf(cell) / (wonOf(salary) * [1, 3, 5, 10][i])));
    const percent = (n: number) => (n * 100).toFixed(1);
    expect(severanceHtml).toContain(`표에서 세금은 퇴직금의 ${percent(Math.min(...share))}~${percent(Math.max(...share))}%입니다`);
  });
  it("인건비: 글이 적은 산재보험료율은 계산에 쓰는 평균이다", () => {
    expect(costHtml).toContain(`전체 평균인 ${(EMPLOYER_ONLY_RATES_2026.INDUSTRIAL_ACCIDENT_AVG * 100).toFixed(2)}%`);
  });
  it("인건비", () => {
    for (const [salary, insurance, reserve, total] of table(costHtml, 0)) {
      const out = run("employee-cost-quick", { monthly: wonOf(salary) });
      expect([insurance, reserve, total], salary).toEqual([won(out[2]), won(out[3]), won(out[0])]);
    }
  });
  it("간이세액표: 월급·가족 수별 소득세와 10원 미만을 버린 지방소득세", () => {
    for (const [salary, ...cells] of table(taxHtml, 0)) expect(cells, salary).toEqual([1, 2, 3, 4].map((dependents) => plain(run("earned-income-tax-quick", { monthly: wonOf(salary), dependents })[0])));
    // 195,960 × 10% = 19,596 → 19,590
    expect(run("earned-income-tax-quick", { monthly: 4_000_000, dependents: 1 })).toEqual([195_960, 19_590, 2_351_520, 235_080, 215_550]);
  });
});
