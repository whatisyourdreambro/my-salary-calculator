// src/components/CompanySalaryGroupNotice.tsx
//
// 동일 급여 그룹 안내 — near-duplicate 완화 (2026-08-07, server component).
//
// 발전 공기업 5사+강원랜드처럼 5직급 base 연봉 튜플이 DB에서 완전히 동일한
// 회사 그룹은 직급별 연봉표·FAQ 숫자까지 같아져 구글이 near-duplicate로 볼
// 위험이 있다. 이 섹션은 (1) "본 DB 수치 기준 동일"임을 정직하게 명시하고
// (2) 피어 회사로 상호 링크하며 (3) 이 회사만의 값(공시 평균연봉)이 있으면 그것을 짚어 준다.
// 출처 없는 문화 장점("…이 장점으로 꼽히며")을 붙이던 문장은 2026-12-25 에 뺐다.
// 사실 표현 주의: "급여체계가 같다"고 단정하지 않는다 — DB 등록 수치가
// 동일하다는 사실만 말한다.

import Link from "@/components/AppLink";
import Art from "@/components/art/Art";
import { companyArt } from "@/lib/art/pick";
import { ArrowRight, Copy } from "lucide-react";
import type { CompanyProfile } from "@/types/company";
import { getSalaryGroupPeers } from "@/lib/companyContentBuilder";
import { formatManwonKorean } from "@/lib/manwonFormat";

export default function CompanySalaryGroupNotice({
  company,
}: {
  company: CompanyProfile;
}) {
  const peers = getSalaryGroupPeers(company);
  if (peers.length === 0) return null;

  return (
    <section data-msy-module="company-group-peers" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 my-8">
      <div className="rounded-2xl border border-canvas-200 dark:border-canvas-800 bg-white dark:bg-canvas-900 p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-base font-black text-navy dark:text-canvas-50 mb-2">
          <Copy size={18} className="text-electric flex-shrink-0" />
          머니샐러리 DB 기준 급여 수치가 동일한 회사들
        </h2>
        <p className="text-sm leading-7 text-muted-blue dark:text-canvas-300 mb-4">
          {company.name.ko}의 직급별 기본급 추정치 다섯 개가 아래 {peers.length}개사와 같습니다. 공개 자료로 만든
          추정치이고 확정 급여가 아닙니다.
          {company.disclosed && ` 이 회사 값은 위의 공시 평균연봉 ${formatManwonKorean(company.disclosed.avgSalaryManwon)}입니다.`}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {peers.map((peer) => (
            <Link
              key={peer.id}
              href={`/salary-db/${peer.id}`}
              className="flex items-center gap-2 px-4 py-3 rounded-xl bg-canvas-50 dark:bg-canvas-800 border border-canvas-100 dark:border-canvas-700 hover:border-electric transition-colors text-sm group"
            >
              {/* 이모지가 쓰던 자리(21×28px)만 차지한다 — 아래에 광고가 있다 */}
              <Art name={companyArt(peer)} lazy className="-my-0.5 -ml-2 -mr-[3px] h-8 w-8" />
              <span className="flex-1 font-medium text-navy dark:text-canvas-100">
                {peer.name.ko} 연봉·복지 보기
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-electric flex-shrink-0 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
