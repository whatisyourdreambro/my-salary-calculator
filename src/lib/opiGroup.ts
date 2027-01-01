// 삼성 성과급 계산기에서 고른 부문을 쪽 아래의 투표가 알게 한다 (2027-01-01).
// 둘은 리액트로 이어지지 않는 다른 조각이다: 계산기는 쪽(page) 안에, 투표는 layout 의 마지막 광고 아래(CalcArticle)에 있다.
// 한쪽으로만 흐른다 — 투표에서 사업부를 바꿔도 계산기(광고 위)의 화면은 움직이지 않는다.
import type { OpiGroupId } from "@/data/opiVote";

let picked: OpiGroupId | null = null;
const listeners = new Set<() => void>();

export const opiGroup = {
  /** 이번 방문에서 마지막으로 고른 사업부 묶음. 아직 고르지 않았으면 null */
  get: () => picked,
  set(next: OpiGroupId) {
    picked = next;
    listeners.forEach((run) => run());
  },
  subscribe(run: () => void) {
    listeners.add(run);
    return () => { listeners.delete(run); };
  },
};
