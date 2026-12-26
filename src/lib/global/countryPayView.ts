// 나라별 평균 연봉 쪽(/global)의 숫자를 화면 글로 바꾸는 곳 — 자료는 src/data/countryPay.ts, 세후는 taxEngine.ts.
// ★ 서버 전용(자료 파일을 통째로 읽는다). 클라이언트 도구에는 필요한 환율만 props 로 넘긴다.
import {
  exchangeRates,
  nationalPay,
  oecdRanking,
  placePay,
  type MinimumWageRow,
  type PayRow,
  type RankedWage,
} from "@/data/countryPay";
import { formatManwonKorean } from "@/lib/manwonFormat";
import { localAmount } from "@/lib/global/localAmount";
import { netPay, type NetPayCountry } from "@/lib/global/taxEngine";

/** 원 → "1억 2,370만원" (만원 반올림) */
export const manwon = (won: number) => formatManwonKorean(Math.round(won / 10_000));

type Unit = "year" | "month" | "week";
/** 한 해·한 주로 발표한 원화 금액을 한 달로 — 주급은 52주를 열두 달로 나눈다 */
export const perMonth = (won: number, per: Unit) => (per === "year" ? won / 12 : per === "week" ? (won * 52) / 12 : won);
export const perYear = (won: number, per: Unit) => (per === "year" ? won : per === "week" ? won * 52 : won * 12);
/** "연 6만 4,441유로", "주 1,232달러" */
export const statedAmount = (row: { amount: number; currency: string; per: Unit }) =>
  `${{ year: "연", month: "월", week: "주" }[row.per]} ${localAmount(row.amount, row.currency)}`;

const only = <T,>(rows: readonly T[], what: string): T => {
  if (rows.length !== 1) throw new Error(`${what}: ${rows.length}줄`);
  return rows[0];
};
export const payRows = (country: string) => nationalPay.filter((r) => r.country === country);
/** 한 나라의 줄 하나 — 이름과(같은 이름이 여럿이면) 해로 고른다 */
export const payRow = (country: string, label: string, period?: string): PayRow =>
  only(nationalPay.filter((r) => r.country === country && r.label === label && (!period || r.period === period)), `${country} ${label}`);
export const placeRow = (place: string) => only(placePay.filter((r) => r.place === place), place);
export const oecdRow = (code: string): RankedWage => only(oecdRanking.filter((r) => r.code === code), code);

export const korea = oecdRow("KOR");
/** 한국의 몇 배인지 — 원화(환율)와 물가를 맞춘 달러 두 가지 */
export function againstKorea(code: string): { won: number; ppp: number } {
  const row = oecdRow(code);
  return { won: row.won / korea.won, ppp: row.usdPpp / korea.usdPpp };
}
/** 2.294 → "2.3배", 0.914 → "91%" */
export const timesText = (ratio: number) => (ratio >= 1.1 ? `${(Math.round(ratio * 10) / 10).toFixed(1)}배` : `${Math.round(ratio * 100)}%`);

/** 비교 도구에 넘기는 환율(그 나라 돈 1단위의 원화) — 2026년 평균 */
const wonPerUnit = (currency: string) => {
  const rate = only(exchangeRates.filter((r) => r.currency === currency), currency);
  return rate.won2026 / rate.per;
};
export const NET_PAY_RATES: Readonly<Record<NetPayCountry, number>> = { KR: 1, US: wonPerUnit("USD"), JP: wonPerUnit("JPY"), SG: wonPerUnit("SGD") };

/** 평균 연봉을 우리가 계산한 세후로 — 일본(도쿄, 40세 미만 1인 가구) */
export const japanAverageNetYen = netPay("JP", payRow("JPN", "평균 연봉").amount).net;

export interface LocalNetRow {
  gross: number;
  net: number;
  /** 세후 한 달(원) — 2026년 평균 환율 */
  wonPerMonth: number;
}
/** [나라, 묶음 이름, 칸에 쓰는 통화, 연봉] — 싱가포르달러는 좁은 칸에서 줄이 갈라져, 묶음 이름에 적고 칸에는 '달러'로 쓴다 */
const LOCAL_SALARIES: readonly [NetPayCountry, string, string, readonly number[]][] = [
  ["US", "미국 캘리포니아", "USD", [50_000, 80_000, 100_000, 150_000, 200_000]],
  ["JP", "일본 도쿄", "JPY", [3_000_000, 4_000_000, 5_000_000, 6_000_000, 8_000_000, 10_000_000]],
  ["SG", "싱가포르(금액은 싱가포르달러)", "USD", [60_000, 100_000, 150_000, 200_000]],
];
/** 그 나라 돈으로 받는 연봉의 세후 — "일본 연봉 500만 엔이면 얼마" */
export const localNetRows: readonly { country: NetPayCountry; place: string; currency: string; rows: readonly LocalNetRow[] }[] = LOCAL_SALARIES.map(
  ([country, place, currency, salaries]) => ({
    country,
    place,
    currency,
    rows: salaries.map((gross) => {
      const { net } = netPay(country, gross);
      return { gross, net, wonPerMonth: (net * NET_PAY_RATES[country]) / 12 };
    }),
  }),
);

/** 현지 연봉 하나의 세후 — 질문과 답에 쓴다 */
export const localNet = (country: NetPayCountry, gross: number): LocalNetRow =>
  only(localNetRows.filter((g) => g.country === country), country).rows.find((r) => r.gross === gross)!;

/** 원화 최저임금 — 시급과 일급은 원까지, 월급은 만원까지 */
export const wageWon = (won: number, per: MinimumWageRow["per"]) => (per === "month" ? manwon(won) : `${won.toLocaleString("ko-KR")}원`);

/** 다른 나라 표에 나오는 차례 — 묶음 안은 한 달 평균(없으면 중위)이 많은 순 */
export interface OtherCountry {
  code: string;
  name: string;
  average?: PayRow;
  median?: PayRow;
}
const OTHER_NAMES: Readonly<Record<string, string>> = {
  SGP: "싱가포르", TWN: "대만", HKG: "홍콩", MYS: "말레이시아", THA: "태국", PHL: "필리핀", IND: "인도", IDN: "인도네시아",
  CHE: "스위스", DEU: "독일", GBR: "영국", AUS: "호주", CAN: "캐나다", FRA: "프랑스", RUS: "러시아",
};
const others = (codes: readonly string[]): OtherCountry[] =>
  codes
    .map((code) => ({
      code,
      name: OTHER_NAMES[code],
      average: nationalPay.find((r) => r.country === code && r.kind === "average"),
      median: nationalPay.find((r) => r.country === code && r.kind === "median"),
    }))
    .sort((a, b) => sortWon(b) - sortWon(a));
const sortWon = ({ average, median }: OtherCountry) => {
  const row = (average ?? median)!;
  return perMonth(row.won, row.per);
};
export const asianCountries = others(["SGP", "TWN", "HKG", "MYS", "THA", "PHL", "IND", "IDN"]);
export const westernCountries = others(["CHE", "DEU", "GBR", "AUS", "CAN", "FRA", "RUS"]);
