"use client";

// 회사 쪽(/salary-db/[id])의 투표 — 이 쪽에 적힌 연봉이 실제와 비슷한지. CompanyBelowAdsBlocks 가 마지막 광고 아래, 비교 블록 바로 앞에 그린다
// (회사 쪽 @below/[id] 만 넘긴다).
import { ArrowDown, ArrowUp, Equal } from "lucide-react";
import { PAY_ANSWERS } from "@/lib/voteContract";
import VoteBox from "./VoteBox";

const MARKS = [<Equal key="same" strokeWidth={2.5} />, <ArrowUp key="high" strokeWidth={2.5} />, <ArrowDown key="low" strokeWidth={2.5} />];
const REPLIES = ["비슷하다니 다행입니다.", "실제로는 더 적군요. 알려 주셔서 고맙습니다.", "실제로는 더 많군요. 알려 주셔서 고맙습니다."];

export interface CompanyVoteProps {
  id: string;
  name: string;
  /** 무엇을 두고 묻는지 — 위 직급별 표의 두 금액 */
  entry: string;
  senior: string;
  /** 바로 위가 광고다 */
  far?: boolean;
}

export default function CompanyVote({ id, name, entry, senior, far }: CompanyVoteProps) {
  return (
    <VoteBox
      poll={`pay.${id}`}
      headingId="company-vote-title"
      heading="이 연봉, 실제와 비슷한가요?"
      labels={PAY_ANSWERS}
      marks={MARKS}
      replies={REPLIES}
      className={`${far ? "ms-vote-far " : ""}max-w-5xl`}
      note="한 브라우저에 한 표이고 다른 답을 누르면 바뀝니다. 방문자 투표이며 공시 자료가 아닙니다. 이름과 연봉은 받지 않고, 고른 답만 1년 동안 셉니다."
    >
      <p>{name}의 직급별 표에는 신입 <strong>{entry}</strong>, 시니어(6~10년차) <strong>{senior}</strong>으로 적혀 있습니다. 성과급을 넣은 세전 금액입니다.</p>
    </VoteBox>
  );
}
