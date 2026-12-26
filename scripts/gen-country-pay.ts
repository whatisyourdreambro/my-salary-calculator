// scripts/gen-country-pay.ts — 나라별 임금 공식 통계(두 사람이 확인을 마친 JSON) → src/data/countryPay.ts
//
// 사용법: npx tsx scripts/gen-country-pay.ts <확인을 마친 JSON> [--check]
//   JSON 은 OECD·각 나라 통계 기관·환율 고시의 원문을 한 줄씩 열어 확인한 자료이고 저장소 밖에 있다. 네트워크를 쓰지 않는다.
//   --check 는 파일을 쓰지 않고 지금 파일과 다르면 1 로 끝난다.
//
// 숫자는 바꾸지 않는다. 원화는 '적힌 금액 × 환율 ÷ 단위'를 여기서 다시 셈해 자료의 원화 금액과 1원이라도 다르면 멈춘다.
// 줄마다 어느 숫자인지(what_ko)를 글자로 맞춰 고르므로, 자료의 차례가 바뀌어도 다른 숫자가 들어가지 않는다.
// 화면에 쓰는 짧은 말(label·who·period·place)만 이 파일에 적는다. 환율을 새로 읽으면(2027년 1월) 자료만 바꿔 다시 돌린다.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const OUT = join("src", "data", "countryPay.ts");

type Json = Record<string, unknown>;
interface RawSource {
  publisher: string;
  table: string;
  address: string;
  read_at: string;
  source_kind: string;
}
interface RawPay extends RawSource {
  what_ko: string;
  average_or_median: "average" | "median";
  amount: number;
  currency: string;
  per: "year" | "month" | "week";
  period: string;
  note?: string;
  quote?: string;
  also_read?: { address: string; read_at: string }[];
  computed_won: { amount: number; rate_period: string | null };
  by_age?: Json[];
}
interface RawWage extends RawSource {
  what_ko: string;
  amount: number;
  currency: string;
  per: "hour" | "day" | "month";
  valid_from: string;
  note?: string;
  quote?: string;
  computed_won: { amount: number; amount_at_last_rate?: number };
}
interface RawCountry {
  code: string;
  name_ko: string;
  national: RawPay[];
  minimum_wage: { rows: RawWage[] } | null;
  by_age_ten_years_computed?: { age: string; yen_per_year: number; computed_won: number }[];
}
interface RawOecd {
  code: string;
  name_ko: string;
  year: number;
  usd_ppp: number;
  currency: string;
  national_currency: number;
  won: number;
  rank_usd_ppp_2025?: number;
  rank_won_2025?: number;
}
interface RawRate {
  currency: string;
  name_ko: string;
  per_units: number;
  won_2025: number;
  won_2026_to_24_december: number;
  won_last: number;
  last_day: string;
  source_2025: string;
  source_2026: string;
}
interface RawYearRate {
  currency: string;
  name_ko: string;
  per_units: number;
  period: string;
  won: number;
  address: string;
}
interface Facts {
  collected: string;
  verification: { done_on: string };
  oecd_average_wages: { address: string; read_at: string; oecd_average_usd_ppp: Record<string, number>; rows: RawOecd[] };
  exchange_rates: { rates: RawRate[]; rates_2024: { rates: RawYearRate[] }; other_oecd_currencies: { rates: RawYearRate[] } };
  countries: RawCountry[];
  oecd_minimum_wages_2025: { address: string; rows: { code: string; name_ko: string; oecd_member: boolean; usd_ppp_per_hour_2025: number; rank_among_members?: number }[] };
}

