"use client";

// 삼성전자 성과급 계산기의 투표 — "2027년 1월에 받을 OPI, 몇 %로 예상하세요?" (2027-01-01 운영자 결정)
//  - 사업부는 위 계산기에서 고른 부문을 따른다(opiGroup). 다시 온 사람에게는 앞서 표를 준 사업부가 먼저 보인다.
//  - 닫기는 상수 하나: src/data/opiVote.ts 의 OPI_VOTE_RESULT. 채우면 확정 지급률과 투표 결과가 나란히 선다.
// ★ 자리: CalcArticle 이 마지막 광고 아래, 긴 글 위에 둔다. 광고에서 128px 떨어진다(vote.css .ms-vote-first).
//   바로 위 광고 묶음(calc/layout.tsx)이 비어 있는 동안에만 다가선다 — 나중에라도 거기에 무엇이 보이면 다시 128px 물러난다.
import { useSyncExternalStore } from "react";
import Ballot, { type BallotRow } from "@/components/vote/Ballot";
import VoteCard, { VoteText } from "@/components/vote/VoteCard";
import { isOpiVoteOpen, OPI_ANSWERS, OPI_GROUPS, OPI_VOTE_RESULT, opiAnswerOf, type OpiGroupId } from "@/data/opiVote";
import { opiGroup } from "@/lib/opiGroup";
import { voteOf } from "@/lib/voteClient";
import { onVoteMemory, savedAnswer } from "@/lib/voteMemory";

/**
 * who 는 그 묶음에 드는 곳(보도 표기), last 는 2026년 1월 30일에 받은 2025년 실적분 지급률(연봉의 %).
 * opiData.ts OPI_ACTUAL_2025 와 같다 — 그 파일을 부르면 계산기와 두 번 실려 값만 옮겨 적었다(voteOpi.test.ts 가 맞춰 본다)
 */
const LAST: Record<OpiGroupId, { who: string; last: number }> = {
  ds: { who: "DS부문", last: 47 },
  mx: { who: "MX", last: 50 },
  "vd-da-nw-med": { who: "VD·생활가전·네트워크·의료기기", last: 12 },
  "biz-support": { who: "경영지원·하만·상생협력·글로벌CS", last: 39 },
};

/** 쌓인 동전 n 닢 — 0% 는 빈 자리. 몇 닢이든 네모의 한가운데에 선다 */
const Coins = ({ n }: { n: number }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" className="ms-ballot-coins">
    {Array.from({ length: n }, (_, i) => <path key={i} d={`M4.5 ${(8.6 + n * 1.7 - i * 3.4).toFixed(1)}v3.4c0 1.6 3.4 2.7 7.5 2.7s7.5-1.1 7.5-2.7v-3.4`} />)}
    <ellipse cx="12" cy={(12 - n * 1.7).toFixed(1)} rx="7.5" ry="2.7" strokeDasharray={n ? undefined : "2.6 2.4"} />
  </svg>
);
// 한마디는 320px 에서 수천 명이 적혀도 한 줄에 드는 길이여야 한다 — 넘치면 누른 줄이 높아져 아래 답이 밀린다(qa-votes.mjs 가 본다)
const ROWS: BallotRow[] = ["빗나가면 좋겠어요", "조금 아쉬운 예상이네요", "가운데를 고르셨네요", "거의 상한이네요", "상한을 꽉 채우셨네요!"]
  .map((react, n) => ({ label: OPI_ANSWERS[n].label, icon: <Coins n={n} />, react }));

const pollOf = (id: OpiGroupId) => `opi26.${id}`;
const othersOf = (id: OpiGroupId) => OPI_GROUPS.filter((group) => group.id !== id).map((group) => pollOf(group.id));
const voteFor = (id: OpiGroupId) => voteOf(pollOf(id), ROWS.length, othersOf(id));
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
  const { id, label } = OPI_GROUPS.find((group) => group.id === (picked ?? voted)) ?? OPI_GROUPS[0];
  const { who, last } = LAST[id];
  const mine = useSyncExternalStore(onVoteMemory, () => savedAnswer(pollOf(id)), () => 0);
  const rate = OPI_VOTE_RESULT?.rates[id];
  const hit = rate !== undefined && mine === opiAnswerOf(rate);

  /** 한 사업부의 결과를 이미 본 사람은 다른 사업부의 결과도 바로 본다 */
  function choose(next: OpiGroupId) {
    if (voteFor(id).get().counts) void voteFor(next).look();
    opiGroup.set(next);
  }

  return (
    <VoteCard
      ref={closeUp}
      id="opi-vote-title"
      className="ms-vote-first max-w-4xl"
      eyebrow={open ? undefined : "투표가 끝났습니다"}
      title={open ? "2027년 1월에 받을 OPI, 몇 %로 예상하세요?" : rate === undefined ? "2026년 실적분 OPI, 모두의 예상" : `${label} OPI는 연봉의 ${rate}%로 정해졌습니다`}
      lead={open && "내 사업부를 고르고, 연봉의 몇 %일지 하나만 눌러 주세요."}
      more={<>
        {/* 사업부마다 다른 말은 단추 아래에 둔다 — 위에 두면 줄 수가 바뀌며 누른 단추가 손가락 아래에서 움직인다 */}
        <div role="group" aria-label="내 사업부" className="mb-3 mt-3 flex flex-wrap gap-1.5">
          {OPI_GROUPS.map((item) => (
            <button key={item.id} type="button" aria-pressed={item.id === id} onClick={() => choose(item.id)}
              className={`min-h-11 rounded-full px-3 text-[13px] font-bold transition-colors sm:px-3.5 ${item.id === id ? "bg-electric text-white" : "bg-canvas-50 text-muted-blue hover:bg-accent hover:text-link dark:bg-canvas-800"}`}>
              {item.label}
            </button>
          ))}
        </div>
        <VoteText>
          {open
            ? <>{who}의 2025년 실적분은 <span className="whitespace-nowrap">{last}%였습니다.</span>{id === "ds" && " 따로 받는 특별경영성과급(OPI2)은 빼고 생각해 주세요."}</>
            : <>
                {rate !== undefined && <>2026년 실적분이며, 2027년 {day(OPI_VOTE_RESULT!.date)} <a href={OPI_VOTE_RESULT!.source} target="_blank" rel="nofollow noopener noreferrer" className="underline underline-offset-2">{OPI_VOTE_RESULT!.press} 보도</a>입니다.</>}
                {rate === undefined && (OPI_VOTE_RESULT ? `${label}의 확정 지급률은 보도에서 찾지 못했습니다.` : "예상 투표는 2027년 1월에 마쳤습니다.")}
                {mine > 0 && ` 내 예상은 ${OPI_ANSWERS[mine - 1].label}였습니다.${hit ? " 딱 맞히셨어요!" : ""}`}
              </>}
        </VoteText>
      </>}
    >
      <Ballot key={id} poll={pollOf(id)} siblings={othersOf(id)} rows={ROWS} note="방문자 투표이며 회사나 이 사이트의 전망이 아닙니다." labelledBy="opi-vote-title" closed={!open}
        decided={rate === undefined ? undefined : { answer: opiAnswerOf(rate), mark: `확정 ${rate}%` }} />
    </VoteCard>
  );
}
