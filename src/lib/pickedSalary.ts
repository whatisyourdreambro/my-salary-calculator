// 첫 화면 막대에서 고른 연봉을 아래 계산기로 넘긴다 (2026-12-27). 한 탭 안의 기억일 뿐이다 — 저장하지도, 주소에 넣지도 않는다.
// 계산기는 나중에 받는 묶음이라, 먼저 고른 값도 계산기가 도착하면 곧바로 전해진다.

type Listener = (manwon: number) => void;
const listeners = new Set<Listener>();
let picked: number | null = null;

export const pickedSalary = () => picked;

export function pickSalary(manwon: number) {
  picked = manwon;
  listeners.forEach((listener) => listener(manwon));
}

export function onPickSalary(listener: Listener) {
  listeners.add(listener);
  if (picked !== null) listener(picked);
  return () => { listeners.delete(listener); };
}
