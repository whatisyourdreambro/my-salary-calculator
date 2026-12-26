// 숫자가 앞 값에서 새 값으로 구르는 엔진 (2026-12-26). 글자 하나(Text 노드)의 숫자만 바꾸고, 끝에는 받은 글을 그대로 남긴다.
//
//  - 자리 수와 쉼표·단위("7억 2,685만원"의 억·만원)는 언제나 새 글의 것이다 → 같은 폭 숫자(tabular)에서는 상자가 1px 도 바뀌지 않는다.
//  - 구르는 도중에 새 값이 오면 지금 보이는 값에서 이어 구른다.
//  - 리액트가 그 사이 글을 바꾸면 곧바로 손을 뗀다(리액트가 쓴 글이 이긴다).
//  - 여러 숫자가 함께 굴러도 rAF 는 하나다.
import { calm, MS } from "./core";

const digits = (text: string) => text.replace(/\D/g, "");
const shape = (text: string) => text.replace(/\d/g, "0");

/**
 * 구르기 시작할 숫자(새 글과 자리 수가 같다).
 * 앞 글과 모양이 같으면 앞 글의 숫자, 다르면(9,800만원 → 1억 200만원) 오르는 쪽·내리는 쪽의 끝에서 시작한다.
 */
export function startDigits(from: string | null, to: string, down = false): number {
  const goal = digits(to);
  const target = Number(goal);
  if (from !== null && shape(from) === shape(to)) return Number(digits(from));
  if (down) return Math.min(10 ** goal.length - 1, Math.round(target * 1.4));
  // 첫 자리 수를 지키는 가장 작은 수 — 앞이 0 으로 시작하는 글("0.35")은 0 부터
  const floor = goal.startsWith("0") ? 0 : 10 ** (goal.length - 1);
  return Math.max(floor, Math.round(target * 0.35));
}

/** p(0~1) 만큼 굴린 글. 숫자 자리만 바뀌고 나머지 글자는 to 그대로다. */
export function blend(start: number, to: string, p: number): string {
  if (p >= 1) return to;
  const goal = digits(to);
  const now = String(Math.round(start + (Number(goal) - start) * p)).padStart(goal.length, "0").slice(-goal.length);
  let i = 0;
  return to.replace(/\d/g, () => now[i++]);
}

/** 금액 하나 — "3,571,546원", "7억 2,685만원", "상위 33.5%", "25 개월" */
const ONE_AMOUNT = /^\D*\d[\d,]*(?:\.\d+)?(?:\s*[조억만]\s*\d[\d,]*(?:\.\d+)?)*\D*$/;
/** 굴릴 만한 글인가 — 수가 하나고 15자리(정확히 셀 수 있는 범위)를 넘지 않는다. "8/10", "3,200~4,200만원" 은 그대로 둔다 */
export const canRoll = (text: string) => digits(text).length <= 15 && ONE_AMOUNT.test(text);

type Roll = { start: number; to: string; from: number; ms: number; shown: string; done?: () => void };
const rolls = new Map<Text, Roll>();
let frame = 0;

function end(node: Text, roll: Roll) {
  rolls.delete(node);
  roll.done?.();
}

function step(now: number) {
  for (const [node, roll] of rolls) {
    // 우리가 마지막에 쓴 글이 아니면 다른 손(리액트)이 바꾼 것이다
    if (node.nodeValue !== roll.shown) { end(node, roll); continue; }
    const t = Math.min(1, Math.max(0, (now - roll.from) / roll.ms));
    const text = blend(roll.start, roll.to, 1 - (1 - t) ** 4);
    if (text !== roll.shown) node.nodeValue = roll.shown = text;
    if (t === 1) end(node, roll);
  }
  frame = rolls.size ? requestAnimationFrame(step) : 0;
}

/** 구르던 것을 모두 마지막 글로 끝낸다 — 결과를 이미지로 저장하기 직전 */
export function settleRolls() {
  for (const [node, roll] of rolls) {
    if (node.nodeValue === roll.shown) node.nodeValue = roll.to;
    end(node, roll);
  }
}

/** node 의 글을 to 까지 굴린다. from 은 앞 글(없으면 아래에서 올라온다). 구르는 중이면 보이는 값에서 잇는다. */
export function roll(node: Text, to: string, from: string | null = null, ms: number = MS.roll, down = false, done?: () => void) {
  if (calm() || !canRoll(to)) return done?.();
  const live = rolls.get(node);
  live?.done?.();
  const start = startDigits(live ? live.shown : from, to, down);
  if (start === Number(digits(to))) { node.nodeValue = to; rolls.delete(node); return done?.(); }
  const shown = blend(start, to, 0);
  node.nodeValue = shown;
  rolls.set(node, { start, to, from: performance.now(), ms, shown, done });
  frame ||= requestAnimationFrame(step);
}
