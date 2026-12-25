// 국세청 근로소득 연말정산 통계 — "내 연봉은 상위 몇 %인가"에 답하는 공식 숫자.
//
// 신고 인원·평균·1억원 초과: 국세청 국세통계, 이데일리 2025-12-23 https://news.nate.com/view/20251223n01601
// 중위·백분위: 국세청이 박성훈 의원실에 낸 '2024년 귀속 근로소득 신고 자료', 서울경제 2026-02-18
//   https://www.sedaily.com/article/20009950 · 2026-02-19 https://v.daum.net/v/20260219162104854
// 백분위 값은 그 백분위에 있는 사람들의 평균 급여다(상위 10% = 위에서 열 번째 1% 묶음). 사이 값은 채워 넣지 않고 "10~20% 사이"로만 말한다.
//
// ★ 해마다 12월 하순에 한 해씩 새로 나온다(2024년 귀속은 2025-12-22). 2025년 귀속이 나오면 이 파일의 숫자와 출처를 한 번에 바꾼다.
//   신고 인원·평균만 먼저 나오고 중위·백분위가 아직이면 바꾸지 않는다(두 해의 숫자를 섞지 않는다).

export interface OfficialWageStats {
  /** 귀속 연도 */
  year: number;
  /** 신고 인원, 만 명 */
  filersManPeople: number;
  /** 1인당 평균 총급여, 만원 */
  meanManwon: number;
  /** 중위 급여, 만원 */
  medianManwon: number;
  /** 총급여 1억원 초과 */
  over100m: { manPeople: number; sharePercent: number };
  /** [상위 %, 만원] — 큰 금액부터 */
  points: readonly (readonly [topPercent: number, manwon: number])[];
}

export const OFFICIAL_WAGE_STATS: OfficialWageStats = {
  year: 2024,
  filersManPeople: 2108,
  meanManwon: 4475,
  medianManwon: 3417,
  over100m: { manPeople: 154, sharePercent: 7.3 },
  points: [
    [10, 9117],
    [20, 6500],
    [30, 5100],
    [40, 4100],
    [50, 3417],
  ],
};

/** 총급여(만원)가 공식 통계에서 어디쯤인지 — "상위 30~40% 사이", "상위 7.3% 안", "중위(3,417만원)보다 아래" */
export function officialWageStanding(grossManwon: number, stats: OfficialWageStats = OFFICIAL_WAGE_STATS): string {
  if (grossManwon > 10_000) return `상위 ${stats.over100m.sharePercent}% 안`;
  let above = 0;
  for (const [top, manwon] of stats.points) {
    if (grossManwon >= manwon) return above === 0 ? `상위 ${top}% 안` : `상위 ${above}~${top}% 사이`;
    above = top;
  }
  return `중위(${stats.medianManwon.toLocaleString("ko-KR")}만원)보다 아래`;
}

export interface OfficialWageTier {
  /** 카드 가운데에 크게 적는 말 — "상위 7.3%", "상위 10~20%", "중위보다 아래" */
  headline: string;
  name: string;
  icon: string;
  color: string;
}

const TIERS = [
  { name: "CHALLENGER", icon: "👑", color: "from-blue-400 to-cyan-300" },
  { name: "GRANDMASTER", icon: "🔥", color: "from-yellow-400 to-orange-400" },
  { name: "MASTER", icon: "🦁", color: "from-red-500 to-orange-400" },
  { name: "DIAMOND", icon: "💎", color: "from-sky-400 to-blue-500" },
  { name: "PLATINUM", icon: "☘️", color: "from-teal-400 to-green-400" },
  { name: "GOLD", icon: "🥇", color: "from-yellow-500 to-amber-400" },
  { name: "SILVER", icon: "🥈", color: "from-slate-300 to-slate-400" },
] as const;

/** 연봉 카드의 등급 — 공식 통계에 있는 경계(1억원 초과, 상위 10·20·30·40·50%)만 쓴다 */
export function officialWageTier(grossManwon: number, stats: OfficialWageStats = OFFICIAL_WAGE_STATS): OfficialWageTier {
  if (grossManwon > 10_000) return { headline: `상위 ${stats.over100m.sharePercent}%`, ...TIERS[0] };
  const i = stats.points.findIndex(([, manwon]) => grossManwon >= manwon);
  if (i < 0) return { headline: "중위보다 아래", ...TIERS[TIERS.length - 1] };
  const top = stats.points[i][0];
  return { headline: i === 0 ? `상위 ${top}%` : `상위 ${stats.points[i - 1][0]}~${top}%`, ...TIERS[i + 1] };
}
