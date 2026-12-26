// 다른 나라 돈을 읽기 쉬운 한글 금액으로 — "6만 9,862달러", "1,010만 동". 자료를 읽지 않아 클라이언트에서도 쓴다.

/** 화면에 쓰는 통화 이름 — 사이트 글꼴에 없는 통화 기호 대신 한글로 적는다 */
const CURRENCY_WORDS: Readonly<Record<string, string>> = {
  KRW: "원", USD: "달러", JPY: "엔", CNY: "위안", EUR: "유로", GBP: "파운드", CAD: "캐나다달러", CHF: "프랑", AUD: "호주달러",
  HKD: "홍콩달러", TWD: "대만달러", THB: "바트", SGD: "싱가포르달러", IDR: "루피아", MYR: "링깃", INR: "루피", PHP: "페소", VND: "동", RUB: "루블",
};

/** 1만 미만은 자료에 적힌 소수까지("17.40달러", "1,232달러"), 1만부터는 1단위에서 반올림한다. 원화만 "10,700원"처럼 쉼표로 */
export function localAmount(amount: number, currency: string): string {
  const word = CURRENCY_WORDS[currency];
  if (!word) throw new Error(`통화 이름이 없음: ${currency}`);
  if (currency === "KRW") return `${Math.round(amount).toLocaleString("ko-KR")}원`;
  if (amount < 10_000) {
    const digits = Number.isInteger(amount) ? 0 : 2;
    return `${amount.toLocaleString("ko-KR", { minimumFractionDigits: digits, maximumFractionDigits: digits })}${word}`;
  }
  const whole = Math.round(amount);
  const man = Math.floor(whole / 10_000).toLocaleString("ko-KR");
  const rest = whole % 10_000;
  return rest ? `${man}만 ${rest.toLocaleString("ko-KR")}${word}` : `${man}만 ${word}`;
}

/** 문장 안의 금액이 '1억 / 6,875만원'처럼 줄 끝에서 갈라지지 않게 억·만·약 뒤의 빈칸을 붙은 빈칸으로 바꾼다(검색용 글에는 쓰지 않는다) */
export const keepAmounts = (text: string) =>
  text.replace(/(\d[억만]) (?=\S)/g, "$1\u00a0").replace(/(^|[\s(])약 (?=\d)/g, "$1약\u00a0");
