// 비교 페이지(/salary-db/compare/[a]-vs-[b])의 마지막 광고 아래 — 두 회사가 가장 최근에 준 성과급 한 줄씩(src/data/companyBonusLines.ts 의 meta, 2026-12-26).
// 자료가 있는 회사만 적는다. ★ CompanyBelowAdsBlocks 에서만 쓴다(광고 위에 두지 말 것). 바깥 태그가 aside 인 이유는 CompanyPayExtra 와 같다.
import Link from "@/components/AppLink";
import type { CompanyBonusLine } from "@/data/companyBonusLines";
import { josa } from "@/lib/josa";

export interface CompareBonusFact {
  name: string;
  line: CompanyBonusLine;
}

export default function CompareBonusFacts({ facts }: { facts: readonly CompareBonusFact[] }) {
  if (!facts.length) return null;
  const title = facts.length > 1 ? "두 회사가 가장 최근에 준 성과급" : `${josa(facts[0].name, "이/가")} 가장 최근에 준 성과급`;
  return (
    <aside data-msy-module="compare-bonus-facts" aria-label={title} className="mx-auto my-10 max-w-5xl px-4 sm:px-6 lg:px-8">
      <h2 className="mb-3 text-lg font-black text-navy dark:text-canvas-50">{title}</h2>
      <dl className="space-y-3 text-sm leading-7 text-muted-blue dark:text-canvas-300">
        {facts.map(({ name, line }) => (
          <div key={name}>
            <dt className="font-bold text-navy dark:text-canvas-50">{name}</dt>
            <dd>
              {line.meta}{" "}
              <Link href={line.link.href} className="font-bold text-electric underline underline-offset-2">
                {line.link.label}
              </Link>
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-xs leading-6 text-faint-blue">회사마다 비율을 곱하는 기준(연봉, 기본급, 통상임금)이 달라 숫자끼리 바로 견줄 수 없습니다.</p>
    </aside>
  );
}