/** 나라별 통계에서 쓰는 줄 — [나라, 자료의 what_ko(앞부분), 줄 이름, 해, 누구를 셌고 무엇이 들어 있는지] */
const PAY: readonly (readonly [string, string, string, string, string])[] = [
  ["KOR", "임금근로 일자리의 평균소득", "평균 월급", "2024년 12월", "임금근로 일자리 전체"],
  ["KOR", "임금근로 일자리의 중위소득", "중위 월급", "2024년 12월", "임금근로 일자리 전체"],
  ["USA", "한 해 임금 평균(사회보장청)", "평균 연봉", "2025년", "임금을 받은 사람 전부(시간제, 몇 달만 일한 사람 포함)"],
  ["USA", "한 해 임금 중위(사회보장청)", "중위 연봉", "2025년", "위와 같음"],
  ["USA", "전일제 근로자의 주급 중위", "전일제 중위 주급", "2026년 3분기", "일주일에 35시간 이상 일하는 직원"],
  ["JPN", "민간 회사 급여소득자의 한 해 평균 급여", "평균 연봉", "2025년", "한 해 내내 민간 회사에서 일한 사람(시간제, 임원 포함). 상여를 더한 금액이고 공무원은 빠짐"],
  ["JPN", "한 달 현금급여 평균(상여·연장수당 포함)", "평균 월급", "2025년", "직원 5명 이상 사업체(시간제 포함). 상여와 연장수당을 더한 금액"],
  ["JPN", "전일제 근로자의 한 달 정해진 급여 평균", "전일제 평균", "2025년 6월", "직원 10명 이상 민간 사업체. 상여와 연장수당은 빠짐"],
  ["JPN", "전일제 근로자의 한 달 정해진 급여 중위", "전일제 중위", "2025년 6월", "위와 같음"],
  ["CHN", "도시 비사영 단위의 한 해 평균 임금", "비사영 단위 평균", "2025년", "도시의 정부기관과 공공기관, 사영이 아닌 국내 기업, 외국계 기업"],
  ["CHN", "도시 사영기업의 한 해 평균 임금", "사영기업 평균", "2025년", "도시의 직원 5명 이상 사영기업"],
  ["CHN", "일정 규모 이상 기업의 한 해 평균 임금", "큰 기업 평균", "2025년", "16개 업종에서 일정 규모를 넘는 기업"],
  ["VNM", "임금을 받는 사람의 한 달 평균 소득", "임금을 받는 사람 평균", "2026년 1~9월", "자영업자는 빠짐"],
  ["VNM", "일하는 사람 전체의 한 달 평균 소득", "일하는 사람 전체 평균", "2026년 3분기", "자영업자와 농민까지 들어감"],
  ["VNM", "일하는 사람 전체의 한 달 평균 소득(한 해)", "일하는 사람 전체 평균", "2025년", "자영업자와 농민까지 들어감"],
  ["TWN", "한 해 총임금 평균", "평균", "2025년", "공업과 서비스업 직원(시간제 포함). 상여와 연장수당을 더한 금액이고, 정부기관과 학교는 빠짐"],
  ["TWN", "한 해 총임금 중위", "중위", "2025년", "위와 같음"],
  ["SGP", "직원의 한 달 평균 임금", "평균", "2025년", "국민과 영주권자. 평균은 상여를 더하고 회사가 넣는 연금 적립금은 뺀 금액, 중위는 전일제의 소득에 그 적립금까지 더한 금액"],
  ["SGP", "전일제로 일하는 주민의 한 달 소득 중위(회사 적립금 포함)", "중위", "2026년 중반", "위와 같음"],
  ["HKG", "한 달 임금 중위", "중위", "2025년 5~6월", "공무원, 농림어업, 함께 사는 가사도우미를 뺀 사업체 직원. 연말 상여는 빠짐. 평균 금액은 찾지 못함"],
  ["MYS", "한 달 임금 평균", "평균", "2025년", "전일제로 일하는 말레이시아 국민. 상여는 빠짐"],
  ["MYS", "한 달 임금 중위", "중위", "2025년", "위와 같음"],
  ["THA", "직원의 한 달 평균 임금", "평균", "2026년 3분기", "임금을 받는 직원의 기본급. 연장수당과 상여는 빠짐"],
  ["THA", "직원 한 사람의 한 달 보수 중위", "중위", "2025년", "국제노동기구가 태국 조사로 계산"],
  ["PHL", "직원 한 사람의 한 달 보수 평균", "평균", "2025년", "국제노동기구가 필리핀 조사로 계산. 하루 기본급에 365일치를 곱해 열두 달로 나눈 값이라 실제 월급보다 많게 나올 수 있음"],
  ["PHL", "직원 한 사람의 한 달 보수 중위", "중위", "2025년", "위와 같음"],
  ["IDN", "직원의 한 달 평균 임금(세후)", "평균", "2026년 8월", "보도에 따르면 통계청이 발표한 금액이고, 세금과 의무 보험료를 뺀 월급"],
  ["IDN", "직원 한 사람의 한 달 보수 중위", "중위", "2024년", "국제노동기구가 인도네시아 조사로 계산"],
  ["IND", "매달 임금을 받는 직원의 한 달 평균(남녀 합계)", "평균", "2025년", "매달 임금을 받는 직원. 일용직과 자영업자는 빠짐"],
  ["IND", "직원 한 사람의 한 달 보수 중위", "중위", "2025년", "국제노동기구가 인도 조사로 계산"],
  ["CHE", "한 달 임금 중위", "중위", "2024년 10월", "시간제를 전일제로 바꾸고 상여를 열두 달로 나눠 더한 금액. 두 해마다 조사하며, 평균 금액은 찾지 못함"],
  ["DEU", "전일제 직원의 한 해 임금 평균", "평균", "2025년", "전일제 직원. 휴가비와 크리스마스 상여가 들어감"],
  ["DEU", "전일제 직원의 한 해 임금 중위", "중위", "2025년", "위와 같음"],
  ["GBR", "전일제 직원의 한 해 임금 평균", "평균", "2025년 4월~2026년 4월", "같은 직장에서 1년 넘게 일한 전일제 직원. 잠정 금액"],
  ["GBR", "전일제 직원의 한 해 임금 중위", "중위", "2025년 4월~2026년 4월", "위와 같음"],
  ["AUS", "직원 전체의 주급 평균", "평균", "2026년 5월", "직원 전체(시간제 포함). 중위는 주된 일자리의 주급"],
  ["AUS", "직원의 주급 중위(주된 일자리)", "중위", "2025년 8월", "위와 같음"],
  ["CAN", "직원의 주급 평균", "평균", "2025년", "직원 전체(시간제 포함)"],
  ["CAN", "직원의 주급 중위", "중위", "2025년", "위와 같음"],
  ["FRA", "한 달 임금 평균(세전)", "평균", "2025년", "민간 회사 직원, 시간제는 전일제로 바꿔 계산. 평균은 사회보험료를 떼기 전, 중위는 뗀 뒤의 금액"],
  ["FRA", "한 달 임금 중위(보험료 뺀 금액)", "중위", "2025년", "위와 같음"],
  ["RUS", "직원의 한 달 평균 임금(1~8월)", "평균", "2026년 1~8월", "러시아 기관과 기업의 직원. 2025년 한 해 평균은 10만 1,784루블"],
];

