// 직업 461개의 연봉 순위 — /job 의 상위 10개·분야별 전체 표·짧은 순위 셋, 직업 쪽의 '몇 위'·'비슷한 직업' (2026-12-26).
// 순서: 중위 연봉 → 상위 25% → 하위 25% 가 높은 순. 셋이 모두 같으면 같은 순위다. ★ 서버 전용 — 직업 자료를 읽는다.
import { OCCUPATION_PAGES_LIVE } from "@/config/newPages";
import { occupations, OCCUPATION_FIELDS, occupationPages, type Occupation, type OccupationPage } from "@/data/occupations";
import { ANSWERED_ELSEWHERE, EXISTING_JOB_CODES, EXISTING_JOB_NEAR, EXISTING_JOB_ROW_LINKS } from "@/data/occupations/existingJobs";
import { getJobById } from "@/data/jobsData";

export interface RankedOccupation {
  occupation: Occupation;
  rank: number;
  /** 이 직업의 쪽 — 새 쪽이 먼저, 없으면 같은 일을 다루는 종전 쪽 */
  href: string | null;
  /** 표에 크게 쓰는 이름 — 쪽이 있으면 사람들이 찾는 이름 */
  label: string;
}

const existingByCode = new Map(Object.entries(EXISTING_JOB_CODES).flatMap(([id, codes]) => codes.map((code) => [code, id] as const)));

const order = (a: Occupation, b: Occupation): number =>
  b.pay[1] - a.pay[1] || (b.pay[2] ?? 0) - (a.pay[2] ?? 0) || (b.pay[0] ?? 0) - (a.pay[0] ?? 0);

function hrefOf(o: Occupation): string | null {
  if (ANSWERED_ELSEWHERE[o.code]) return ANSWERED_ELSEWHERE[o.code];
  if (o.slug && OCCUPATION_PAGES_LIVE) return `/job/${o.slug}`;
  const existing = existingByCode.get(o.code) ?? EXISTING_JOB_ROW_LINKS[o.code];
  return existing ? `/job/${existing}` : null;
}

export const occupationRanking: readonly RankedOccupation[] = [...occupations]
  .sort((a, b) => order(a, b) || a.name.localeCompare(b.name, "ko"))
  .map((occupation, index, sorted) => ({
    occupation,
    rank: 1 + sorted.findIndex((other) => order(other, occupation) === 0),
    href: hrefOf(occupation),
    label: occupation.searchName ?? occupation.name,
  }));

const byCode = new Map(occupationRanking.map((row) => [row.occupation.code, row]));
export const rankedOccupation = (code: string): RankedOccupation | null => byCode.get(code) ?? null;

/** 분야(대분류)마다 순위가 높은 순. 직업이 있는 분야만 */
export const rankingByField: readonly { field: number; name: string; rows: readonly RankedOccupation[] }[] = OCCUPATION_FIELDS.map((name, field) => ({
  field,
  name,
  rows: occupationRanking.filter((row) => row.occupation.field === field),
})).filter((group) => group.rows.length > 0);

// ── 짧은 순위 셋 ───────────────────────────────────────────────────────
/** 인문·사회계열을 전공한 사람이 이만큼(%) 이상이면 문과 직업으로 센다 */
export const HUMANITIES_SHARE = 60;
/** 고등학교까지 마친 사람(중졸 이하 포함)이 이만큼(%) 이상이면 학력을 덜 보는 직업으로 센다 */
export const NO_COLLEGE_SHARE = 50;

const squash = (text: string) => text.replace(/\([^)]*\)/g, "").replace(/\s/g, "");
/** 직업 이름과 같은 국가전문자격이 있는지 — '감정평가사(국가전문)' ↔ 감정평가사, '공인노무사(국가전문)' ↔ 노무사 */
export function hasNamesakeLicence(o: Occupation): boolean {
  const name = squash(o.name);
  return o.licences.some((licence) => {
    if (!licence.endsWith("(국가전문)")) return false;
    const base = squash(licence).replace(/\d(?:[·,]?\d)*급/g, "").replace(/^공인/, "");
    return base.length > 1 && (name.includes(base) || base.endsWith(name));
  });
}

export interface ShortRanking {
  id: string;
  title: string;
  /** 어떤 직업을 셌는지 한 문장 */
  rule: string;
  rows: readonly RankedOccupation[];
}

function shortRanking(id: string, title: string, rule: (count: number) => string, test: (o: Occupation) => boolean): ShortRanking {
  const rows = occupationRanking.filter((row) => test(row.occupation));
  return { id, title, rule: rule(rows.length), rows: rows.slice(0, 10) };
}

