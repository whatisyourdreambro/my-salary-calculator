"use client";

// 투표의 답과 결과 (2027-01-01). 누르면 그 자리에서 답마다 막대가 자라고 사람 수가 선다. 답과 그림은 쓰는 쪽(OpiVote·PayBallot)이 정한다.
//  - 언제 무엇을 묻는지는 src/lib/voteClient.ts, 결과를 옮긴 말은 src/lib/voteWords.ts(열 명이 모이기 전에는 몇 %가 아니라 몇 명).
//  - 줄과 상자의 높이는 누르기 전과 뒤가 같다 — 누른 손가락 아래에서 답이 움직이지 않는다.
//  - 낭독: 움직이는 것은 낭독 구역 밖에 두고, 마지막 결과를 sr-only 구역에 한 번만 적는다.
import { useEffect, useRef, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import AnimatedNumber from "@/components/AnimatedNumber";
import { VOTE_START, voteOf } from "@/lib/voteClient";
import { onVoteMemory, savedAnswer } from "@/lib/voteMemory";
import { people, percentOf, topOf, votesAloud, voteSentence } from "@/lib/voteWords";
import "./vote.css";

/** 선 하나로 그린 그림 — 그림 다섯에 아이콘 묶음을 부르지 않는다 */
export const Line = ({ d, size = 18, ...rest }: { d: string; size?: number } & { className?: string; style?: CSSProperties; "data-ms-enter"?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...rest}><path d={d} /></svg>
);
/** 쪽을 열어 둔 사이에 투표가 끝났다 */
const OVER = "투표가 끝나 새 표는 받지 않습니다.";
const CHECK = "M20 6 9 17l-5-5";
const CROWN = "M11.6 3.3a.5.5 0 0 1 .8 0l3 5.6a1 1 0 0 0 1.5.3l4.3-3.7a.5.5 0 0 1 .8.5l-2.8 10.3a1 1 0 0 1-1 .7H5.8a1 1 0 0 1-1-.7L2 6a.5.5 0 0 1 .8-.5l4.3 3.7a1 1 0 0 0 1.5-.3zM5 21h14";

export interface BallotRow {
  label: string;
  icon: ReactNode;
  /** 고른 줄에 작게 뜨는 한마디 — 줄 높이 안에 든다 */
  react: string;
}

export interface BallotProps {
  /** voteContract.ts 의 투표 이름 */
  poll: string;
  /** 한 사람이 하나만 고르는 같은 물음의 다른 투표들 */
  siblings?: readonly string[];
  rows: readonly BallotRow[];
  /** 이 결과가 무엇이 아닌지 한 문장 */
  note: string;
  labelledBy: string;
  /** 표를 더 받지 않는다 */
  closed?: boolean;
  /** 확정된 값이 드는 답의 번호와 그 말("확정 47%") */
  decided?: { answer: number; mark: string };
}

export default function Ballot({ poll, siblings, rows, note, labelledBy, closed, decided }: BallotProps) {
  const vote = voteOf(poll, rows.length, siblings);
  const { counts, going, closed: ended, peeked, trouble } = useSyncExternalStore(vote.subscribe, vote.get, () => VOTE_START);
  const mine = useSyncExternalStore(onVoteMemory, () => savedAnswer(poll), () => 0);
  const summary = useRef<HTMLParagraphElement>(null);
  const pressed = useRef(false);

  // 누른 단추가 사라졌으면("결과만 보기", 그사이 끝난 투표의 답) 키보드의 자리를 결과 문장으로 옮긴다
  useEffect(() => {
    if (!counts) return;
    if (peeked && pressed.current) summary.current?.focus({ preventScroll: true });
    pressed.current = false;
  }, [counts, peeked]);

  function cast(answer: number, tile: Element | null) {
    pressed.current = true;
    // 불꽃 넷 + 막대 다섯 + 고른 표시 + 왕관 + 눌린 줄 = 12. 한꺼번에 움직이는 것은 여기까지다(qa-votes.mjs 가 센다)
    if (answer !== mine) void import("@/lib/motion/burst").then(({ burst }) => burst(tile, 40, 4), () => { /* 불꽃이 없어도 표는 간다 */ });
    void vote.cast(answer);
  }

  const labels = rows.map(({ label }) => label), over = closed || ended;
  const total = counts?.reduce((sum, n) => sum + n, 0) ?? 0;
  const pick = going || mine, top = counts && !decided ? topOf(counts) : -1;
  const [before, crowd, after, more] = counts ? voteSentence(counts, { labels, mine, over, decided: decided?.answer }) : ["", 0, "", ""];

  return (
    <div className="ms-ballot">
      <div role="group" aria-labelledby={labelledBy} className="grid gap-2" data-fresh={counts && !peeked ? "" : undefined}>
        {rows.map(({ label, icon, react }, i) => {
          const on = pick === i + 1, share = counts && percentOf(counts, i);
          const row = (
            <>
              <i style={{ "--v": total ? (counts![i] / total).toFixed(4) : 0, "--i": i } as CSSProperties} />
              <span className="ms-ballot-tile">{on ? <Line d={CHECK} data-ms-enter="pop" /> : icon}</span>
              <span>
                <span className="flex flex-wrap items-center gap-x-1.5 font-bold">
                  {label}
                  {on && <span className="sr-only">내가 고른 답</span>}
                  {i === top && <Line d={CROWN} size={16} className="ms-ballot-crown" data-ms-enter="pop" style={{ "--ms-i": 11 } as CSSProperties} />}
                  {decided?.answer === i + 1 && <b className="ms-ballot-mark">{decided.mark}</b>}
                </span>
                {on && !over && <small className="block text-xs leading-4">{react}</small>}
              </span>
              <span className="ms-ballot-count">
                {going === i + 1 && !counts && <span className="ms-ballot-wait" aria-hidden="true"><i /><i /><i /></span>}
                {counts && <b>{people(counts[i])}</b>}
                {share && <small>{share}</small>}
              </span>
            </>
          );
          return over
            ? <div key={label} className="ms-ballot-row" data-on={on || undefined}>{row}</div>
            : <button key={label} type="button" className="ms-ballot-row" data-on={on || undefined} aria-pressed={on}
                onClick={({ currentTarget }) => cast(i + 1, currentTarget.querySelector(".ms-ballot-tile"))}>{row}</button>;
        })}
      </div>
      <div className="ms-ballot-foot">
        {counts
          ? <p ref={summary} tabIndex={-1} className="ms-ballot-sum"><span>{before}{crowd > 0 && <AnimatedNumber value={crowd} suffix="명" />}{after}{more && <>{" "}<span className="inline-block">{more}</span></>}</span></p>
          : <button type="button" onClick={() => { pressed.current = true; void vote.look(); }} className="ms-ballot-peek">{mine || over ? "투표 결과 보기" : "결과만 보기"}</button>}
        {trouble && <p role="alert" data-ms-enter="shake" className="text-sm font-bold text-destructive">{trouble}</p>}
        <p className="break-keep text-pretty text-xs leading-5 text-faint-blue">
          {!closed && <span className="block">{ended ? OVER : !counts ? "이름도 연봉도 묻지 않습니다." : mine ? "다른 답을 누르면 내 표가 바뀝니다." : "답을 누르면 투표에 들어갑니다."}</span>}
          {note}
        </p>
      </div>
      {/* "결과만 보기"를 누른 사람은 자리가 결과 문장으로 옮겨 가며 그 문장을 듣는다 — 여기서는 답마다의 수만 잇는다 */}
      <p role="status" className="sr-only">{counts && [ended && !closed && OVER, ...(peeked ? [] : [`${before}${crowd ? people(crowd) : ""}${after}`, more]), votesAloud(counts, labels)].filter(Boolean).join(" ")}</p>
    </div>
  );
}
