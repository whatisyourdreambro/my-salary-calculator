"use client";

// 한 번 누르는 투표 (2027-01-01 운영자 결정: 글은 받지 않는다). 묻는 말과 답은 쓰는 쪽(OpiVote·CompanyVote)이 정한다.
// 답 단추가 그대로 결과 막대가 된다 — 누르면 다른 사람의 답이 그 자리에서 자라고, 줄의 높이는 바뀌지 않는다.
// ★ 마지막 광고 아래에만 둔다. 바깥 태그가 aside 인 이유는 CompanyNextSteps 와 같다 — 뒤에 오는 형제 section·div 의 순번을 밀지 않는다.
// 쪽을 열기만 하면 아무 요청도 가지 않는다(src/lib/voteClient.ts).
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { createVote, people, SHARE_FROM, sum, VOTE_START, voteProblem, voteSummary } from "@/lib/voteClient";
import "./vote.css";

export interface VoteBoxProps {
  /** voteContract.ts 의 투표 이름. 바뀌면 key 도 바꿔 새로 시작한다 */
  poll: string;
  /** 한 사람이 하나만 고르는 같은 물음의 다른 투표들 */
  siblings?: readonly string[];
  heading: string;
  headingId: string;
  /** 질문 아래의 설명 */
  children: ReactNode;
  labels: readonly string[];
  /** 답 앞의 작은 그림 */
  marks: readonly ReactNode[];
  /** 그 답을 고른 사람에게 건네는 한마디 */
  replies: readonly string[];
  note: string;
  /** 더는 받지 않는 투표 — 결과만 볼 수 있다 */
  closed?: boolean;
  /** 나중에 확정된 답의 번호(1부터) */
  confirmed?: number;
  /** 이 쪽에서 이미 결과를 본 사람이 다른 대상으로 옮겼다 — 누르지 않아도 그 결과를 보인다 */
  lookNow?: boolean;
  onResult?: () => void;
  className?: string;
}

/** 동그라미 안의 선 그림 — 선의 굵기와 색은 vote.css 가 정한다(그림 넷에 아이콘 묶음을 부르지 않는다) */
export const Line = ({ d }: { d: string }) => <svg viewBox="0 0 24 24"><path d={d} /></svg>;

const HINT = "한 번 누르면 다른 사람들의 답이 바로 보입니다.";

export default function VoteBox({ poll, siblings, heading, headingId, children, labels, marks, replies, note, closed = false, confirmed, lookNow, onResult, className = "" }: VoteBoxProps) {
  const [vote] = useState(() => createVote(poll, labels.length, siblings));
  const state = useSyncExternalStore(vote.subscribe, vote.get, () => VOTE_START);
  const rows = useRef<HTMLDivElement>(null);
  const asked = useRef(false);
  const { counts, mine, waiting, fresh, problem } = state;
  const over = closed || state.closed;

  useEffect(() => {
    vote.recall();
    if (lookNow) void vote.look();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 뜬 뒤 한 번만
  }, [vote]);
  useEffect(() => {
    if (!counts) return;
    onResult?.();
    // '결과만 보기'는 결과가 오면 사라진다 — 자판으로 누른 사람의 초점을 답이 있는 자리로 옮긴다
    if (asked.current) rows.current?.focus({ preventScroll: true });
    asked.current = false;
  }, [counts, onResult]);
  // 고른 답에서 작은 불꽃 — 결과가 온 그때 한 번
  useEffect(() => {
    if (fresh && typeof window !== "undefined") void import("@/lib/motion/burst").then(({ burst }) => burst(rows.current?.querySelector("[data-mine] .ms-vote-mark") ?? null, 30), () => {});
  }, [fresh, mine]);

  const total = counts ? sum(counts) : 0;
  const words = problem
    ? voteProblem(state)
    : counts
      ? `${fresh ? `${replies[mine - 1]} ` : ""}${over ? "투표가 끝났습니다. " : ""}${voteSummary(counts, labels, mine, over)}`
      : over ? "투표가 끝났습니다. 결과는 볼 수 있습니다." : HINT;

  return (
    <aside data-vote={poll} aria-labelledby={headingId} className={`ms-vote ${className}`}>
      <div className="ms-vote-card">
        <div className="ms-vote-ask">
          <h2 id={headingId}>{heading}</h2>
          {children}
        </div>
        <div className="ms-vote-answers">
          <div ref={rows} role="group" aria-labelledby={headingId} tabIndex={-1} className="ms-vote-rows">
            {labels.map((label, i) => {
              const answer = i + 1, count = counts?.[i], chosen = mine === answer;
              const body = (
                <>
                  <i className="ms-vote-bar" style={{ "--v": count && total ? (count / total).toFixed(4) : 0 } as CSSProperties} />
                  <span aria-hidden="true" className="ms-vote-mark">{chosen ? <Line key="mine" d="M20 6 9 17l-5-5" /> : marks[i]}</span>
                  <span className="ms-vote-label">{label}{confirmed === answer && <b> 확정</b>}</span>
                  {count !== undefined && <span className="ms-vote-count">{" "}<b>{people(count)}</b>{total >= SHARE_FROM && <span>{" "}{Math.round((count / total) * 100)}%</span>}</span>}
                </>
              );
              const shared = { className: "ms-vote-row", "data-mine": chosen ? "" : undefined, "data-waiting": waiting === answer ? (counts ? "" : "first") : undefined };
              return over
                ? <div {...shared} key={label}>{body}{chosen && <span className="sr-only"> 내가 고른 답</span>}</div>
                : <button {...shared} key={label} type="button" aria-pressed={chosen} aria-busy={waiting === answer || undefined} onClick={() => void vote.cast(answer)}>{body}</button>;
            })}
          </div>
          <div className="ms-vote-foot">
            <p role="status" data-problem={problem ? "" : undefined}>{words}</p>
            {!counts && <button type="button" aria-busy={waiting === -1 || undefined} onClick={() => { asked.current = true; void vote.look(); }}>{mine || over ? "지금 결과 보기" : "결과만 보기"}</button>}
          </div>
        </div>
        <p className="ms-vote-note">{note}</p>
      </div>
    </aside>
  );
}
