// 나라별 평균 연봉 자료(src/data/countryPay.ts)와 화면 글로 바꾸는 법(src/lib/global/countryPayView.ts) — 2026-12-26
// - 원화는 모두 '적힌 금액 × 환율 ÷ 단위'의 반올림이다. 자료를 만든 생성기와 따로 여기서 다시 셈한다.
// - 순위는 OECD 표로만 매기고, 원화 순위와 구매력 순위를 섞지 않는다.
// - 줄마다 출처 주소·기관·읽은 날이 있고, 보도로만 확인한 값에는 '보도'라는 말이 붙는다.
import { describe, expect, it } from "vitest";
import { MINIMUM_WAGE_2027 } from "@/config/minimumWage";
import {
  COUNTRY_PAY_CHECKED_ON,
  COUNTRY_RATES_LAST_DAY,
  exchangeRates,
  japanYearlyByAge,
  minimumWages,
  nationalPay,
  notedWages,
  OECD_AVERAGE_USD_PPP,
  OECD_MINIMUM_WAGES_URL,
  OECD_WAGES_URL,
  oecdMinimumWages,
  oecdOlder,
  oecdRanking,
  placePay,
  usaWeeklyByAge,
  yearRates,
} from "@/data/countryPay";
import {
  againstKorea,
  asianCountries,
  japanAverageNetYen,
  korea,
  localNet,
  localNetRows,
  manwon,
  NET_PAY_RATES,
  payRow,
  perMonth,
  perYear,
  placeRow,
  timesText,
  westernCountries,
} from "@/lib/global/countryPayView";
import { keepAmounts, localAmount } from "@/lib/global/localAmount";

/** 그해 평균 환율 — 2025·2026년은 본 표, 나머지 통화와 해는 따로 둔 표에서 */
function rate(currency: string, year: number): number {
  if (currency === "KRW") return 1;
  const main = exchangeRates.find((r) => r.currency === currency);
  if (main && year === 2025) return main.won2025 / main.per;
  if (main && year === 2026) return main.won2026 / main.per;
  const other = yearRates.find((r) => r.currency === currency && r.year === year);
  if (!other) throw new Error(`${currency} ${year} 환율 없음`);
  return other.won / other.per;
}
/** 나눗셈 차례가 달라 생기는 끝자리 차이는 0.5원 안이다 */
const expectWon = (won: number, amount: number, currency: string, year: number, id: string) => {
  expect(Number.isInteger(won), id).toBe(true);
  expect(Math.abs(won - amount * rate(currency, year)), id).toBeLessThanOrEqual(0.5001);
};
const byCode = (code: string) => oecdRanking.find((r) => r.code === code)!;

describe("OECD 평균 임금 33개국", () => {
  it("원화 금액이 많은 순이고, 두 순위가 1부터 33까지 한 번씩 나온다", () => {
    expect(oecdRanking).toHaveLength(33);
    expect(new Set(oecdRanking.map((r) => r.code)).size).toBe(33);
    expect(new Set(oecdRanking.map((r) => r.name)).size).toBe(33);
    oecdRanking.forEach((r, i) => {
      expect(r.rankWon, r.name).toBe(i + 1);
      expect(r.year, r.name).toBe(2025);
      if (i) expect(oecdRanking[i - 1].won, r.name).toBeGreaterThan(r.won);
    });
    const byPpp = [...oecdRanking].sort((a, b) => b.usdPpp - a.usdPpp);
    byPpp.forEach((r, i) => expect(r.rankPpp, r.name).toBe(i + 1));
  });

  it("원화는 자국 통화 금액에 그해 평균 환율을 곱한 값이다", () => {
    for (const r of [...oecdRanking, ...oecdOlder]) expectWon(r.won, r.local, r.currency, r.year, r.name);
  });

  it("OECD 원표에서 옮긴 숫자 — 한국 17위(물가)·22위(원화)", () => {
    expect(korea).toMatchObject({ usdPpp: 61_259, local: 53_915_741, won: 53_915_741, rankPpp: 17, rankWon: 22 });
    expect(byCode("USA")).toMatchObject({ usdPpp: 86_977, local: 86_977, won: 123_700_429, rankPpp: 3, rankWon: 3 });
    expect(byCode("JPN")).toMatchObject({ usdPpp: 50_183, local: 5_185_703, won: 49_305_146, rankPpp: 24, rankWon: 24 });
    expect(byCode("CHE")).toMatchObject({ usdPpp: 92_285, won: 168_753_927, rankPpp: 2, rankWon: 1 });
    expect(byCode("LUX")).toMatchObject({ usdPpp: 98_530, rankPpp: 1, rankWon: 2 });
    expect(byCode("MEX")).toMatchObject({ usdPpp: 24_463, won: 20_526_728, rankPpp: 33, rankWon: 33 });
    expect(OECD_AVERAGE_USD_PPP).toBe(64_803);
  });

  it("2025년 값이 없는 회원국 다섯 곳은 순위에 없고 해를 적는다", () => {
    expect(oecdOlder.map((r) => [r.name, r.year])).toEqual([["아이슬란드", 2024], ["튀르키예", 2024], ["코스타리카", 2023], ["칠레", 2023], ["콜롬비아", 2024]]);
    for (const r of oecdOlder) expect(oecdRanking.some((x) => x.code === r.code), r.name).toBe(false);
  });
});

