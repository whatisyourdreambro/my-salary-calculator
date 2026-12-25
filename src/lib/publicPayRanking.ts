// 공공기관·지방공기업 신입 초봉 순위 — 화면과 서버가 함께 쓰는 이름표와 줄의 모양(자료는 src/data/publicPayAll.ts, 계산은 publicPayRows.ts).
// ⚠️ 클라이언트 번들에 실린다 — 자료 파일을 여기서 import 하지 않는다.
export const PUBLIC_PAY_KINDS = ["공기업", "준정부기관", "기타공공기관", "지방공기업"] as const;

/** 순위표 한 줄. 금액은 만원, 근속은 년 */
export type PublicPayRow = readonly [
  name: string,
  kind: number,
  place: string,
  entry: number | null,
  /** 신입 초봉의 세후 월급(만원) */
  net: number | null,
  average: number,
  tenure: number | null,
  href: string | null,
  /** 신입 초봉에 성과상여금이 들어 있으면 1 */
  bonus: 0 | 1,
  /** 줄임말 — 이름 찾기에만 쓴다 */
  short?: string,
];
