import Link from "@/components/AppLink";
import { ArrowRight } from "lucide-react";

const LINKS = [
  { href: "/civil-servant-pay-2027", label: "2027 공무원 봉급표" },
  { href: "/teacher-pay-2027", label: "2027 교사 봉급표" },
  { href: "/police-pay-2027", label: "2027 경찰 봉급표" },
  { href: "/firefighter-pay-2027", label: "2027 소방 봉급표" },
  { href: "/calc/civil-servant-net-pay", label: "공무원 실수령액 계산기" },
] as const;

/** PC 옆줄의 다른 봉급표 링크. 옆줄 광고와 쿠팡 배너 사이에 둔다 — 두 광고가 바로 붙지 않게(adUnitAdjacency.test.ts) */
export default function PaySiblingLinks({ current }: { current: (typeof LINKS)[number]["href"] }) {
  return (
    <nav aria-label="다른 봉급표" className="rounded-2xl border border-canvas-200 bg-white p-4 dark:border-canvas-700 dark:bg-canvas-900">
      <p className="mb-2 text-sm font-black text-navy dark:text-canvas-50">다른 봉급표 보기</p>
      <ul className="space-y-1">
        {LINKS.filter((link) => link.href !== current).map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="flex min-h-11 items-center justify-between text-sm font-bold text-link hover:underline">
              {link.label}
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
