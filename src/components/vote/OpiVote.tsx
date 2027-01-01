"use client";

// 삼성전자 성과급 계산기의 투표 — 2026년 실적분 OPI 를 연봉의 몇 %로 예상하는지 사업부마다 묻는다.
// CalcArticle 이 마지막 광고 아래·긴 글 앞에 그린다. 닫는 법과 답은 src/data/opiVote.ts 한 곳에 있다.
import { useCallback, useEffect, useState, type CSSProperties } from "react";
import { isOpiVoteOpen, OPI_ANSWERS, OPI_GROUP_IDS, OPI_VOTE_RESULT, opiAnswerOf, type OpiGroupId, type OpiVoteResult } from "@/data/opiVote";
import { hearOpiGroup } from "@/lib/opiGroupSignal";
import { myVote } from "@/lib/voteClient";
import VoteBox from "./VoteBox";

/** short 는 단추, before 는 2026년 1월 30일에 받은 2025년 실적분 지급률 — opiData.ts OPI_ACTUAL_2025 와 같다(그 파일을 부르면 계산기와 두 번 실린다. voteBox.test.ts 가 맞춰 본다) */
const GROUPS: Record<OpiGroupId, { short: string; who: string; before: number }> = {
  ds: { short: "DS부문", who: "DS부문(메모리·공통·파운드리·시스템LSI)", before: 47 },
  mx: { short: "MX", who: "MX사업부", before: 50 },
  "vd-da-nw-med": { short: "VD·생활가전 등", who: "VD·생활가전·네트워크·의료기기", before: 12 },
  "biz-support": { short: "경영지원 등", who: "경영지원·하만·상생협력·글로벌CS", before: 39 },
};
const pollOf = (group: OpiGroupId) => `opi26.${group}`;
const LABELS = OPI_ANSWERS.map(({ label }) => label);
const REPLIES = ["마음을 비우셨네요.", "조심스럽게 보셨네요.", "중간쯤으로 보셨네요.", "상한 바로 아래로 보셨네요.", "상한을 꽉 채우셨네요."];
/** 답이 클수록 차오르는 동그라미 */
const MARKS = [0, 0.25, 0.5, 0.78, 1].map((full) => <i key={full} className="ms-vote-moon" style={{ "--f": full } as CSSProperties} />);

const dayOf = (date: string) => { const [year, month, day] = date.split("-").map(Number); return `${year}년 ${month}월 ${day}일`; };

/** result 는 시험에서만 넘긴다 */
export default function OpiVote({ result = OPI_VOTE_RESULT }: { result?: OpiVoteResult | null }) {
  const [group, setGroup] = useState<OpiGroupId>("ds");
  const [looked, setLooked] = useState(false);
  const [open, setOpen] = useState(!result);
  const onResult = useCallback(() => setLooked(true), []);

  useEffect(() => {
    setOpen(isOpiVoteOpen(Date.now(), result));
    // 앞서 투표한 사람은 그 사업부부터
    const mine = OPI_GROUP_IDS.find((id) => myVote(pollOf(id)));
    if (mine) setGroup(mine);
    return hearOpiGroup(setGroup);
  }, [result]);

  const { who, before } = GROUPS[group];
  const confirmed = result?.rates[group];
  return (
    <VoteBox
      key={group}
      poll={pollOf(group)}
      siblings={OPI_GROUP_IDS.filter((id) => id !== group).map(pollOf)}
      headingId="opi-vote-title"
      heading={`2026년 실적분 OPI, ${result ? "예상과 확정 지급률" : open ? "몇 %로 예상하세요?" : "이렇게 예상했습니다"}`}
      labels={LABELS}
      marks={MARKS}
      replies={REPLIES}
      closed={!open}
      confirmed={confirmed === undefined ? undefined : opiAnswerOf(confirmed)}
      lookNow={looked}
      onResult={onResult}
      className="ms-vote-far max-w-4xl"
      note={`${open ? "한 브라우저에 한 표이고 다른 답을 누르면 바뀝니다. " : ""}방문자 투표이며 회사나 이 사이트의 전망이 아닙니다. 이름과 연봉은 받지 않고, 고른 답만 1년 동안 셉니다. DS부문 특별경영성과급(OPI2)은 들어 있지 않습니다.`}
    >
      <div role="group" aria-label="내 사업부" className="ms-vote-groups">
        {OPI_GROUP_IDS.map((id) => (
          <button key={id} type="button" aria-pressed={id === group} onClick={() => setGroup(id)}>{GROUPS[id].short}</button>
        ))}
      </div>
      {result ? (
        <p>
          {confirmed === undefined ? `${who}의 확정 지급률은 보도되지 않았습니다. ` : <>{who}의 확정 지급률은 <strong>연봉의 {confirmed}%</strong>입니다. </>}
          <a href={result.source} target="_blank" rel="nofollow noopener noreferrer">{result.press} {dayOf(result.date)} 보도</a>
        </p>
      ) : (
        <p>
          {who} 직원이 2027년 1월 말에 받을 OPI{open ? <>는 연봉의 <span className="whitespace-nowrap">몇 %일까요?</span></> : "를 두고 물은 투표입니다."}{" "}
          2025년 실적분은 <span className="whitespace-nowrap"><strong>{before}%</strong>였습니다</span>(2026년 1월 30일 지급).
        </p>
      )}
    </VoteBox>
  );
}