/** 지역이나 묶음 하나의 월 금액 — 자료의 비고(note)에 적힌 숫자. [나라, 비고가 있는 줄, 이름, 금액, 비고에 있어야 하는 글자, 그 숫자가 다른 글에 있으면 함께 읽은 글의 주소와 이름] */
const PLACES: readonly (readonly [string, string, string, number, string, (readonly [string, string])?])[] = [
  ["VNM", "임금을 받는 사람의 한 달 평균 소득", "도시", 11_200_000, "도시 1,120만 동"],
  ["VNM", "임금을 받는 사람의 한 달 평균 소득", "농촌", 9_200_000, "농촌 920만 동"],
  ["THA", "직원의 한 달 평균 임금", "방콕", 21_272, "방콕 21,272바트"],
  ["PHL", "전일제 시급·월급제 직원의 한 달 평균 임금", "마닐라 수도권", 29_310, "마닐라 수도권 29,310페소"],
  ["PHL", "전일제 시급·월급제 직원의 한 달 평균 임금", "세부가 있는 중부 비사야", 19_084, "중부 비사야 19,084페소"],
  ["IDN", "직원의 한 달 평균 임금(세후)", "자카르타", 5_910_000, "자카르타 591만 루피아", ["databoks.katadata.co.id", "인도네시아 통계청(BPS), 카타다타 보도"]],
];

