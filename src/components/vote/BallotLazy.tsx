"use client";

// 회사 쪽 투표의 답 (2027-01-02). 이 조각이 놓이는 자리(CompanyBelowAdsBlocks)는 투표가 없는 비교 쪽·상장사 쪽도 함께 쓴다 —
// 정적으로 import 하면 그 쪽들도 투표의 스타일(2.3KB)을 받는다. next/dynamic 으로 불러 투표를 그리는 회사 쪽에서만 받는다.
// 서버 HTML 에는 답이 그대로 있다. ★ loading 옵션이나 ssr:false 는 넣지 말 것(까닭은 PrivateFeedbackLazy.tsx).
// 게시 직후 옛 화면에서 조각 파일을 못 받아도 쪽 전체가 오류 화면이 되지 않게, 오류는 이 자리에서 멈춘다(IslandBoundary).
import dynamic from "next/dynamic";
import IslandBoundary, { IslandFallback } from "@/components/IslandBoundary";
import type { BallotProps } from "@/components/vote/Ballot";

const Ballot = dynamic(() => import("@/components/vote/Ballot"));

export default function BallotLazy(props: BallotProps) {
  return (
    <IslandBoundary name="vote" fallback={<IslandFallback message="투표를 불러오지 못했습니다." reloadLabel="다시 불러오기" className="text-sm leading-6 text-muted-blue" />}>
      <Ballot {...props} />
    </IslandBoundary>
  );
}
