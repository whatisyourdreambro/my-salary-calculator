// 회사 페이지(/salary-db/[id])의 마지막 광고 아래 — 광고 사이인 본문에 넣지 않은 확인한 사실 한 문단(src/data/companyPay 의 below, 2026-12-25).
// ★ CompanyBelowAdsBlocks 에서만 쓴다(광고 위에 두지 말 것). 이름을 …Ads 로 끝내지 않는다 — 광고 인접 검사(adUnitAdjacency)가 광고로 센다.
// 바깥 태그가 aside 인 이유는 CompanyNextSteps 와 같다 — 형제 section·div 의 순번을 밀지 않는다.
import type { CompanyPayBelow } from "@/data/companyPay";

export default function CompanyPayExtra({ name, extra }: { name: string; extra: CompanyPayBelow }) {
  return (
    <aside
      data-msy-module="company-pay-extra"
      aria-label={`${name} ${extra.title}`}
      className="mx-auto my-10 max-w-5xl px-4 sm:px-6 lg:px-8"
    >
      <h2 className="mb-3 text-lg font-black text-navy dark:text-canvas-50">
        {`${name} ${extra.title}`}
      </h2>
      <p className="text-sm leading-7 text-muted-blue dark:text-canvas-300">{extra.text}</p>
      <p className="mt-2 text-xs leading-6 text-faint-blue">
        출처:{" "}
        {extra.sources.map((source, i) => (
          <span key={source.url}>
            {i > 0 && " · "}
            <a href={source.url} target="_blank" rel="nofollow noopener noreferrer" className="underline underline-offset-2">
              {source.label}
            </a>
          </span>
        ))}
      </p>
    </aside>
  );
}
