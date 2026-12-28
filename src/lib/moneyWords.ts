// 넣은 숫자를 말로 되읽는다 — "120,000,000" 옆에 "1억 2,000만원" (2026-12-27, 구역 D). 계산기 입력 칸이 함께 쓴다.

/** 큰 금액의 보조 표기 — "3억 85만" 처럼 감을 잡아 주되 정확값을 대체하지 않는다. 1만원 아래는 null */
export const compactKo = (v: number): string | null => {
  if (!Number.isFinite(v)) return null;
  const abs = Math.abs(Math.round(v));
  if (abs < 10000) return null;
  const sign = v < 0 ? "-" : "";
  const eok = Math.floor(abs / 100000000);
  const man = Math.floor((abs % 100000000) / 10000);
  if (eok > 0) return `${sign}${eok.toLocaleString("ko-KR")}억${man > 0 ? ` ${man.toLocaleString("ko-KR")}만` : ""}`;
  return `${sign}${man.toLocaleString("ko-KR")}만`;
};

/** 칸 오른쪽에 적을 글 — 큰 금액은 억·만(가장 가까운 만원), 긴 개월은 년. 그 밖에는 단위만 */
export const readBack = (v: number, unit = ""): string => {
  if (unit === "원" && Math.abs(v) >= 10_000) {
    // 100억부터는 억까지만 — 친 숫자와 자리를 나누려고
    if (Math.abs(v) >= 1e10) return `${v % 1e8 ? "약 " : ""}${Math.round(v / 1e8).toLocaleString("ko-KR")}억원`;
    return `${v % 10_000 ? "약 " : ""}${compactKo(Math.round(v / 10_000) * 10_000)}원`;
  }
  if (unit === "개월" && v >= 12 && Number.isInteger(v)) return `${Math.floor(v / 12)}년${v % 12 ? ` ${v % 12}개월` : ""}`;
  return unit;
};

/** 되읽는 글(13px)이 차지하는 폭(rem) — 친 숫자와 겹치지 않게 칸의 오른쪽을 비운다 */
export const room = (text: string) => Array.from(text).reduce((w, c) => w + (c > "\u3000" ? 0.74 : /[\d%A-Za-z]/.test(c) ? 0.52 : 0.26), 1.4);

/** 칸의 글("48,000,000")을 숫자로 — 빈 칸은 0 */
export const digits = (text: string) => Number(text.replace(/,/g, "")) || 0;
/** 숫자를 칸의 글로 */
export const grouped = (n: number) => n.toLocaleString("ko-KR", { maximumFractionDigits: 10 });
