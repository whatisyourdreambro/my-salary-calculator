// 지역의 평균 연봉 — 시·도 17곳은 국세청 2025년 귀속(사는 곳 기준), 판교·여의도는 공식 통계가 없어 자체 추정을 쓴다. 서버에서만 쓴다.
import type { RegionProfile } from "@/data/regionsData";
import { DISTRICTS_2025, PROVINCES_2025 } from "@/data/officialWageGroups.generated";
import { OFFICIAL_WAGE_STATS } from "@/data/officialWageStats";
import { formatManwonKorean } from "@/lib/manwonFormat";

const { year, meanManwon } = OFFICIAL_WAGE_STATS;
const provinceOf = new Map(PROVINCES_2025.map((row) => [row[0], row]));
/** 시·도의 일부인 두 곳 — [시·도, 그곳이 있는 시·군·구] */
const PARTS: Record<string, readonly [province: string, district: string]> = { pangyo: ["경기", "성남시"], yeouido: ["서울", "영등포구"] };

export interface RegionAverage {
  manwon: number;
  /** 국세청 통계인지(아니면 자체 추정) */
  official: boolean;
  people?: number;
  over100mPercent?: number;
}

export function regionAverage({ id, nameShort, salary }: Pick<RegionProfile, "id" | "nameShort" | "salary">): RegionAverage {
  const row = PARTS[id] ? undefined : provinceOf.get(nameShort);
  if (row) return { manwon: row[2], official: true, people: row[1], over100mPercent: row[3] };
  if (salary.overall === undefined) throw new Error(`평균 연봉이 없는 지역: ${id}`);
  return { manwon: salary.overall, official: false };
}

/** 평균이 높은 시·도부터, 자체 추정인 두 곳은 맨 뒤에 */
export function sortByAverage<T extends Pick<RegionProfile, "id" | "nameShort" | "salary">>(regions: readonly T[]): T[] {
  const key = (region: T) => { const { official, manwon } = regionAverage(region); return (official ? 100_000 : 0) + manwon; };
  return [...regions].sort((a, b) => key(b) - key(a) || a.id.localeCompare(b.id));
}

/** 그 시·도의 시·군·구 평균(높은 곳부터)과, 판교·여의도라면 그곳이 있는 시·군·구 */
export function regionDistricts({ id, nameShort }: Pick<RegionProfile, "id" | "nameShort">) {
  const [province, home] = PARTS[id] ?? [nameShort, undefined];
  const rows = DISTRICTS_2025[province] ?? [];
  /** 서울 "구", 부산 "군·구", 경기 "시·군" */
  const units = ["시", "군", "구"].filter((unit) => rows.some(([name]) => name.endsWith(unit))).join("·");
  return { province, home, rows, units };
}

/** 전국 시·군·구에서 평균이 높은 곳 — "대구 수성구"처럼 시·도를 붙인다 */
export const topDistricts = (count: number) =>
  Object.entries(DISTRICTS_2025).flatMap(([province, rows]) => rows.map(([name, manwon]) => ({ province, name, manwon })))
    .sort((a, b) => b.manwon - a.manwon).slice(0, count);

/** 시·군·구 한 곳의 평균 — "5,513만원" */
export const districtAverage = (province: string, name: string): string => formatManwonKorean(DISTRICTS_2025[province].find(([district]) => district === name)![1]);

/** "○○ 평균 연봉이 얼마인가요?" 의 답 */
export function officialAverageAnswer(nameShort: string): string {
  const [, people, manwon, over100m] = provinceOf.get(nameShort)!;
  const gap = manwon - meanManwon;
  const { rows, units } = regionDistricts({ id: "", nameShort });
  const top = rows.slice(0, 3).map(([name, value]) => `${name} ${formatManwonKorean(value)}`);
  return `국세청 ${year}년 귀속 통계로 ${formatManwonKorean(manwon)}입니다. ${nameShort}에 사는 근로자 ${Math.round(people / 10_000).toLocaleString("ko-KR")}만 명의 총급여 평균이고, 전국 평균 ${formatManwonKorean(meanManwon)}보다 ${formatManwonKorean(Math.abs(gap))} ${gap > 0 ? "많습니다" : "적습니다"}. 총급여가 1억원을 넘는 사람은 ${over100m}%입니다. 회사가 있는 곳이 아니라 사는 곳으로 나눈 통계입니다.${top.length === 3 ? ` ${units}별로는 ${top.join(", ")} 순으로 높습니다.` : ""}`;
}
