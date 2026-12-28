// 두 회사 고르기(/company/compare)의 찾기와 견주기 — 순수 함수 (2026-12-28).
// 종전에는 여섯 회사만 고를 수 있었다. 이제 회사 연봉 DB 430곳 가운데 아무 두 곳이나 골라 그 자리에서 견준다.
// 금액은 회사 쪽의 직급 계단(salary-db/[id]/companyBody.ts)이 셈한 값 그대로다 — 여기서는 견주기만 한다.
import { hasHangul, initials, keystrokes, typedInitials } from "@/lib/searchHangul";

/** 서버가 넘기는 한 회사. HTML 에 430줄이 실려 자리로 적는다: [주소, 이름, 업종, 신입~리드 연봉(만원), 신입~리드 세후 월급(만원), 다른 이름("|")] */
export type PickCompany = readonly [id: string, name: string, industry: string, pay: readonly number[], net: readonly number[], also?: string];

export const PICK_LEVELS = [
  { name: "신입", years: "1~2년차" },
  { name: "주니어", years: "3~5년차" },
  { name: "시니어", years: "6~10년차" },
  { name: "리드", years: "11~15년차" },
] as const;

const flat = (text: string) => text.toLowerCase().replace(/[\s·.&()-]+/g, "");

/** 가까운 차례 — 이름이나 다른 이름이 똑같은 곳, 그 말로 시작하는 곳(치는 도중의 한글도), 첫소리, 가운데에 있는 곳, 업종 */
function near([, name, industry, , , also = ""]: PickCompany, word: string): number {
  const names = [name, ...also.split("|").filter(Boolean)].map(flat);
  if (names.includes(word)) return 0;
  if (names[0].startsWith(word)) return 1;
  if (names.some((text) => text.startsWith(word))) return 2;
  const starts = typedInitials(word);
  if (starts) return names.some((text) => initials(text).startsWith(starts)) ? 3 : 9;
  const typed = hasHangul(word) ? keystrokes(word) : "";
  if (typed && names.some((text) => keystrokes(text).startsWith(typed))) return 3;
  if (names.some((text) => text.includes(word))) return 4;
  return flat(industry).includes(word) ? 5 : 9;
}

/** 친 말과 가까운 회사. 빈 말이면 목록의 앞(많이 찾는 곳)부터 */
export function findCompanies(list: readonly PickCompany[], query: string, limit = 30): PickCompany[] {
  const word = flat(query);
  if (!word) return list.slice(0, limit);
  return list
    .map((company) => ({ company, at: near(company, word) }))
    .filter(({ at }) => at < 9)
    .sort((a, b) => a.at - b.at)
    .slice(0, limit)
    .map(({ company }) => company);
}

/** 같은 업종에서 신입 연봉이 가장 가까운 회사들 */
export function rivalsOf(list: readonly PickCompany[], company: PickCompany, limit = 6): PickCompany[] {
  return list
    .filter((other) => other !== company && other[2] === company[2])
    .sort((a, b) => Math.abs(a[3][0] - company[3][0]) - Math.abs(b[3][0] - company[3][0]))
    .slice(0, limit);
}

/** 네 직급을 더해 앞선 쪽 — 0 은 왼쪽, 1 은 오른쪽, 3% 안쪽이면 null(비교 쪽의 왕관과 같은 잣대) */
export function leadingSide(a: PickCompany, b: PickCompany): 0 | 1 | null {
  const [x, y] = [a, b].map((company) => company[3].reduce((sum, pay) => sum + pay, 0));
  if (!x || !y || Math.abs(Math.round(((x - y) / y) * 100)) < 3) return null;
  return x > y ? 0 : 1;
}

/** 주소 뒤에 붙는 고른 회사 — "#hanwha-ocean" · "#hanwha-ocean-vs-samsung-heavy". 검색 주소가 늘지 않게 #(조각)만 쓴다 */
export const pickHash = (a?: PickCompany | null, b?: PickCompany | null) => (a || b ? `#${[a, b].flatMap((company) => (company ? [company[0]] : [])).join("-vs-")}` : "");

export function readPickHash(hash: string, list: readonly PickCompany[]): [PickCompany | null, PickCompany | null] {
  // 회사 주소는 영문 소문자·숫자·줄표뿐이다 — 풀어 읽을 것이 없고, 망가진 조각은 그냥 못 찾은 것이 된다
  const [a, b] = hash.replace(/^#/, "").split("-vs-").map((id) => list.find((company) => company[0] === id) ?? null);
  return [a ?? null, b && b !== a ? b : null];
}

/** 이 두 곳을 자세히 견준 쪽의 주소(있을 때만) — 순서는 주소마다 정해져 있다 */
export const pairSlug = (slugs: readonly string[], a: string, b: string) => slugs.find((slug) => slug === `${a}-vs-${b}` || slug === `${b}-vs-${a}`);
