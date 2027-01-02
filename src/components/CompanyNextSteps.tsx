// 회사·비교 페이지의 마지막 광고 아래 블록 (REV-05·REV-12·COMPANY-07·COMPANY-21·COMPANY-A2, 2026-12-25).
//  - 회사(/salary-db/[id]): 같은 업종 비교 1~2개 · 성과급 계산기 · 업종 순위
//  - 비교(/salary-db/compare/[a]-vs-[b]): 두 회사의 공시 평균연봉 표(둘 다 있을 때만) + 같은 회사가 들어간 다른 비교
// ★ 배치 규칙: salary-db/layout.tsx 의 PageFooterAds 뒤에만 둔다. page.tsx 끝은 그 광고 묶음 위라서 넣으면 광고가 내려간다.
// 나머지 경로에서는 null — DOM 이 생기지 않는다. 서버 컴포넌트이고, 이 쪽의 내용만 받는다(고르는 곳: CompanyBelowAdsBlocks).
// 이름을 …Ads 로 끝내지 않는다 — 광고 인접 검사(adUnitAdjacency)가 *Ad·*Ads 태그를 광고로 센다.
// 바깥 태그가 aside 인 이유: 형제 section·div 의 순번을 밀지 않는다(자동광고가 배운 CSS 경로 보존).
import { ArrowRight } from "lucide-react";
import Link from "@/components/AppLink";
import {
  NEXT_STEPS_FISCAL_YEAR,
  type CompanyNextStepsContent,
  type NextStepsCompany,
  type DisclosureSource,
} from "@/lib/companyNextSteps";
import { RowBar } from "@/components/motion/RowBar";
import PayRankLine from "@/components/wage/PayRankLine";
import { formatManwonKorean } from "@/lib/manwonFormat";

const SOURCE_LABEL: Record<DisclosureSource, string> = {
  d: "DART 사업보고서",
  a: "알리오 공시",
  p: "언론 보도",
};

const HEADING_CLASS = "text-lg font-black text-navy dark:text-canvas-50 mb-3";

/** 합병·통합 전 회사 단위로 낸 공시라는 안내 (COMPANY-01·14) */
const DISCLOSURE_SCOPE_NOTES: Record<string, string> = {
  asiana: "아시아나항공은 2026년 12월 대한항공에 흡수합병됐습니다. 이 페이지의 공시 평균은 2025 사업연도, 합병 전 값입니다.",
  "korean-air": "대한항공은 2026년 12월 아시아나항공을 흡수합병했습니다. 이 페이지의 공시 평균은 2025 사업연도, 합병 전 값입니다.",
  korail: "한국철도공사는 2026년 9월부터 SR과 통합 운영합니다. 이 페이지의 공시 초임과 평균은 통합 전 값입니다.",
};

export default function CompanyNextSteps({ content }: { content: CompanyNextStepsContent | null }) {
  if (!content) return null;

  const linksHeading =
    content.kind === "compare"
      ? "같은 회사가 들어간 다른 비교"
      : content.links.some((link) => link.href.startsWith("/salary-db/compare/"))
        ? `${content.company.name} 연봉 비교·성과급·순위`
        : `${content.company.name} 성과급·연봉 순위`;

  return (
    <aside
      data-msy-module="company-after-ads"
      aria-label={content.kind === "company" ? "비교·성과급·순위 바로가기" : "공시 평균연봉과 다른 비교"}
      className="mx-auto my-10 max-w-5xl space-y-8 px-4 sm:px-6 lg:px-8"
    >
      {content.kind === "company" && DISCLOSURE_SCOPE_NOTES[content.company.id] && (
        <p className="text-sm leading-6 text-muted-blue dark:text-canvas-300">{DISCLOSURE_SCOPE_NOTES[content.company.id]}</p>
      )}
      {content.kind === "compare" && content.table && <DisclosedTable companies={content.table} />}
      {content.links.length > 0 && (
        <div>
          <h2 className={HEADING_CLASS}>{linksHeading}</h2>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {content.links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="group flex min-h-11 items-center gap-2 rounded-xl border border-canvas-200 bg-white px-4 py-3 text-sm transition-colors hover:border-electric dark:border-canvas-800 dark:bg-canvas-900"
              >
                <span className="flex-1 break-keep font-medium text-navy dark:text-canvas-100">{link.label}</span>
                <ArrowRight
                  aria-hidden="true"
                  className="h-3.5 w-3.5 flex-shrink-0 text-electric transition-transform group-hover:translate-x-0.5"
                />
              </Link>
            ))}
          </div>
        </div>
      )}
      {content.kind === "company" && content.company.disclosed && (
        <PayRankLine label={`${content.company.name} 직원 평균 급여`} manwon={content.company.disclosed.avgSalaryManwon} basis="gross" />
      )}
    </aside>
  );
}

