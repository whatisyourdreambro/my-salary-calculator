// 계급별 월급 쪽의 그림에 넣는 값 — 첫 화면의 큰 금액, 계급들 가운데의 자리, 호봉마다의 기둥 (2027-01-01). 서버에서만 쓴다.
// 금액은 모두 rankPay.ts 의 세후다. 여기서는 어느 호봉을 보일지만 고른다.
import { rankEntry } from "@/data/rankPay";
import { ranksOf } from "@/data/rankPay/nav";
import type { RankContent } from "@/data/rankPay/kit";
import type { PayColumn } from "@/components/stats/PayColumns";
import { ENLISTED_PAY } from "./militaryNetPay";
import { draftRaise, lastStep, rankYear, stepPay, type RankFamily, type SteppedRank } from "./rankPay";

const manwon = (won: number) => won / 10_000;

/** 기둥으로 보일 호봉 — 처음·마지막과 그 사이의 떨어지는 수, 이 계급이 시작하는 호봉. 일곱 개까지 */
export function milestones(last: number, start: number): number[] {
  const near = last <= 15 ? 1 : 2;
  const round = last <= 4 ? [1, 2, 3, 4] : last <= 15 ? [1, 3, 5, 8, 10, 12, 15] : [1, 5, 10, 15, 20, 25, 30];
  const picks = new Set([1, start, last]);
  for (const step of round) if (step < last && [...picks].every((pick) => Math.abs(pick - step) > near || last <= 4)) picks.add(step);
  return [...picks].sort((a, b) => a - b);
}

export interface RankPicture {
  /** 첫 화면의 칸 — 쪽의 글(cards)에서 고른 하나 */
  lead: RankContent["cards"][number];
  rest: RankContent["cards"];
  /** 2027년의 같은 호봉 세후(만원)와 예상에 넣은 인상률. 호봉이 없는 칸은 null */
  next: { net: number; gap: number; raise: string } | null;
  columns: { name: string; rows: PayColumn[]; at: number } | null;
  /** 같은 묶음 계급들의 1호봉 세후(만원) — 셋이 안 되면 null */
  ladder: { name: string; value: number; others: (readonly [string, number])[] } | null;
}

/** 줄 위에 적는 짧은 이름 — '8급 공무원' → '8급' */
function ladderOf(family: RankFamily, name: SteppedRank): RankPicture["ladder"] {
  const names = new Set<SteppedRank>(family === "general" ? ["9급", "8급", "7급", "6급", "5급", "4급"] : ranksOf(family).flatMap((nav) => [...rankEntry(family, nav.slug)!.ranks]));
  if (names.size < 3) return null;
  const others = [...names].map((rank) => [rank, Math.round(manwon(stepPay(rank, 1).net))] as const);
  return { name, value: others.find(([rank]) => rank === name)![1], others };
}

const stepOf = (text: string) => Number(/(\d+)호봉/.exec(text)?.[1] ?? 0);

export function rankPicture(family: RankFamily, slug: string, { title, cards }: Pick<RankContent, "title" | "cards">): RankPicture {
  const { ranks } = rankEntry(family, slug)!;
  // 제목에 적은 호봉의 칸을 크게 보인다(경감·소방경은 20호봉). 교장·교감 쪽의 첫 칸은 교감이라 이름이 먼저인 교장을 고른다
  const titled = cards.findIndex(([label]) => stepOf(label) > 0 && stepOf(label) === stepOf(title));
  const at = family === "teacher" ? 1 : Math.max(0, titled);
  const lead = cards[at];
  const rest = cards.filter((_, i) => i !== at);
  if (!ranks.length) {
    const rows = (["이병", "일병", "상병", "병장"] as const).map((label) => ({ label, value: manwon(ENLISTED_PAY[label]) }));
    return { lead, rest, next: null, columns: { name: "병", rows, at: 3 }, ladder: null };
  }
  const name = family === "teacher" ? "교장" : ranks[0];
  const step = stepOf(lead[0]);
  const [before, after] = [2026, 2027].map((year) => stepPay(name, step || 1, { year: year as 2026 | 2027 }));
  // 연봉이 2026년 하한액으로 정해지는 호봉(총경 1호봉)은 2027년 하한액이 나오기 전이라 견주지 않는다
  const same = before.salary !== undefined && before.salary === after.salary;
  const both = step && !same ? [before.net, after.net] : null;
  const last = lastStep(name);
  // 교장·교감의 기산호봉은 9호봉이고 실제로는 경력이 긴 자리라 20호봉부터 보인다
  const steps = family === "teacher" ? [20, 25, 30, 35, 40] : milestones(last, step || 1);
  const rows = steps.map((value) => ({ label: `${value}호봉`, value: manwon(stepPay(name, value).net) }));
  return {
    lead,
    rest,
    next: both && { net: manwon(both[1]), gap: manwon(both[1] - both[0]), raise: draftRaise(name, step) },
    columns: { name, rows, at: Math.max(0, steps.indexOf(step || 1)) },
    ladder: ladderOf(family, name),
  };
}
/** 그 묶음의 봉급표가 2027년 것인지 */
export const tableConfirmed = (family: RankFamily) => rankYear(family) === 2027;