describe("환율", () => {
  it("18개 통화의 두 해 평균과 마지막 날 환율이 있고, 고시 주소가 그 통화의 것이다", () => {
    expect(exchangeRates).toHaveLength(18);
    expect(new Set(exchangeRates.map((r) => r.currency)).size).toBe(18);
    expect(COUNTRY_RATES_LAST_DAY).toBe("2026-12-24");
    for (const r of exchangeRates) {
      expect([1, 100], r.currency).toContain(r.per);
      for (const v of [r.won2025, r.won2026, r.wonLast]) expect(v, r.currency).toBeGreaterThan(0);
      const code = r.currency === "CNY" ? "CNH" : r.currency;
      expect(r.url2025).toContain(`arr_value=${code}_2025-01-01_2025-12-31`);
      expect(r.url2026).toContain(`arr_value=${code}_2026-01-01_`);
      // 쪽에 '12월 24일 환율로 바꾸면 5.5~13.1% 적게 나옵니다'라고 적는다
      const down = (1 - r.wonLast / r.won2026) * 100;
      expect(Math.round(down * 10) / 10, r.currency).toBeGreaterThanOrEqual(5.5);
      expect(Math.round(down * 10) / 10, r.currency).toBeLessThanOrEqual(13.1);
    }
    expect(exchangeRates.find((r) => r.currency === "USD")).toMatchObject({ won2025: 1422.22, won2026: 1432.18, wonLast: 1338.2 });
    expect(exchangeRates.find((r) => r.currency === "JPY")).toMatchObject({ per: 100, won2025: 950.79, won2026: 902 });
  });

  it("비교 도구에 넘기는 환율은 1단위의 2026년 평균이다", () => {
    expect(NET_PAY_RATES).toEqual({ KR: 1, US: 1432.18, JP: 9.02, SG: 1117.99 });
  });
});

