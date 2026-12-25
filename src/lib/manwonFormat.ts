// src/lib/manwonFormat.ts
//
// 만원 단위 금액 → 한글 표기 (예: 5,200만원 / 1억 2,000만원 / 2억원).
//
// 1억(10,000만원) 이상만 억 표기로 바꾸고, 1억 미만은 종전 문자열
// `${n.toLocaleString("ko-KR")}만원` 과 바이트 단위로 같다. "12,000만원" 같은
// 다섯 자리 만원 표기는 SERP 가독성이 나빠 CTR 을 깎는다 — 원 단위 헬퍼
// formatSalaryKorean(src/lib/seo.ts)으로 /salary·회사 제목을 바꾼 근거와 같다
// (seo.ts buildSalaryAmountMetadata 주석). 정수 입력에서는 두 헬퍼 결과가 같고,
// 이 함수는 공시 원값처럼 소수 만원(12,345.6)도 반올림 없이 보존한다.

const EOK_IN_MANWON = 10_000;

/** toLocaleString 기본 최대 소수 3자리에 맞춘 반올림 */
const round3 = (n: number) => Math.round(n * 1000) / 1000;

export function formatManwonKorean(manwon: number): string {
  // 억 여부는 표시 정밀도(소수 3자리)로 반올림한 값으로 판정한다 — 9999.9996 이 "10,000만원" 으로
  // 새지 않도록. 1억 미만 분기는 원값 그대로 포맷해 종전 문자열과 바이트 동일.
  if (!Number.isFinite(manwon) || round3(manwon) < EOK_IN_MANWON) {
    return `${manwon.toLocaleString("ko-KR")}만원`;
  }
  const rounded = round3(manwon);
  let eok = Math.floor(rounded / EOK_IN_MANWON);
  // 부동소수 잔차 제거(12345.6 − 10000 = 2345.6000000000004)
  let rest = round3(rounded - eok * EOK_IN_MANWON);
  // 잔여가 반올림으로 1억에 닿으면 억 자리로 올린다 ("1억 10,000만원" 방지)
  if (rest >= EOK_IN_MANWON) {
    eok += 1;
    rest = round3(rest - EOK_IN_MANWON);
  }
  return rest > 0
    ? `${eok}억 ${rest.toLocaleString("ko-KR")}만원`
    : `${eok}억원`;
}

/**
 * 좁은 칸(카드·표·제목 옆)용 짧은 표기 — "13,000만원" → "1.3억원", "10,500만원" → "1.05억원". 종전 다섯 자리 표기보다 늘 좁아서
 * 광고 위 줄 수가 늘지 않는다. 100만원 단위로 떨어지지 않는 금액은 소수점이 길어지므로 "1억 2,147만원"으로 적는다. 1억 미만은 종전 글자 그대로.
 */
export function formatManwonShort(manwon: number): string {
  if (manwon < EOK_IN_MANWON || manwon % 100 !== 0) return formatManwonKorean(manwon);
  return `${manwon / EOK_IN_MANWON}억원`;
}

/**
 * 만원 범위. 둘 다 1억 미만이면 종전 글자 그대로 "5,500~9,000만원", 한쪽이라도 1억 이상이면 "8,000만~1.3억원"·"1억~1.8억원".
 */
export function formatManwonRange(min: number, max: number): string {
  if (max < EOK_IN_MANWON) return `${min.toLocaleString("ko-KR")}~${max.toLocaleString("ko-KR")}만원`;
  return `${formatManwonShort(min).replace(/원$/, "")}~${formatManwonShort(max)}`;
}
