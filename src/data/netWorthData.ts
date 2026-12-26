// src/data/netWorthData.ts
//
// 가구주 연령대별 "평균 순자산" — 2026년 가계금융복지조사 결과 (2026.3.31 기준).
// 출처: 국가데이터처(옛 통계청)·한국은행·금융감독원 공동 「2026년 가계금융복지조사 결과」(2026-12-03 발표)
//   - 보도자료 PDF·연령별 자산·부채·순자산 표(네 구간 모두): https://kpia.re.kr/posts/PvtrbVj
//   - 보도(40대·50대·60세 이상): https://biz.heraldcorp.com/article/10974921
//   - 보도(39세 이하 2억 2,793만원): https://www.diarypoint.com/news/articleView.html?idxno=7866
// 순자산 = 자산 − 부채. 개인이 아닌 "가구(가구주 연령)" 기준 평균값.
// 조사는 해마다 12월 초에 발표된다 — 갱신할 때 '39세 이하'(29세 이하·30대가 아님) 칸을 쓴다.

export interface NetWorthBracket {
  /** 표시 라벨 */
  label: string;
  /** 평균 순자산 (만원) */
  avgManwon: number;
}

// 단위: 만원
export const NET_WORTH_BY_AGE: readonly NetWorthBracket[] = [
  { label: "39세 이하", avgManwon: 22793 },
  { label: "40대", avgManwon: 52020 },
  { label: "50대", avgManwon: 58848 },
  { label: "60세 이상", avgManwon: 55833 },
];

export const NET_WORTH_SURVEY_LABEL = "2026년 가계금융복지조사 (가구 기준)";

/** 순위 계산기의 나이대("30대 초반"·"60대"·"70세 이상")에 맞는 순자산 구간 — 조사는 네 구간으로만 나온다 */
export function netWorthForAge(ageLabel: string): NetWorthBracket | null {
  const decade = Number(/^([2-9])0/.exec(ageLabel)?.[1]);
  if (!decade) return null;
  return NET_WORTH_BY_AGE[decade < 4 ? 0 : Math.min(decade - 3, 3)];
}
