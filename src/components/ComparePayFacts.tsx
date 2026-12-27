// 비교 페이지(/salary-db/compare/[a]-vs-[b])의 마지막 광고 아래 — 두 회사의 급여와 채용을 보도와 공시로 확인한 값으로 나란히 보인다 (2026-12-25).
// 위쪽 비교표는 추정치다. 같은 사업연도의 공시 평균 표(CompanyNextSteps)를 만들 수 없는 쌍에만 둔다.
// 내용은 회사 페이지의 '보도와 공시로 확인한 것'(src/data/companyPay — 본문용 part, 마지막 광고 아래용 below)의 앞 두 항목 그대로다. 여기서 따로 고치지 않는다.
// ★ CompanyBelowAdsBlocks 에서만 쓴다(광고 위에 두지 말 것). 이름을 …Ads 로 끝내지 않는다 — 광고 인접 검사(adUnitAdjacency)가 광고로 센다.
import Link from "@/components/AppLink";
import type { CompanyPayNotes } from "@/data/companyPay/types";

export interface ComparePayCompany {
  id: string;
  name: string;
  notes: Pick<CompanyPayNotes, "points">;
}

export default function ComparePayFacts({ companies }: { companies: readonly [ComparePayCompany, ComparePayCompany] }) {
  return (
    <aside
      data-msy-module="compare-pay-facts"
      aria-label="보도와 공시로 확인한 것"
      className="mx-auto my-10 max-w-5xl px-4 sm:px-6 lg:px-8"
    >
      <h2 className="mb-3 text-lg font-black text-navy dark:text-canvas-50">
        {companies.map((company) => company.name).join("·")} — 보도와 공시로 확인한 것
      </h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {companies.map((company) => (
          <div
            key={company.id}
            className="rounded-2xl border border-canvas-200 bg-white p-5 dark:border-canvas-800 dark:bg-canvas-900"
          >
            <h3 className="font-black text-navy dark:text-canvas-50">
              <Link href={`/salary-db/${company.id}`} className="underline underline-offset-2 hover:text-electric">
                {company.name}
              </Link>
            </h3>
            {company.notes.points.slice(0, 2).map((point) => (
              <p key={point.title} className="mt-2 text-sm leading-6 text-muted-blue dark:text-canvas-300">
                <strong className="text-navy dark:text-canvas-50">{point.title}</strong> — {point.text}
              </p>
            ))}
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs leading-6 text-muted-blue dark:text-canvas-300">
        이 페이지 위쪽의 직급별 금액은 자체 추정치라 이 값과 기준이 다릅니다. 출처 원문은 각 회사 페이지의 ‘보도와 공시로 확인한 것’에서 볼 수 있습니다.
      </p>
    </aside>
  );
}
