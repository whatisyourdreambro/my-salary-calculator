// 계급·급수별 월급 쪽 29개의 주소와 이름 — 라우트·사이트맵·검색·링크가 함께 쓴다.
// 헤더 검색 묶음에도 실리므로 봉급표나 계산 엔진을 import 하지 않는다. 글과 금액은 index.ts.
// 9급·7급·5급은 /job/civil-servant-9·7·5 가 이미 있어 여기에 없다.
import type { RankFamily } from "@/lib/rankPay";

export interface RankNav {
  family: RankFamily;
  slug: string;
  /** 화면 이름 — '대위', '8급 공무원' */
  name: string;
  /** 검색에서 함께 찾는 말 */
  aliases?: readonly string[];
}
export interface RankFamilyNav {
  /** 주소의 앞부분 */
  base: string;
  /** 이동 경로에 쓰는 봉급표 쪽 */
  hub: { name: string; path: string };
  /** '군인 계급' */
  groupLabel: string;
}

export const RANK_FAMILIES: Readonly<Record<RankFamily, RankFamilyNav>> = {
  military: { base: "/military-pay", hub: { name: "군인 월급", path: "/military-pay-2026" }, groupLabel: "군인 계급별 월급" },
  police: { base: "/police-pay", hub: { name: "경찰 봉급표", path: "/police-pay-2027" }, groupLabel: "경찰 계급별 월급" },
  fire: { base: "/firefighter-pay", hub: { name: "소방 봉급표", path: "/firefighter-pay-2027" }, groupLabel: "소방 계급별 월급" },
  general: { base: "/civil-servant-pay", hub: { name: "공무원 봉급표", path: "/civil-servant-pay-2027" }, groupLabel: "공무원 급수별 월급" },
  teacher: { base: "/teacher-pay", hub: { name: "교사 봉급표", path: "/teacher-pay-2027" }, groupLabel: "교장·교감 월급" },
};

export const RANK_NAV: readonly RankNav[] = [
  { family: "military", slug: "enlisted", name: "병장·상병·일병·이병", aliases: ["병장", "상병", "일병", "이병", "병사", "군대"] },
  { family: "military", slug: "hasa", name: "하사" },
  { family: "military", slug: "jungsa", name: "중사" },
  { family: "military", slug: "sangsa", name: "상사" },
  { family: "military", slug: "wonsa", name: "원사" },
  { family: "military", slug: "junwi", name: "준위" },
  { family: "military", slug: "sowi", name: "소위" },
  { family: "military", slug: "jungwi", name: "중위" },
  { family: "military", slug: "daewi", name: "대위" },
  { family: "military", slug: "soryeong", name: "소령" },
  { family: "military", slug: "jungryeong", name: "중령" },
  { family: "military", slug: "daeryeong", name: "대령" },
  { family: "military", slug: "general", name: "준장·소장", aliases: ["준장", "소장", "장군", "중장", "대장"] },
  { family: "police", slug: "sungyeong", name: "순경" },
  { family: "police", slug: "gyeongjang", name: "경장" },
  { family: "police", slug: "gyeongsa", name: "경사" },
  { family: "police", slug: "gyeongwi", name: "경위" },
  { family: "police", slug: "gyeonggam", name: "경감" },
  { family: "police", slug: "gyeongjeong", name: "경정" },
  { family: "police", slug: "chonggyeong", name: "총경" },
  { family: "fire", slug: "sobangsa", name: "소방사" },
  { family: "fire", slug: "sobanggyo", name: "소방교" },
  { family: "fire", slug: "sobangjang", name: "소방장" },
  { family: "fire", slug: "sobangwi", name: "소방위" },
  { family: "fire", slug: "sobanggyeong", name: "소방경" },
  { family: "general", slug: "grade-8", name: "8급 공무원", aliases: ["8급", "공무원 8급"] },
  { family: "general", slug: "grade-6", name: "6급 공무원", aliases: ["6급", "공무원 6급"] },
  { family: "general", slug: "grade-4", name: "4급 공무원", aliases: ["4급", "공무원 4급", "서기관"] },
  { family: "teacher", slug: "principal", name: "교장·교감", aliases: ["교장", "교감", "교장선생님"] },
];

export const rankPath = (rank: Pick<RankNav, "family" | "slug">): string => `${RANK_FAMILIES[rank.family].base}/${rank.slug}`;
export const ranksOf = (family: RankFamily): readonly RankNav[] => RANK_NAV.filter((rank) => rank.family === family);
export const findRank = (family: RankFamily, slug: string): RankNav | undefined => RANK_NAV.find((rank) => rank.family === family && rank.slug === slug);
