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
 * 만원 범위. 둘 다 1억 미만이면 종전 글자 그대로 "5,500~9,000만원", 한쪽이라도 1억 이상이면
 * "8,000만~1억 3,000만원"·"1억~1억 8,000만원" 처럼 억으로 적는다("10,000~18,000만원"은 읽기 어렵다).
 */
export function formatManwonRange(min: number, max: number): string {
  if (max < EOK_IN_MANWON) return `${min.toLocaleString("ko-KR")}~${max.toLocaleString("ko-KR")}만원`;
  return `${formatManwonKorean(min).replace(/원$/, "")}~${formatManwonKorean(max)}`;
}

/**
 * 좁은 칸용 짧은 표기 — 1억 이상이고 10만원 단위로 떨어지면 "1.35억원"·"2.185억원", 아니면 formatManwonKorean 과 같다.
 * 광고 위 표·버튼에서 "13,500만원"을 "1억 3,500만원"으로 쓰면 글자가 넓어져 줄이 늘고 광고가 최대 75px 내려갔다
 * (2026-12-25 실측: 직업 24쪽·업종 2쪽, 360~547px 화면). 이 표기는 종전 글자보다 넓지 않다.
 */
export function formatManwonShort(manwon: number): string {
  if (!Number.isFinite(manwon) || manwon < EOK_IN_MANWON || manwon % 10 !== 0) return formatManwonKorean(manwon);
  return `${Math.round(manwon / 10) / 1000}억원`;
}

/** 짧은 범위 표기 — "5,500~9,000만원"·"8,000만~1.3억원"·"1억~1.8억원" */
export function formatManwonShortRange(min: number, max: number): string {
  if (max < EOK_IN_MANWON) return formatManwonRange(min, max);
  return `${formatManwonShort(min).replace(/원$/, "")}~${formatManwonShort(max)}`;
}
