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
  /** 매칭 키 */
  key: string;
  /** 표시 라벨 */
  label: string;
  /** 평균 순자산 (만원) */
  avgManwon: number;
}

// 단위: 만원
const NET_WORTH_BY_AGE: NetWorthBracket[] = [
  { key: "under40", label: "39세 이하", avgManwon: 22793 },
  { key: "40s", label: "40대", avgManwon: 52020 },
  { key: "50s", label: "50대", avgManwon: 58848 },
  { key: "60plus", label: "60세 이상", avgManwon: 55833 },
];

export const NET_WORTH_SURVEY_LABEL = "2026년 가계금융복지조사 (가구 기준)";

// salaryRankData.ts의 세분 연령대 키 → 순자산 연령 브래킷 매핑.
// 순자산 조사는 4개 구간(39세이하/40대/50대/60세이상)으로만 공표되므로
// 20·30대는 모두 "39세 이하" 구간에 매핑한다.
const AGE_GROUP_TO_BRACKET: Record<string, string> = {
  "20s_early": "under40",
  "20s_late": "under40",
  "30s_early": "under40",
  "30s_late": "under40",
  "40s_early": "40s",
  "40s_late": "40s",
  "50s": "50s",
  // 하위 호환 키
  "20s": "under40",
  "30s": "under40",
  "40s": "40s",
};

/** 세분 연령대 키로 해당 순자산 브래킷을 반환 (없으면 null). */
export function netWorthForAgeGroup(ageGroupKey: string): NetWorthBracket | null {
  const bracketKey = AGE_GROUP_TO_BRACKET[ageGroupKey];
  if (!bracketKey) return null;
  return NET_WORTH_BY_AGE.find((b) => b.key === bracketKey) ?? null;
}
