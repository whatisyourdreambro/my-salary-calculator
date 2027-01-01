"use client";

// 삼성전자 성과급 계산기의 투표 — "2027년 1월에 받을 OPI, 몇 %로 예상하세요?" (2027-01-01 운영자 결정)
//  - 사업부는 위 계산기에서 고른 부문을 따른다(opiGroup). 다시 온 사람에게는 앞서 표를 준 사업부가 먼저 보인다.
//  - 닫기는 상수 하나: src/data/opiVote.ts 의 OPI_VOTE_RESULT. 채우면 확정 지급률과 투표 결과가 나란히 선다.
// ★ 자리: CalcArticle 이 마지막 광고 아래, 긴 글 위에 둔다. 광고에서 128px 떨어진다(vote.css .ms-vote-first).
//   바로 위 광고 묶음(calc/layout.tsx)이 비어 있는 동안에만 다가선다 — 나중에라도 거기에 무엇이 보이면 다시 128px 물러난다.
import { useSyncExternalStore } from "react";
import { OPI_LATEST } from "@/app/calc/samsung-bonus/opiData";
import Ballot from "@/components/vote/Ballot";
import VoteCard from "@/components/vote/VoteCard";
import { isOpiVoteOpen, OPI_ANSWERS, OPI_GROUPS, OPI_VOTE_RESULT, opiAnswerOf, type OpiGroupId } from "@/data/opiVote";
import { opiGroup } from "@/lib/opiGroup";
import { onVoteMemory, savedAnswer } from "@/lib/voteMemory";

const pollOf = (id: OpiGroupId) => `opi26.${id}`;
const nothing = () => () => {};
const votedGroup = () => OPI_GROUPS.find(({ id }) => savedAnswer(pollOf(id)))?.id ?? null;
/** 위 상자가 비어 있으면 data-snug. 같은 광고가 위에 이미 있어 묶음이 비면 화면 한 장의 삼분의 일이 빈자리로 남는다 */
const closeUp = (me: HTMLElement | null) => {
  const above = me?.previousElementSibling;
  if (!me || !above) return;
  const watch = new ResizeObserver(([{ contentRect }]) => { me.toggleAttribute("data-snug", contentRect.height === 0); });
  watch.observe(above);
  return () => watch.disconnect();
};
/** "2027-01-15" → "1월 15일" */
const day = (date: string) => date.replace(/^\d+-0?(\d+)-0?(\d+)$/, "$1월 $2일");

export default function OpiVote() {
  const picked = useSyncExternalStore(opiGroup.subscribe, opiGroup.get, () => null);
  const voted = useSyncExternalStore(onVoteMemory, votedGroup, () => null);
  // 마감일은 쪽을 연 날로 본다 — 서버가 미리 그린 화면은 닫히기 전 모습이다
  const open = useSyncExternalStore(nothing, () => isOpiVoteOpen(Date.now()), () => !OPI_VOTE_RESULT);
  const group = OPI_GROUPS.find(({ id }) => id === (picked ?? voted)) ?? OPI_GROUPS[0];
  const { id, label } = group;
  const mine = useSyncExternalStore(onVoteMemory, () => savedAnswer(pollOf(id)), () => 0);
  const rate = OPI_VOTE_RESULT?.rates[id];
  const last = OPI_LATEST.rates.find((row) => row.id === (id === "ds" ? "ds-common" : id))?.rate;
  const hit = rate !== undefined && mine === opiAnswerOf(rate);

  return (
    <VoteCard
      ref={closeUp}
      id="opi-vote-title"
      className="ms-vote-first max-w-4xl"
      eyebrow={open ? undefined : "투표를 마쳤습니다"}
      title={open ? "2027년 1월에 받을 OPI, 몇 %로 예상하세요?" : rate === undefined ? "2026년 실적분 OPI, 모두의 예상" : `${label} OPI는 연봉의 ${rate}%로 정해졌습니다`}
      lead={open
        ? <>
            내 사업부를 고르고, 연봉의 몇 %일지 하나만 눌러 주세요.
            {last !== undefined && <>{` ${label}의 ${OPI_LATEST.fiscalYear}년 실적분은 `}<span className="whitespace-nowrap">{last}%였습니다.</span></>}
            {id === "ds" && " 따로 받는 특별경영성과급(OPI2)은 빼고 생각해 주세요."}
          </>
        : <>
            {rate !== undefined && <>2026년 실적분이며, 2027년 {day(OPI_VOTE_RESULT!.date)} <a href={OPI_VOTE_RESULT!.source} target="_blank" rel="nofollow noopener noreferrer" className="underline underline-offset-2">{OPI_VOTE_RESULT!.press} 보도</a>입니다.</>}
            {rate === undefined && (OPI_VOTE_RESULT ? `${label}의 확정 지급률은 보도에서 찾지 못했습니다.` : "예상 투표는 2027년 1월에 마쳤습니다.")}
            {mine > 0 && ` 내 예상은 ${OPI_ANSWERS[mine - 1].label}였습니다.${hit ? " 딱 맞히셨어요!" : ""}`}
          </>}
      more={
        <div role="group" aria-label="내 사업부" className="mt-3 flex flex-wrap gap-1.5">
          {OPI_GROUPS.map((item) => (
            <button key={item.id} type="button" aria-pressed={item.id === id} onClick={() => opiGroup.set(item.id)}
              className={`min-h-11 rounded-full px-3 text-[13px] font-bold transition-colors sm:px-3.5 ${item.id === id ? "bg-electric text-white" : "bg-canvas-50 text-muted-blue hover:bg-accent hover:text-link dark:bg-canvas-800"}`}>
              {item.label}
            </button>
          ))}
        </div>
      }
    >
      <Ballot key={id} poll={pollOf(id)} kind="opi" labelledBy="opi-vote-title" closed={!open} decided={rate === undefined ? undefined : { answer: opiAnswerOf(rate), mark: `확정 ${rate}%` }} />
    </VoteCard>
  );
}
