// 직업 자료(워크피디아 461개)를 읽는 곳. ★ 서버에서만 쓴다 — "use client" 파일에서 가져오면 약 200KB 가 브라우저로 간다
// (src/lib/__tests__/y27Occupations.test.ts 가 막는다).
import { OCCUPATION_PAGES_LIVE } from "@/config/newPages";
import { ANSWERED_ELSEWHERE } from "./existingJobs";
import { occupationFacts } from "./facts";
import { occupations } from "./occupations.generated";
import type { Occupation, OccupationFacts, OccupationPage } from "./types";

export { OCCUPATION_FIELDS, OCCUPATION_PAY_GROUPS, OCCUPATIONS_CHECKED_ON, occupations } from "./occupations.generated";
export type * from "./types";

/** 이름·주소·분류·사분위가 모두 있어야 쪽을 만든다. 같은 물음에 답하는 쪽이 따로 있으면 만들지 않는다 */
const hasPage = (o: Occupation): o is OccupationPage =>
  Boolean(o.slug && o.searchName) && !(o.code in ANSWERED_ELSEWHERE) && o.field !== null && o.payGroup !== null && o.surveyYear !== null && o.pay[0] !== null && o.pay[2] !== null;

/** 쪽을 만들 자료가 다 있는 직업 */
export const allOccupationPages: readonly OccupationPage[] = occupations.filter(hasPage);
/** /job/[slug] 쪽이 열려 있는 직업 — 문(src/config/newPages.ts)이 닫혀 있으면 빈 목록이라 주소·사이트맵·링크가 생기지 않는다 */
export const occupationPages: readonly OccupationPage[] = OCCUPATION_PAGES_LIVE ? allOccupationPages : [];

const bySlug = new Map(occupationPages.map((o) => [o.slug, o]));
const byCode = new Map(occupations.map((o) => [o.code, o]));

export const getOccupationPage = (slug: string): OccupationPage | null => bySlug.get(slug) ?? null;
export const getOccupation = (code: string): Occupation | null => byCode.get(code) ?? null;
export const getOccupationFacts = (slug: string): OccupationFacts | null => occupationFacts[slug] ?? null;