export const shortRankings: readonly ShortRanking[] = [
  shortRanking(
    "humanities",
    "문과 직업 연봉 순위",
    (n) => `일하는 사람의 ${HUMANITIES_SHARE}% 이상이 인문·사회계열(경영·경제·법·행정 포함)을 전공한 ${n}개 직업에서 뽑았습니다.`,
    (o) => o.majors !== null && o.majors[0] + o.majors[1] >= HUMANITIES_SHARE,
  ),
  shortRanking(
    "licensed",
    "자격증이 있는 전문직 연봉 순위",
    (n) => `변호사·간호사처럼 직업 이름과 같은 국가전문자격이 있는 ${n}개 직업에서 뽑았습니다.`,
    hasNamesakeLicence,
  ),
  shortRanking(
    "no-college",
    "학력을 덜 보는 직업 연봉 순위",
    (n) => `일하는 사람의 절반 이상이 고등학교까지 마친 ${n}개 직업에서 뽑았습니다.`,
    (o) => o.education !== null && o.education[0] + o.education[1] >= NO_COLLEGE_SHARE,
  ),
];

// ── 직업 쪽끼리의 링크 ─────────────────────────────────────────────────
export interface OccupationLink {
  href: string;
  name: string;
  /** 재직자 조사 중위 연봉(만원) */
  median: number;
}

interface LinkCandidate extends OccupationLink {
  occupation: Occupation;
}

const newPages: readonly LinkCandidate[] = occupationPages.map((o) => ({ href: `/job/${o.slug}`, name: o.searchName, median: o.pay[1], occupation: o }));
const oldPages: readonly LinkCandidate[] = Object.entries(EXISTING_JOB_CODES).flatMap(([id, [code]]) => {
  const job = getJobById(id);
  const row = byCode.get(code);
  return job && row ? [{ href: `/job/${id}`, name: job.name, median: row.occupation.pay[1], occupation: row.occupation }] : [];
});

/** 분류가 얼마나 가까운지 — 같은 소분류 3, 중분류 2, 대분류 1 */
function closeness(a: Occupation, b: Occupation): number {
  const [x, y] = [a.payGroup ?? "", b.payGroup ?? ""];
  if (!x || !y) return 0;
  return x === y ? 3 : x.slice(0, 2) === y.slice(0, 2) ? 2 : a.field === b.field ? 1 : 0;
}

const nearestFirst = (to: Occupation) => (a: LinkCandidate, b: LinkCandidate) =>
  closeness(b.occupation, to) - closeness(a.occupation, to) || Math.abs(a.median - to.pay[1]) - Math.abs(b.median - to.pay[1]) || a.name.localeCompare(b.name, "ko");

const strip = ({ href, name, median }: LinkCandidate): OccupationLink => ({ href, name, median });

/** 새 직업 쪽의 링크 열 개 — 같은 분야에서 여섯까지, 나머지는 분야와 상관없이 중위가 비슷한 직업(건설·농림어업처럼 쪽이 적은 분야는 이쪽이 는다) */
export function occupationNeighbors(page: OccupationPage): { sameField: OccupationLink[]; similarPay: OccupationLink[] } {
  const others = [...newPages, ...oldPages].filter((link) => link.occupation.code !== page.code);
  const sameField = others.filter((link) => link.occupation.field === page.field).sort(nearestFirst(page)).slice(0, 6);
  const used = new Set(sameField.map((link) => link.href));
  const similarPay = others
    .filter((link) => !used.has(link.href))
    .sort((a, b) => Math.abs(a.median - page.pay[1]) - Math.abs(b.median - page.pay[1]) || closeness(b.occupation, page) - closeness(a.occupation, page) || a.name.localeCompare(b.name, "ko"))
    .slice(0, 10 - sameField.length);
  return { sameField: sameField.map(strip), similarPay: similarPay.map(strip) };
}

/** 종전 직업 쪽(jobsData)의 마지막 광고 아래에서 이어 줄 새 쪽 여섯 — 분류가 가까운 순, 같으면 중위가 비슷한 순 */
export function newPagesNearJob(jobId: string): OccupationLink[] {
  const code = EXISTING_JOB_CODES[jobId]?.[0] ?? EXISTING_JOB_NEAR[jobId];
  const self = code ? byCode.get(code)?.occupation : undefined;
  if (!self) return [];
  return newPages.filter((link) => closeness(link.occupation, self) > 0).sort(nearestFirst(self)).slice(0, 6).map(strip);
}
