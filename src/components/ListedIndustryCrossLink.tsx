// 공시 업종 순위(/salary-db/listed/industry/[industryId]) → 업계 추정 연봉(/industry/[slug]) 교차 링크 (2026-11-15 SEASONC,
// app-data-pages ideas[3]). 그 쪽의 마지막 광고 아래 묶음(IndustryRankingMore)의 끝에 그린다 — page.tsx 에 두면 layout 의 PageFooterAds 위가 된다.
// 2026-12-27: 종전에는 layout 의 클라이언트 컴포넌트가 주소를 보고 골라, 짝 표(27줄)를 회사·비교·순위 쪽 모두가 받았다. 이제 서버에서 그 쪽의 몫만 그린다.
// 짝이 없는 업종(소비재)은 null.
import Link from "@/components/AppLink";
import { industryLinkForListed } from "@/lib/industryCrossLinks";

export default function ListedIndustryCrossLink({ industryId }: { industryId: string }) {
  const link = industryLinkForListed(industryId);
  if (!link) return null;
  return (
    <section aria-labelledby="listed-industry-cross-title" className="rounded-2xl border border-canvas-200 bg-white p-5 sm:p-6">
      <h2 id="listed-industry-cross-title" className="text-sm font-black text-navy mb-2">경력별 업계 추정 연봉도 보기</h2>
      <p className="text-xs leading-6 text-muted-blue mb-3">
        이 순위는 공시 평균연봉(전 직급 평균)입니다. 신입·주니어·시니어 경력별 추정 연봉은 업계 페이지에서 볼 수 있습니다.
      </p>
      <Link href={link.href} className="inline-flex min-h-11 items-center text-sm font-bold text-electric hover:underline">
        {link.name} 업계 연봉 →
      </Link>
    </section>
  );
}
