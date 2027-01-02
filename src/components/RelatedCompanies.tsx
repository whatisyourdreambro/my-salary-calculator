// src/components/RelatedCompanies.tsx
//
// 회사 페이지 cross-link — 같은 업종 또는 비슷한 연봉대 회사 추천.

import Link from "@/components/AppLink";
import Art from "@/components/art/Art";
import { companyArt } from "@/lib/art/pick";
import { ArrowRight, Building2 } from "lucide-react";
import { allCompanies } from "@/data/companies";
import { publicEntryWon } from "@/data/publicPay";
import type { CompanyProfile } from "@/types/company";
import { formatSalaryKorean, industryLabelKo } from "@/lib/companyContentBuilder";
import { normalizeIndustry } from "@/lib/salary-data/industryTaxonomy";

interface RelatedCompaniesProps {
  currentId: string;
  industry?: string;
  targetSalary?: number;
  limit?: number;
  title?: string;
}

function totalEntry(c: CompanyProfile): number {
  return c.salary.entry.base + (c.salary.entry.incentive.avgAmount || 0);
}

function score(c: CompanyProfile, industry?: string, target?: number): number {
  let s = 0;
  if (industry && normalizeIndustry(c.industry) === normalizeIndustry(industry)) s += 10;
  if (target) {
    const diff = Math.abs(totalEntry(c) - target);
    const ratio = diff / target;
    s += Math.max(0, 8 - ratio * 16); // 가까울수록 점수 높음
  }
  return s;
}

export default function RelatedCompanies({
  currentId,
  industry,
  targetSalary,
  limit = 6,
  title = "비슷한 회사 비교",
}: RelatedCompaniesProps) {
  // targetSalary 지정 시 신입 영끌 ±30% 밖 회사는 후보 제외 — 스코어 컷오프가
  // 없어 연봉대가 전혀 다른 회사까지 "비슷한 연봉대"로 묶이던 문제 방지.
  // 글로벌 기업(isGlobal)은 국내 비교 추천에서 제외.
  const candidates = allCompanies
    .filter((c) => c.id !== currentId && !c.isGlobal)
    .filter((c) => {
      if (!targetSalary) return true;
      const entry = totalEntry(c);
      return entry >= targetSalary * 0.7 && entry <= targetSalary * 1.3;
    })
    .map((c) => ({ company: c, score: score(c, industry, targetSalary) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.company);

  // 유의미한 비교가 안 되는 1개 이하면 섹션 숨김 (빈 그리드·단독 카드 방지)
  if (candidates.length < 2) return null;

  return (
    <section data-msy-module="related-companies" className="my-12 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-2 mb-5">
        <Building2 size={20} className="text-electric" />
        <h2 className="text-lg font-black text-navy dark:text-canvas-50">{title}</h2>
      </div>
      <div className="ms-rise-list grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {candidates.map((c) => {
          // 급여 공시를 옮긴 공공기관은 회사 쪽 제목과 같은 공시 초임을 적는다 — 고르는 기준(비슷한 연봉대)은 그대로 성과급을 더한 금액이다(2026-12-25)
          const official = publicEntryWon(c.id);
          return (
            <Link
              key={c.id}
              href={`/salary-db/${c.id}`}
              className="group flex flex-col gap-2 p-4 rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-800 hover:border-electric hover:bg-electric-5 transition-all"
            >
              {/* 종전 이모지 줄(32px)의 높이만 차지한다 */}
              <Art name={companyArt(c)} lazy className="-my-1.5 h-11 w-11" />
              <p className="text-sm font-bold text-navy dark:text-canvas-50 leading-tight line-clamp-1">
                {c.name.ko}
              </p>
              <p className="text-[11px] text-faint-blue line-clamp-1">{industryLabelKo(c.industry)}</p>
              <p className="text-xs font-black text-electric mt-1">
                {official ? "초임 " : "신입 "}{formatSalaryKorean(official ?? totalEntry(c))}
              </p>
              <div className="flex items-center gap-1 text-xs font-bold text-electric mt-auto pt-1">
                자세히
                <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </Link>
          );
        })}
      </div>
      {/* 아래 여백(48px) 안에 적어 다음 블록과 광고가 그대로 있다 */}
      {candidates.some((c) => !publicEntryWon(c.id)) && <p className="-mb-6 mt-2 text-xs leading-4 text-faint-blue">신입 금액은 추정이에요.</p>}
    </section>
  );
}
