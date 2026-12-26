// 사람이 쓰는 대로 적은 금액을 원으로 읽는다 (2026-12-27).
//
//   readMoney("5천") → 50,000,000 · readMoney("1억2천") → 120,000,000 · readMoney("6,000만원") → 60,000,000
//
//  - 단위(억·천·백·만)가 하나라도 있을 때만 읽는다. 숫자만 적은 글은 null 이다 → 입력 칸은 종전 그대로 원으로 본다.
//  - 연봉·월급을 적는 칸이라 "5천"은 5천만원, "1억 2,500"은 1억 2,500만원으로 읽는다.
//  - 뜻이 갈리는 글("5천 3억", "만")은 읽지 않는다.

const EOK = 100_000_000;
const MAN = 10_000;

/** "4천5백" · "4,500" · "4500" · "0.5천" → 만원 단위 수. 못 읽으면 null */
function readManwon(text: string): number | null {
  if (text === "") return 0;
  if (/^\d+(?:\.\d+)?$/.test(text)) return Number(text);
  const match = /^(?:(\d+(?:\.\d+)?)천)?(?:(\d)백)?(\d{1,3})?$/.exec(text);
  if (!match || (!match[1] && !match[2])) return null;
  return Number(match[1] ?? 0) * 1000 + Number(match[2] ?? 0) * 100 + Number(match[3] ?? 0);
}

/** 단위가 있는 금액 글을 원으로. 단위가 없거나 읽을 수 없으면 null */
export function readMoney(input: string): number | null {
  const text = input.normalize("NFKC").replace(/[\s,]/g, "").replace(/원$/, "");
  if (!/[억천백만]/.test(text)) return null;
  const parts = /^(?:(\d+(?:\.\d+)?)억)?(.*)$/.exec(text)!;
  const manwon = readManwon(parts[2].replace(/만$/, ""));
  if (manwon === null || (parts[1] === undefined && manwon === 0)) return null;
  // "1억 20000" 처럼 뒤가 1억을 넘으면 잘못 적은 글로 본다
  if (parts[1] !== undefined && manwon >= 10_000) return null;
  const won = Math.round(Number(parts[1] ?? 0) * EOK + manwon * MAN);
  return Number.isSafeInteger(won) && won > 0 ? won : null;
}

/**
 * 만원 단위로 적은 것 같은 작은 수인가 — 연봉 칸에 "5000" 이라고 적으면 5,000원이 된다.
 * 1만~9만 9,999 는 "12000"(1억 2,000만원)일 수도 있어 같은 묻기를 한다. 돌려주는 값은 만원으로 읽은 원 단위 금액.
 */
export function likelyManwon(won: number, least: number): number | null {
  return won > 0 && won < 100_000 && won * MAN >= least ? won * MAN : null;
}

/**
 * NumberInput 의 readText 로 넘기는 모양 — "5천만"·"1억2천" 을 원 단위 숫자 글로, 못 알아들으면 null.
 * 연봉·집값·대출처럼 큰 금액 칸에만 쓴다. 밥값을 나누는 칸의 "5천"은 5천원이다.
 */
export const readWon = (text: string) => {
  const won = readMoney(text);
  return won === null ? null : String(won);
};
