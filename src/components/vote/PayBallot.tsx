"use client";

// 회사 쪽 투표의 답 셋 — 이 쪽에 적힌 연봉이 실제와 비슷한지. 삼성 사업부와 답의 목록은 여기 실리지 않는다(voteClient.ts).
import Ballot, { Line, type BallotRow } from "@/components/vote/Ballot";
import { PAY_ANSWERS } from "@/lib/voteContract";

const SHAPES = [
  ["M5 15a6.5 6.5 0 0 1 7 0 6.5 6.5 0 0 0 7 0M5 9a6.5 6.5 0 0 1 7 0 6.5 6.5 0 0 0 7 0", "다행이에요!"],
  ["m5 12 7-7 7 7M12 19V5", "실제는 더 적군요"],
  ["M12 5v14m7-7-7 7-7-7", "실제는 더 많군요!"],
] as const;
const ROWS: BallotRow[] = PAY_ANSWERS.map((label, i) => ({ label, icon: <Line d={SHAPES[i][0]} />, react: SHAPES[i][1] }));

export default function PayBallot({ poll, labelledBy }: { poll: string; labelledBy: string }) {
  return <Ballot poll={poll} rows={ROWS} note="방문자 투표이며 공시 자료가 아닙니다." labelledBy={labelledBy} />;
}
