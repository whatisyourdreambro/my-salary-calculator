"use client";

// 홈에서 스크립트가 따로 필요한 두 섬 — 계산기 탭 묶음과 쿠팡 배너 (2026-12-27, HomeClient.tsx 에서 옮김).
// ssr:false 동적 로드는 클라이언트 파일에만 둘 수 있다. 나머지 홈 본문(HomeClient)은 이제 서버가 그려 스크립트로 보내지 않는다.
import dynamic from "next/dynamic";
import IslandBoundary, { IslandFallback } from "@/components/IslandBoundary";
import { retryChunkImport } from "@/lib/chunkReload";

// Primary inputs load immediately; only the two lower calculators use DeferredSection.
// 청크 로드 실패는 1초 뒤 1회 재시도(A14) — 그래도 실패하면 아래 CalculatorTabs 경계가 이 자리에서만 대체.
const DynamicCalculatorTabs = dynamic(() => retryChunkImport(() => import("@/components/CalculatorTabs")), {
  ssr: false,
  // 자리 높이 = 연봉 계산기 탭의 실제 높이(2026-12-27 실측: 320~467px 1,032 · 그 위로 입력 글자와 함께 1,068 까지 · lg 768).
  // 종전(1,085 / 1,034 / 769)보다 크지 않다 — 준비되기 전에도 그 아래 광고가 내려가지 않는다.
  loading: () => <div className="flex min-h-[1032px] w-full items-start justify-center pt-[17rem] lg:min-h-[768px]" role="status">
    <span className="text-sm text-muted-foreground">계산기를 준비하고 있습니다.</span>
  </div>,
});

/**
 * 승인 #10 A14(2026-09-25, 감사 CLIENT-01): 계산기 탭 섬(9개 동적 탭 + 결과 직하 ResultAd)의 청크 실패가
 * error.tsx 로 올라가 홈 본문·광고 전체를 지우지 않게 이 섬만 오류 경계로 감싼다.
 *  - 정상일 때는 children 그대로 — DOM·클래스·광고 위치 불변(자동광고 CSS 경로 불변).
 *  - 실패하면 min-h 560 자리에 안내 + 사용자 새로고침 버튼(자동 새로고침 없음 — 광고 재요청 방지).
 *  - 본문 JSX(HomeClient)의 <CalculatorTabs /> 줄과 그 아래 Display2Ad 는 그대로 둔다(광고는 경계 밖).
 */
export function CalculatorTabs() {
  return (
    <IslandBoundary
      name="home-calculator-tabs"
      fallback={<IslandFallback className="flex min-h-[560px] w-full items-center justify-center text-center text-sm text-muted-foreground" message="계산기를 불러오지 못했습니다." reloadLabel="새로고침" />}
    >
      <DynamicCalculatorTabs />
    </IslandBoundary>
  );
}

export const CoupangBanner = dynamic(() => import("@/components/CoupangBanner"), { ssr: false });
