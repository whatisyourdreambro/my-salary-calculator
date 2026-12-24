// 연령대별 연봉 백분위 데이터 (단위: 만원)
// 자체 참고표 (공식 원자료·기준연도 미검증)

export const SALARY_PERCENTILES: Record<string, number[]> = {
  // [상위 1%, 상위 5%, 상위 10%, 상위 25%, 상위 50%, 상위 75%]
  "20s_early": [6000,  4500,  3800,  3000,  2500,  2000],
  "20s_late":  [9000,  7000,  5800,  4500,  3500,  2800],
  "30s_early": [11000, 8000,  6500,  5000,  3900,  3000],
  "30s_late":  [14000, 10500, 8500,  6200,  4600,  3400],
  "40s_early": [16000, 12000, 9500,  6800,  4800,  3400],
  "40s_late":  [20000, 14000, 11000, 7500,  5200,  3600],
  "50s":       [20000, 14000, 11000, 7500,  5200,  3500],
  // 나이대를 모를 때(연봉 티어 카드, 알 수 없는 키) 쓰는 30대 전체
  "30s": [12000, 9000,  7500,  5500,  4200,  3200],
};

export const AGE_GROUPS = [
  { key: "20s_early", label: "20대 초반" },
  { key: "20s_late",  label: "20대 후반" },
  { key: "30s_early", label: "30대 초반" },
  { key: "30s_late",  label: "30대 후반" },
  { key: "40s_early", label: "40대 초반" },
  { key: "40s_late",  label: "40대 후반" },
  { key: "50s",       label: "50대 이상" },
];

export const TIER_CONFIG = [
  { percentile: 1,   name: "CHALLENGER",   color: "from-blue-400 to-cyan-300",    icon: "💎" },
  { percentile: 5,   name: "GRANDMASTER",  color: "from-yellow-400 to-orange-400", icon: "👑" },
  { percentile: 10,  name: "MASTER",       color: "from-red-500 to-orange-400",   icon: "🦁" },
  { percentile: 25,  name: "DIAMOND",      color: "from-sky-400 to-blue-500",     icon: "💠" },
  { percentile: 50,  name: "PLATINUM",     color: "from-teal-400 to-green-400",   icon: "☘️" },
  { percentile: 75,  name: "GOLD",         color: "from-yellow-500 to-amber-400", icon: "🥇" },
  { percentile: 100, name: "SILVER",       color: "from-slate-300 to-slate-400",  icon: "🥈" },
];

export function calculateSalaryRank(ageGroup: string, salary: number) {
  const percentiles = Object.hasOwn(SALARY_PERCENTILES, ageGroup)
    ? SALARY_PERCENTILES[ageGroup]
    : SALARY_PERCENTILES["30s"];
  const salaryMan = salary / 10000;

  for (let i = 0; i < percentiles.length; i++) {
    if (salaryMan >= percentiles[i]) return { ...TIER_CONFIG[i] };
  }
  return { ...TIER_CONFIG[TIER_CONFIG.length - 1] };
}
