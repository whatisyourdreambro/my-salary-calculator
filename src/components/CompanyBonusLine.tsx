// 회사 페이지(/salary-db/[id])의 마지막 광고 아래 — 그 회사가 마지막으로 준 성과급의 세후 금액 한 문단(src/data/companyBonusLines.ts, 2026-12-26).
// ★ CompanyBelowAdsBlocks 에서만 쓴다(광고 위에 두지 말 것). 바깥 태그가 aside 인 이유는 CompanyPayExtra 와 같다.
import Link from "@/components/AppLink";
import type { CompanyBonusLine as BonusLine } from "@/data/companyBonusLines";

export default function CompanyBonusLine({ name, line }: { name: string; line: BonusLine }) {
  const title = `${name} ${line.title}`;
  return (
    <aside data-msy-module="company-bonus-line" aria-label={title} className="mx-auto my-10 max-w-5xl px-4 sm:px-6 lg:px-8">
      <h2 className="mb-3 text-lg font-black text-navy dark:text-canvas-50">{title}</h2>
      <p className="text-sm leading-7 text-muted-blue dark:text-canvas-300">{line.text}</p>
      <p className="mt-2 text-sm">
        <Link href={line.link.href} className="font-bold text-electric underline underline-offset-2">
          {line.link.label}
        </Link>
      </p>
      <p className="mt-2 text-xs leading-6 text-faint-blue">
        {line.examples.length > 0 && "세후 금액은 2027년 세율과 보험료율로 셈한 값입니다(본인 1명, 다른 공제 없음, 연말정산까지). "}
        출처:{" "}
        {line.sources.map((source, i) => (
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