describe("나라별 통계", () => {
  it("20개 나라가 있고, 원화가 금액 × 환율이다", () => {
    expect(new Set(nationalPay.map((r) => r.country))).toEqual(
      new Set(["KOR", "USA", "JPN", "CHN", "VNM", "TWN", "SGP", "HKG", "MYS", "THA", "PHL", "IDN", "IND", "CHE", "DEU", "GBR", "AUS", "CAN", "FRA", "RUS"]),
    );
    expect(new Set(nationalPay.map((r) => `${r.country}/${r.label}/${r.period}`)).size).toBe(nationalPay.length);
    for (const r of nationalPay) expectWon(r.won, r.amount, r.currency, r.rateYear, `${r.country} ${r.label}`);
    for (const r of placePay) expectWon(r.won, r.amount, r.currency, r.rateYear, `${r.country} ${r.place}`);
    for (const r of usaWeeklyByAge) expectWon(r.won, r.amount, "USD", 2026, r.age);
    for (const r of japanYearlyByAge) expectWon(r.won, r.amount, "JPY", 2025, r.age);
    expect(usaWeeklyByAge.map((r) => r.age)).toEqual(["20~24세", "25~34세", "35~44세", "45~54세", "55~64세", "65세 이상"]);
    expect(japanYearlyByAge.map((r) => r.age)).toEqual(["20대", "30대", "40대", "50대"]);
  });

  it("환율의 해는 금액의 해와 같다 — 영국 과세연도(2025년 4월~)는 대부분 2025년에 번 돈이라 2025년", () => {
    for (const r of nationalPay) {
      if (r.currency === "KRW") expect(r.rateYear, r.label).toBe(0);
      else expect(r.period.startsWith(String(r.rateYear)), `${r.country} ${r.period}`).toBe(true);
    }
  });

  it("나라마다 중위가 평균보다 적다(값이 둘 다 있는 곳)", () => {
    for (const { name, average, median } of [...asianCountries, ...westernCountries]) {
      if (average && median) expect(perMonth(median.won, median.per), name).toBeLessThan(perMonth(average.won, average.per));
      expect(average ?? median, name).toBeTruthy();
    }
    expect(perMonth(payRow("USA", "중위 연봉").won, "year")).toBeLessThan(perMonth(payRow("USA", "평균 연봉").won, "year"));
  });

  it("원문에서 옮긴 숫자 몇 개", () => {
    expect(payRow("USA", "평균 연봉")).toMatchObject({ amount: 69_861.77, per: "year", won: 99_358_807 });
    expect(payRow("USA", "중위 연봉").amount).toBe(46_797.9);
    expect(payRow("JPN", "평균 연봉")).toMatchObject({ amount: 4_866_000, won: 46_265_441 });
    expect(payRow("CHN", "비사영 단위 평균").amount).toBe(129_441);
    expect(payRow("CHN", "사영기업 평균").amount).toBe(71_590);
    expect(payRow("VNM", "임금을 받는 사람 평균")).toMatchObject({ amount: 10_100_000, won: 553_106, period: "2026년 1~9월" });
    expect(payRow("VNM", "일하는 사람 전체 평균", "2025년").amount).toBe(8_400_000);
    expect(payRow("KOR", "평균 월급").amount).toBe(3_750_000);
    expect(placeRow("방콕").amount).toBe(21_272);
  });
});

describe("최저임금", () => {
  it("원화가 금액 × 2026년 평균 환율이고, 마지막 날 환율 금액도 다시 셈한 값과 같다", () => {
    expect(minimumWages).toHaveLength(27);
    expect(new Set(minimumWages.map((r) => r.place)).size).toBe(27);
    for (const r of [...minimumWages, ...notedWages]) expectWon(r.won, r.amount, r.currency, 2026, r.place);
    for (const r of minimumWages) {
      const last = exchangeRates.find((x) => x.currency === r.currency);
      expect(Math.abs(r.wonLast - (last ? (r.amount * last.wonLast) / last.per : r.amount)), r.place).toBeLessThanOrEqual(0.5001);
    }
  });

  it("한국은 고시된 2027년 최저임금 그대로다", () => {
    expect(minimumWages.find((r) => r.place === "한국")).toMatchObject({ amount: MINIMUM_WAGE_2027.hourly, won: MINIMUM_WAGE_2027.hourly, wonLast: MINIMUM_WAGE_2027.hourly, per: "hour" });
  });

  it("시간으로 정한 곳 가운데 스위스 제네바주가 어느 환율로도 가장 많다 — 질문의 답이 이렇게 적는다", () => {
    const hourly = minimumWages.filter((r) => r.per === "hour");
    for (const key of ["won", "wonLast"] as const) {
      expect([...hourly].sort((a, b) => b[key] - a[key])[0].place, key).toBe("스위스 제네바주");
    }
  });

  it("물가를 맞춘 순위는 30개국이고 한국이 15위다", () => {
    expect(oecdMinimumWages).toHaveLength(30);
    oecdMinimumWages.forEach((r, i) => {
      expect(r.rank, r.name).toBe(i + 1);
      if (i) expect(oecdMinimumWages[i - 1].usdPpp).toBeGreaterThanOrEqual(r.usdPpp);
    });
    expect(oecdMinimumWages[0]).toMatchObject({ name: "독일", usdPpp: 17.83 });
    expect(oecdMinimumWages.find((r) => r.code === "KOR")).toMatchObject({ rank: 15, usdPpp: 11.4 });
  });
});