function DisclosedTable({ companies }: { companies: [NextStepsCompany, NextStepsCompany] }) {
  const hasTenure = companies.some((company) => company.disclosed?.avgTenureYears != null);
  const top = Math.max(...companies.map((company) => company.disclosed!.avgSalaryManwon));
  return (
    <div>
      <h2 className={HEADING_CLASS}>{companies.map((company) => company.name).join("·")} 공시 평균연봉</h2>
      <div className="ms-bars overflow-hidden rounded-2xl border border-canvas-200 bg-white dark:border-canvas-800 dark:bg-canvas-900">
        <table data-ms-still="" className="w-full break-keep text-sm max-sm:[&_td]:px-2 max-sm:[&_th]:px-2">
          <caption className="sr-only">
            {NEXT_STEPS_FISCAL_YEAR} 사업연도 공시 기준 두 회사의 직원 평균연봉 비교
          </caption>
          <thead>
            <tr className="bg-canvas-50 text-left text-xs text-muted-blue dark:bg-canvas-800 dark:text-canvas-300">
              <th scope="col" className="px-3 py-3 font-bold">회사</th>
              <th scope="col" className="px-3 py-3 font-bold">평균연봉</th>
              {/* 휴대폰에서는 두 줄로 — 한 줄이면 이 칸이 회사 이름의 자리를 가져가 "한화에어로스페이스"의 끝 글자가 떨어진다 */}
              {hasTenure && <th scope="col" className="px-3 py-3 font-bold">평균 <br className="sm:hidden" />근속</th>}
              {/* 휴대폰에서는 출처를 회사 이름 아래에 적는다 — 네 칸이면 360px 에서도 마지막 칸이 잘렸다(2027-01-02) */}
              <th scope="col" className="hidden px-3 py-3 font-bold sm:table-cell">출처</th>
            </tr>
          </thead>
          <tbody>
            {companies.map((company) => (
              <tr key={company.id} data-ms-scene="" className="border-t border-canvas-100 dark:border-canvas-800">
                <th scope="row" className="relative bg-transparent px-3 py-3 text-left font-medium text-navy [overflow-wrap:anywhere] dark:text-canvas-100">
                  <RowBar value={company.disclosed!.avgSalaryManwon / top} quiet={company.disclosed!.avgSalaryManwon < top} />
                  <Link href={`/salary-db/${company.id}`} className="underline underline-offset-2 hover:text-electric">
                    {company.name}
                  </Link>
                  <span className="mt-1 block text-xs font-normal text-muted-blue sm:hidden dark:text-canvas-300">{SOURCE_LABEL[company.disclosed!.source]}</span>
                </th>
                <td className="whitespace-nowrap px-3 py-3 font-bold tabular-nums text-electric">
                  {formatManwonKorean(company.disclosed!.avgSalaryManwon)}
                </td>
                {hasTenure && (
                  <td className="px-3 py-3 tabular-nums text-muted-blue dark:text-canvas-300">
                    {company.disclosed!.avgTenureYears == null ? "—" : `${company.disclosed!.avgTenureYears}년`}
                  </td>
                )}
                <td className="hidden px-3 py-3 text-xs text-muted-blue sm:table-cell dark:text-canvas-300">
                  {SOURCE_LABEL[company.disclosed!.source]}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs leading-6 text-muted-blue dark:text-canvas-300">
        {NEXT_STEPS_FISCAL_YEAR} 사업연도 기준 전 직급·전 연차 직원 평균(세전)입니다. 지주사인지, 현장직·기간제 직원을 얼마나
        포함하는지가 회사마다 달라 금액만으로 같은 일의 보수를 비교할 수는 없습니다. 이 페이지 위쪽의 직급별 금액은 추정치라
        높은 회사가 이 표와 다를 수 있습니다. 출처 원문은 각 회사 페이지의 ‘공시 기준 평균연봉’에서 볼 수 있습니다.
      </p>
    </div>
  );
}
