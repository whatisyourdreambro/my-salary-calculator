// 계산기에서 고른 사업부를 마지막 광고 아래의 투표에 알린다 (2027-01-01). 둘은 다른 layout 층에 있어 props 로 이을 수 없다.
// 방문자가 직접 눌렀을 때만 알린다 — 계산기의 처음 값(DS부문)은 방문자가 고른 것이 아니다.
import type { OpiGroupId } from "@/data/opiVote";

let listener: ((group: OpiGroupId) => void) | null = null;
let last: OpiGroupId | null = null;

export function tellOpiGroup(group: OpiGroupId) {
  last = group;
  listener?.(group);
}

/** 투표 하나만 듣는다. 듣기 전에 고른 것도 바로 알려 준다 */
export function hearOpiGroup(next: (group: OpiGroupId) => void): () => void {
  listener = next;
  if (last) next(last);
  return () => { if (listener === next) listener = null; };
}
