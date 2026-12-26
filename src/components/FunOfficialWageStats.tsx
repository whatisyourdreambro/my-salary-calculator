"use client";

// /fun/rank·/fun/salary-rank 의 마지막 광고 아래에 국세청 근로소득 통계 표와 답을 싣는다.
// 마지막 광고는 app/fun/layout.tsx 에 있고 layout 은 주소를 모르므로 FunRelatedPages 처럼 주소로 가린다.
// 다른 재미 쪽이 표 자료를 내려받지 않게 쪽마다 따로 불러온다(서버 HTML 에는 그대로 들어 있다).
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";

const SalaryRankTables = dynamic(() => import("@/components/wage/SalaryRankTables"));
const PercentileTables = dynamic(() => import("@/components/wage/PercentileTables"));

export default function FunOfficialWageStats() {
  const pathname = (usePathname() ?? "").replace(/\/$/, "");
  if (pathname !== "/fun/rank" && pathname !== "/fun/salary-rank") return null;
  return (
    <div data-msy-module="official-wage-stats" className="mx-auto max-w-3xl px-4 pb-16 sm:px-6 lg:px-8">
      {pathname === "/fun/rank" ? <PercentileTables /> : <SalaryRankTables />}
    </div>
  );
}