/** 최저임금 줄 — [나라, 자료의 what_ko(앞부분), 표에 쓰는 이름, 시행일을 쉬운 말로, 덧붙일 말] */
const WAGES: readonly (readonly [string, string, string, string, string?])[] = [
  ["KOR", "2027년 최저임금", "한국", "2027년 1월부터"],
  ["CHE", "제네바주 최저임금", "스위스 제네바주", "2027년 1월부터", "보도로 확인. 나라 전체의 최저임금은 없음"],
  ["AUS", "최저임금", "호주", "2026년 7월부터"],
  ["GBR", "최저임금(21세 이상)", "영국 21세 이상", "2026년 4월부터", "2027년 4월부터 13.21파운드"],
  ["DEU", "최저임금", "독일", "2027년 1월부터"],
  ["FRA", "최저임금(SMIC)", "프랑스", "2026년 12월부터"],
  ["CAN", "연방 최저임금", "캐나다 연방", "2026년 4월부터", "연방이 맡는 업종"],
  ["CAN", "온타리오주 최저임금", "캐나다 온타리오주", "2026년 10월부터"],
  ["CAN", "브리티시컬럼비아주 최저임금", "캐나다 브리티시컬럼비아주", "2026년 6월부터"],
  ["USA", "연방 최저임금", "미국 연방", "2009년 7월부터", "주 금액이 더 높으면 주 금액"],
  ["USA", "캘리포니아주 최저임금", "미국 캘리포니아주", "2027년 1월부터"],
  ["USA", "뉴욕주 최저임금(뉴욕시·롱아일랜드·웨스트체스터)", "미국 뉴욕시와 그 둘레", "2027년 1월에도 같은 금액"],
  ["JPN", "최저임금 전국 가중평균(2026년도)", "일본 전국 평균", "2026년 10~12월부터"],
  ["JPN", "도쿄 최저임금(가장 높음)", "일본 도쿄", "2026년 10월부터", "가장 높음. 가장 낮은 미야자키는 1,085엔"],
  ["JPN", "오사카 최저임금", "일본 오사카", "2026년 10월부터"],
  ["TWN", "시간 최저임금", "대만", "2027년 1월부터", "한 달은 3만 900대만달러"],
  ["HKG", "최저임금", "홍콩", "2026년 5월부터"],
  ["CHN", "상하이 월 최저임금(가장 높음)", "중국 상하이", "2025년 7월부터", "중국에서 가장 높음"],
  ["CHN", "베이징 월 최저임금", "중국 베이징", "2025년 9월부터", "시간제는 27.7위안으로 중국에서 가장 높음"],
  ["MYS", "월 최저임금", "말레이시아", "2025년 2월부터", "보도에 따르면 2027년 6월부터 2,000링깃"],
  ["IDN", "자카르타 월 최저임금(주 최저임금 가운데 가장 높음)", "인도네시아 자카르타", "2027년 1월부터"],
  ["IDN", "발리 월 최저임금", "인도네시아 발리", "2027년 1월부터", "보도로 확인"],
  ["RUS", "월 최저임금", "러시아", "2027년 1월부터"],
  ["VNM", "1지역(하노이·호찌민·하이퐁 시내 등) 월 최저임금", "베트남 하노이 등 1지역", "2027년 1월부터", "2026년 531만 동에서 오름. 가장 낮은 4지역은 404만 동"],
  ["THA", "하루 최저임금(가장 높음: 방콕, 촌부리, 푸껫 등)", "태국 방콕", "2025년 7월부터", "가장 높음. 가장 낮은 곳은 337바트"],
  ["PHL", "마닐라 수도권 하루 최저임금(농업 아님)", "필리핀 마닐라 수도권", "2026년 9월부터", "농업과 직원 15명 이하 가게는 718페소"],
  ["PHL", "세부 등 7지역 하루 최저임금(1급지)", "필리핀 세부시", "2026년 10월부터"],
];
/** 비고나 질문에만 쓰는 최저임금 — [나라, 자료의 what_ko, 이름] */
const NOTED_WAGES: readonly (readonly [string, string, string])[] = [
  ["JPN", "미야자키 최저임금(가장 낮음)", "미야자키"],
  ["TWN", "월 최저임금", "대만 월급"],
  ["VNM", "2지역(다낭 시내·호이안 등) 월 최저임금", "베트남 2지역"],
  ["VNM", "4지역 월 최저임금", "베트남 4지역"],
  ["THA", "하루 최저임금(가장 낮음: 나라티왓, 빠따니, 얄라)", "태국 남쪽 세 주"],
];

const day = (iso: string) => {
  if (!/^20\d{2}-\d{2}-\d{2}/.test(iso)) throw new Error(`날짜가 아님: ${iso}`);
  return iso.slice(0, 10);
};
const kindOf = (kind: string): "official" | "copy" | "press" => (/^second source/.test(kind) ? "press" : /copy|legal database/.test(kind) ? "copy" : "official");

