"use client";

// 월급·연봉 표 맨 끝의 금액별 상세 쪽 링크 (INDEXING-04 — 운영자 승인 링크표, 2026-12-25).
// ★ 배치: table/2026·table/2027 layout.tsx 의 모든 광고·공유·비교 상자 뒤에만 둔다. layout 에는 params 가 없어 경로로 고른다
//   (SalaryTableNextStepsFromPath 와 같은 방식 — usePathname 은 서버 렌더에서도 동작해 정적 HTML 에 링크가 그대로 들어간다).
// 제목에는 연도를 쓰지 않는다: 상세 쪽은 현행 요율(CURRENT_RATES_YEAR)을 따른다.
import { usePathname } from "next/navigation";
import Link from "@/components/AppLink";
import { getStaticMonthlyAmounts } from "@/lib/monthlyStaticParams";

/** 표(2,400만원부터)에 없고 다른 곳의 링크도 적은 낮은 연봉 — 모두 sitemapGridAmounts 격자 안의 값 */
const LOW_ANNUAL_AMOUNTS = [5_500_000, 7_000_000, 9_500_000, 10_500_000, 16_500_000];

const GROUPS = {
  "/table/2026/monthly": {
    heading: "월급별 상세 계산",
    description: "세전 월급을 누르면 공제 항목별 금액과 월 실수령액을 볼 수 있습니다.",
    hrefBase: "/monthly",
    amounts: getStaticMonthlyAmounts(),
  },
  "/table/2027/monthly": {
    heading: "월급별 상세 계산",
    description: "세전 월급을 누르면 공제 항목별 금액과 월 실수령액을 볼 수 있습니다.",
    hrefBase: "/monthly",
    amounts: getStaticMonthlyAmounts(),
  },
  "/table/2026/annual": {
    heading: "연봉 2,400만원보다 적을 때",
    description: "표에 없는 낮은 연봉의 공제 항목과 월 실수령액 계산 예시입니다.",
    hrefBase: "/salary",
    amounts: LOW_ANNUAL_AMOUNTS,
  },
} as const;

export default function AmountLinksFromPath() {
  const pathname = usePathname()?.replace(/\/$/, "") ?? "";
  const group = pathname in GROUPS ? GROUPS[pathname as keyof typeof GROUPS] : null;
  if (!group) return null;

  return (
    <nav
      aria-labelledby="table-amount-links"
      data-msy-module="table-amount-links"
      className="mx-auto my-10 max-w-5xl px-4 text-foreground sm:px-6 lg:px-8"
    >
      <h2 id="table-amount-links" className="text-xl font-bold">{group.heading}</h2>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">{group.description}</p>
      <ul className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-7">
        {group.amounts.map((amount) => (
          <li key={amount}>
            <Link
              href={`${group.hrefBase}/${amount}`}
              className="flex min-h-11 items-center justify-center rounded-lg border border-border bg-background px-2 text-sm font-semibold tabular-nums hover:border-primary"
            >
              {(amount / 10_000).toLocaleString("ko-KR")}만원
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