describe("출처", () => {
  it("줄마다 기관, 표 이름, 주소, 읽은 날이 있다", () => {
    expect(COUNTRY_PAY_CHECKED_ON).toMatch(/^20\d\d-\d\d-\d\d$/);
    for (const url of [OECD_WAGES_URL, OECD_MINIMUM_WAGES_URL]) expect(url).toMatch(/^https:\/\/sdmx\.oecd\.org\//);
    for (const r of [...nationalPay, ...placePay, ...minimumWages, ...notedWages]) {
      const id = `${r.country} ${"label" in r ? r.label : r.place}`;
      expect(r.source.url, id).toMatch(/^https:\/\/[^\s"<>]+$/);
      expect(new URL(r.source.url).hostname, id).not.toMatch(/(^|\.)(blog|cafe|tistory|brunch|namu|wikipedia|naver|quora|reddit)\./);
      expect(r.source.publisher.length, id).toBeGreaterThan(2);
      expect(r.source.table.length, id).toBeGreaterThan(3);
      expect(r.source.readOn, id).toMatch(/^20\d\d-\d\d-\d\d$/);
    }
    for (const r of nationalPay) expect(r.who.length, r.label).toBeGreaterThan(3);
  });

  it("보도로만 확인한 값에는 화면에 나오는 글에 '보도'라고 적혀 있다", () => {
    const press = [...nationalPay.filter((r) => r.source.kind === "press"), ...minimumWages.filter((r) => r.source.kind === "press")];
    expect(press.map((r) => ("label" in r ? `${r.country} ${r.label}` : r.place)).sort()).toEqual(["IDN 평균", "스위스 제네바주", "인도네시아 발리"].sort());
    for (const r of press) expect("who" in r ? r.who : r.note, "label" in r ? r.label : r.place).toContain("보도");
    // 관보에 아직 없는 인상 예정액은 보도로만 확인했다
    expect(minimumWages.find((r) => r.place === "말레이시아")!.note).toBe("보도에 따르면 2027년 6월부터 2,000링깃");
  });

  it("지역 월급의 출처는 그 숫자가 적힌 글이다 — 자카르타는 전국 평균과 다른 보도", () => {
    expect(placeRow("자카르타").source).toMatchObject({ kind: "press", url: expect.stringContaining("databoks.katadata.co.id") });
    expect(payRow("IDN", "평균").source.url).toContain("kontan.co.id");
  });
});

describe("화면 글로 바꾸는 법", () => {
  it("다른 나라 돈은 한글 단위로 적는다", () => {
    expect(localAmount(69_861.77, "USD")).toBe("6만 9,862달러");
    expect(localAmount(10_100_000, "VND")).toBe("1,010만 동");
    expect(localAmount(17.4, "USD")).toBe("17.40달러");
    expect(localAmount(1_232, "USD")).toBe("1,232달러");
    expect(localAmount(4_866_000, "JPY")).toBe("486만 6,000엔");
    expect(localAmount(10_700, "KRW")).toBe("10,700원");
    expect(() => localAmount(1, "XYZ")).toThrow();
  });

  it("금액 안의 빈칸만 붙인다", () => {
    expect(keepAmounts("약 9,936만원, 1억 2,370만원, 1,010만 동 그리고 끝")).toBe("약\u00a09,936만원, 1억\u00a02,370만원, 1,010만\u00a0동 그리고 끝");
  });

  it("한 달·한 해로 바꾸는 셈", () => {
    expect(perMonth(1_200, "year")).toBe(100);
    expect(perMonth(1_200, "week")).toBe(5_200);
    expect(perMonth(1_200, "month")).toBe(1_200);
    expect(perYear(100, "week")).toBe(5_200);
    expect(manwon(123_700_429)).toBe("1억 2,370만원");
  });

  it("한국과의 차이 — 미국 2.3배(물가 1.4배), 일본 91%(물가 82%)", () => {
    expect([againstKorea("USA").won, againstKorea("USA").ppp].map(timesText)).toEqual(["2.3배", "1.4배"]);
    expect([againstKorea("JPN").won, againstKorea("JPN").ppp].map(timesText)).toEqual(["91%", "82%"]);
  });

  it("일본 평균 연봉의 세후와 현지 연봉표", () => {
    expect(Math.round(japanAverageNetYen)).toBe(3_825_122);
    expect(localNetRows.map((g) => [g.place, g.rows.map((r) => Math.round(r.net))])).toEqual([
      ["미국 캘리포니아", [40_732, 61_005, 72_969, 102_280, 132_116]],
      ["일본 도쿄", [2_399_972, 3_168_248, 3_942_152, 4_662_000, 5_947_636, 7_274_216]],
      ["싱가포르(금액은 싱가포르달러)", [58_120, 94_465, 137_700, 179_030]],
    ]);
    expect(localNet("JP", 5_000_000).net).toBe(localNetRows[1].rows[2].net);
  });
});