function main() {
  const [input, ...flags] = process.argv.slice(2);
  if (!input || !existsSync(input)) throw new Error("사용법: npx tsx scripts/gen-country-pay.ts <확인을 마친 JSON> [--check]");
  const facts = JSON.parse(readFileSync(input, "utf8")) as Facts;
  const errors: string[] = [];
  const same = (id: string, mine: number, theirs: number) => {
    if (mine !== theirs) errors.push(`${id}: 다시 셈한 원화 ${mine} 와 자료의 ${theirs} 가 다름`);
    return mine;
  };

  const rates = facts.exchange_rates.rates.map((r) => ({
    currency: r.currency, name: r.name_ko, per: r.per_units,
    won2025: r.won_2025, won2026: r.won_2026_to_24_december, wonLast: r.won_last,
    url2025: r.source_2025, url2026: r.source_2026,
  }));
  const lastDays = new Set(facts.exchange_rates.rates.map((r) => r.last_day));
  if (lastDays.size !== 1) errors.push(`마지막 환율 날짜가 여럿: ${[...lastDays].join(", ")}`);
  const yearRates = [...facts.exchange_rates.rates_2024.rates, ...facts.exchange_rates.other_oecd_currencies.rates].map((r) => ({
    currency: r.currency, name: r.name_ko, per: r.per_units, year: Number(r.period), won: r.won, url: r.address,
  }));
  const rateFor = (currency: string, year: number) => {
    if (currency === "KRW") return { won: 1, per: 1 };
    const main = rates.find((r) => r.currency === currency);
    if (main && year === 2025) return { won: main.won2025, per: main.per };
    if (main && year === 2026) return { won: main.won2026, per: main.per };
    const other = yearRates.find((r) => r.currency === currency && r.year === year);
    if (!other) throw new Error(`환율이 없음: ${currency} ${year}`);
    return { won: other.won, per: other.per };
  };
  const toWon = (amount: number, currency: string, year: number) => {
    const { won, per } = rateFor(currency, year);
    return Math.round((amount * won) / per);
  };
  const country = (code: string) => {
    const found = facts.countries.find((c) => c.code === code);
    if (!found) throw new Error(`나라가 없음: ${code}`);
    return found;
  };
  const source = (r: RawSource) => ({ publisher: r.publisher === "ILO (ILOSTAT)" ? "국제노동기구" : r.publisher, table: r.table, url: r.address, kind: kindOf(r.source_kind), readOn: day(r.read_at) });
  const pickPay = (code: string, what: string) => {
    const rows = country(code).national;
    const hits = rows.filter((r) => r.what_ko === what);
    const loose = hits.length ? hits : rows.filter((r) => r.what_ko.startsWith(what));
    if (loose.length !== 1) throw new Error(`${code} '${what}' 줄이 ${loose.length}개`);
    return loose[0];
  };
  const rateYear = (period: string | null) => (period === null ? 0 : Number(period.slice(0, 4)));

  // 1) OECD — 2025년 값이 있는 33개국은 원화 순서, 나머지는 따로
  const oecd = facts.oecd_average_wages.rows.map((r) => ({
    code: r.code, name: r.name_ko, year: r.year, usdPpp: r.usd_ppp, currency: r.currency, local: r.national_currency,
    won: same(`OECD ${r.name_ko}`, toWon(r.national_currency, r.currency, r.year), r.won), rankWon: r.rank_won_2025, rankPpp: r.rank_usd_ppp_2025,
  }));
  const ranked = oecd.filter((r) => r.year === 2025).sort((a, b) => b.won - a.won);
  const byPpp = [...ranked].sort((a, b) => b.usdPpp - a.usdPpp);
  ranked.forEach((r, i) => {
    if (r.rankWon !== i + 1) errors.push(`${r.name}: 원화 순위 ${r.rankWon} → ${i + 1}`);
    if (r.rankPpp !== byPpp.indexOf(r) + 1) errors.push(`${r.name}: 구매력 순위 ${r.rankPpp} → ${byPpp.indexOf(r) + 1}`);
  });
  const older = oecd.filter((r) => r.year !== 2025).sort((a, b) => b.usdPpp - a.usdPpp)
    .map((r) => ({ code: r.code, name: r.name, year: r.year, usdPpp: r.usdPpp, currency: r.currency, local: r.local, won: r.won }));

  // 2) 나라별 통계
  const pay = PAY.map(([code, what, label, period, who]) => {
    const r = pickPay(code, what);
    const year = rateYear(r.computed_won.rate_period);
    return {
      country: code, label, kind: r.average_or_median, amount: r.amount, currency: r.currency, per: r.per, period, rateYear: year,
      won: same(`${code} ${label}`, toWon(r.amount, r.currency, year), r.computed_won.amount), who, source: source(r),
    };
  });
  const places = PLACES.map(([code, what, place, amount, text, other]) => {
    const r = pickPay(code, what);
    if (!r.note?.includes(text)) errors.push(`${code} ${place}: 비고에 '${text}' 가 없음`);
    const year = rateYear(r.computed_won.rate_period);
    const read = other && r.also_read?.find((x) => x.address.includes(other[0]));
    if (other && !read) errors.push(`${code} ${place}: 함께 읽은 글 ${other[0]} 가 없음`);
    const from = read ? { ...r, publisher: other[1], address: read.address, read_at: read.read_at } : r;
    return { country: code, place, amount, currency: r.currency, per: r.per, rateYear: year, won: toWon(amount, r.currency, year), source: source(from) };
  });
  const usa = pickPay("USA", "전일제 근로자의 주급 중위");
  const usaByAge = (usa.by_age as { age: string; median_week_usd: number }[]).filter((r) => r.age !== "16~24세")
    .map((r) => ({ age: r.age, amount: r.median_week_usd, won: toWon(r.median_week_usd, "USD", 2026) }));
  const japanByAge = country("JPN").by_age_ten_years_computed!.map((r) => ({
    age: r.age, amount: r.yen_per_year, won: same(`일본 ${r.age}`, toWon(r.yen_per_year, "JPY", 2025), r.computed_won),
  }));

  // 3) 최저임금 — 2026년 평균 환율과 마지막 고시 환율 두 가지
  const lastDay = [...lastDays][0];
  const wages = WAGES.map(([code, what, place, from, note]) => {
    const hits = country(code).minimum_wage!.rows.filter((r) => r.what_ko === what);
    if (hits.length !== 1) throw new Error(`${code} 최저임금 '${what}' 줄이 ${hits.length}개`);
    const r = hits[0];
    const rate = rates.find((x) => x.currency === r.currency);
    const wonLast = rate ? Math.round((r.amount * rate.wonLast) / rate.per) : r.amount;
    same(`${place} 마지막 환율`, wonLast, r.computed_won.amount_at_last_rate ?? r.amount);
    return {
      country: code, place, amount: r.amount, currency: r.currency, per: r.per, from,
      won: same(`${place} 최저임금`, toWon(r.amount, r.currency, 2026), r.computed_won.amount), wonLast, note, source: source(r),
    };
  });
  const noted = NOTED_WAGES.map(([code, what, place]) => {
    const r = country(code).minimum_wage!.rows.find((x) => x.what_ko === what);
    if (!r) throw new Error(`${code} 최저임금 '${what}' 줄이 없음`);
    return { country: code, place, amount: r.amount, currency: r.currency, per: r.per, won: same(place, toWon(r.amount, r.currency, 2026), r.computed_won.amount), source: source(r) };
  });
  // 비고에 손으로 적은 숫자는 자료의 원문 문구와 비고에도 있어야 한다
  for (const [code, what, text] of [
    ["VNM", "1지역(하노이·호찌민·하이퐁 시내 등) 월 최저임금", "5.310.000 | 5.700.000"],
    ["CHN", "베이징 월 최저임금", "시간제 최저임금 27.7위안은 전국에서 가장 높다"],
    ["PHL", "마닐라 수도권 하루 최저임금(농업 아님)", "농업, 직원 15명 이하 소매·서비스업 등은 718페소"],
  ] as const) {
    const r = country(code).minimum_wage!.rows.find((x) => x.what_ko === what);
    if (!`${r?.quote} ${r?.note}`.includes(text)) errors.push(`${code} 최저임금: 자료에 '${text}' 가 없음`);
  }
  const amountOf = (place: string) => noted.find((r) => r.place === place)!.amount.toLocaleString("ko-KR");
  for (const [place, text] of [["미야자키", `${amountOf("미야자키")}엔`], ["대만 월급", "3만 900대만달러"], ["베트남 4지역", "404만 동"], ["태국 남쪽 세 주", `${amountOf("태국 남쪽 세 주")}바트`]] as const) {
    if (!wages.some((r) => r.note?.includes(text))) errors.push(`${place}: 비고에 '${text}' 가 없음`);
  }
  const oecdWages = facts.oecd_minimum_wages_2025.rows.filter((r) => r.oecd_member)
    .sort((a, b) => b.usd_ppp_per_hour_2025 - a.usd_ppp_per_hour_2025)
    .map((r, i) => {
      if (r.rank_among_members !== i + 1) errors.push(`OECD 최저임금 ${r.name_ko} 순위 ${r.rank_among_members} → ${i + 1}`);
      return { rank: i + 1, code: r.code, name: r.name_ko, usdPpp: r.usd_ppp_per_hour_2025 };
    });

  if (ranked.length !== 33 || older.length !== 5) errors.push(`OECD 나라 수 ${ranked.length}+${older.length}`);
  if (oecdWages.length !== 30) errors.push(`OECD 최저임금 나라 수 ${oecdWages.length}`);
  const used = new Set([...ranked.map((r) => r.currency), ...pay.map((r) => r.currency), ...wages.map((r) => r.currency)]);
  for (const r of rates) if (!used.has(r.currency)) errors.push(`쓰지 않는 환율 ${r.currency}`);
  if (errors.length) throw new Error(`[gen-country-pay] 고칠 곳 ${errors.length}개\n  ${errors.join("\n  ")}`);

  /** 값이 있는 칸만, 한 줄로 */
  const literal = (value: unknown): string =>
    value !== null && typeof value === "object"
      ? `{ ${Object.entries(value).filter(([, v]) => v !== undefined).map(([k, v]) => `${k}: ${literal(v)}`).join(", ")} }`
      : JSON.stringify(value);
  const list = (name: string, type: string, doc: string, rows: readonly unknown[]) =>
    `/** ${doc} */\nexport const ${name}: readonly ${type}[] = [\n${rows.map((r) => `  ${literal(r)},`).join("\n")}\n];\n`;

  const text = `// AUTO-GENERATED by scripts/gen-country-pay.ts — DO NOT EDIT.
// 나라별 평균 연봉 쪽(/global)의 숫자. OECD 와 각 나라 통계 기관, 환율 고시의 원문을 ${facts.collected} 에 읽었고 ${facts.verification.done_on} 에 다른 사람이 다시 읽었다.
// 원화는 모두 '적힌 금액 × 환율 ÷ 단위'를 원 단위로 반올림한 값이다. 2025년 금액에는 2025년 평균 환율, 2026년 금액과 최저임금에는 2026년 평균 환율(1월 2일~12월 24일),
// 2024년 금액에는 2024년 평균 환율을 썼다. 나라마다 세는 사람과 임금의 뜻이 달라, 나라끼리 순위는 OECD 표로만 매긴다.
// 2027년 1월에 2026년 전체 평균 환율이 나오면 자료를 바꾸고 생성기를 다시 돌린다.
// ★ 서버 전용 — 클라이언트 컴포넌트에서 import 금지(필요한 값은 props 로 넘긴다).

export interface PaySource {
  /** 자료를 낸 기관 */
  publisher: string;
  /** 표나 발표의 이름 — 원문 그대로라 화면에는 쓰지 않는다 */
  table: string;
  url: string;
  /** official 기관이 직접 낸 자료, copy 기관 자료의 사본, press 보도로만 확인한 값 */
  kind: "official" | "copy" | "press";
  /** 원문을 읽은 날 */
  readOn: string;
}

/** 서울외국환중개 매매기준율의 날짜별 값 평균. 엔·동·루피아는 100 단위 값이다 */
export interface ExchangeRate {
  currency: string;
  name: string;
  per: number;
  won2025: number;
  /** 2026년 1월 2일부터 COUNTRY_RATES_LAST_DAY 까지의 평균 */
  won2026: number;
  /** COUNTRY_RATES_LAST_DAY 하루의 값 */
  wonLast: number;
  url2025: string;
  url2026: string;
}

/** 2025·2026년 표에 없는 통화나 해의 연평균 */
export interface YearRate {
  currency: string;
  name: string;
  per: number;
  year: number;
  won: number;
  url: string;
}

export interface OecdWage {
  code: string;
  name: string;
  year: number;
  /** 2025년 물가와 구매력으로 바꾼 미국 달러 */
  usdPpp: number;
  currency: string;
  /** 그해 자국 통화 금액 */
  local: number;
  won: number;
}

export interface RankedWage extends OecdWage {
  /** 원화 금액의 순위 */
  rankWon: number;
  /** 구매력 달러의 순위 */
  rankPpp: number;
}

export interface PayRow {
  country: string;
  label: string;
  kind: "average" | "median";
  amount: number;
  currency: string;
  per: "year" | "month" | "week";
  period: string;
  /** 원화로 바꾼 평균 환율의 해. 0 은 원화 자료 */
  rateYear: number;
  /** amount 를 원화로 바꾼 값 — 해·달·주 단위는 amount 와 같다 */
  won: number;
  /** 누구를 셌고 무엇이 들어 있는지 */
  who: string;
  source: PaySource;
}

export interface PlacePay {
  country: string;
  place: string;
  amount: number;
  currency: string;
  per: "year" | "month" | "week";
  rateYear: number;
  won: number;
  source: PaySource;
}

export interface AgePay {
  age: string;
  amount: number;
  won: number;
}

export interface MinimumWageRow {
  country: string;
  place: string;
  amount: number;
  currency: string;
  /** 법이 정한 단위 */
  per: "hour" | "day" | "month";
  from: string;
  /** 2026년 평균 환율 */
  won: number;
  /** COUNTRY_RATES_LAST_DAY 환율 */
  wonLast: number;
  note?: string;
  source: PaySource;
}

export type NotedWage = Omit<MinimumWageRow, "from" | "wonLast" | "note">;

export interface OecdMinimumWage {
  rank: number;
  code: string;
  name: string;
  /** 2025년 구매력 달러로 바꾼 한 시간 금액 */
  usdPpp: number;
}

/** 원문을 모두 다시 확인한 날 */
export const COUNTRY_PAY_CHECKED_ON = "${facts.verification.done_on}";
/** 2026년 평균 환율에 넣은 마지막 날 */
export const COUNTRY_RATES_LAST_DAY = "${lastDay}";
export const OECD_WAGES_URL = ${JSON.stringify(facts.oecd_average_wages.address)};
export const OECD_MINIMUM_WAGES_URL = ${JSON.stringify(facts.oecd_minimum_wages_2025.address)};
/** OECD 평균(2025년, 구매력 달러) — 단순평균이 아니라 OECD 가 낸 값 */
export const OECD_AVERAGE_USD_PPP = ${facts.oecd_average_wages.oecd_average_usd_ppp["2025"]};

${list("exchangeRates", "ExchangeRate", "2025년과 2026년 평균 환율", rates)}
${list("yearRates", "YearRate", "그 밖의 통화와 해의 평균 환율", yearRates)}
${list("oecdRanking", "RankedWage", "OECD 평균 임금, 2025년 값이 있는 33개국 — 원화 금액이 많은 순", ranked)}
${list("oecdOlder", "OecdWage", "2025년 값이 아직 없는 회원국 — 가장 새로운 해의 값. 순위를 매기지 않는다", older)}
${list("nationalPay", "PayRow", "각 나라 기관이 낸 평균과 중위", pay)}
${list("placePay", "PlacePay", "같은 통계의 지역 값", places)}
${list("usaWeeklyByAge", "AgePay", "미국 전일제 직원의 나이별 중위 주급(달러, 2026년 3분기). won 은 한 주 금액", usaByAge)}
${list("japanYearlyByAge", "AgePay", "일본 민간 회사 직원의 나이별 평균 연봉(엔, 2025년) — 국세청의 5세 단위 표 두 칸을 합쳐 셈한 값", japanByAge)}
${list("minimumWages", "MinimumWageRow", "2027년 1월 1일에 쓰는 최저임금", wages)}
${list("notedWages", "NotedWage", "비고와 질문에만 쓰는 최저임금(같은 자료의 다른 지역)", noted)}
${list("oecdMinimumWages", "OecdMinimumWage", "OECD 회원국 가운데 법정 최저임금이 있는 30개국의 시간당 최저임금(2025년)", oecdWages)}`;

  if (flags.includes("--check")) {
    const now = existsSync(OUT) ? readFileSync(OUT, "utf8").replace(/\r\n/g, "\n") : "";
    if (now !== text) throw new Error("[gen-country-pay] 지금 파일과 다름 — --check 를 빼고 다시 돌릴 것");
    console.log("[gen-country-pay] 같음");
    return;
  }
  writeFileSync(OUT, text.replace(/\n/g, "\r\n"));
  console.log(`[gen-country-pay] ${OUT}: OECD ${ranked.length}+${older.length}, 나라별 ${pay.length}, 최저임금 ${wages.length}, 환율 ${rates.length}`);
}

main();
