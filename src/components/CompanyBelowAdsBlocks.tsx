// 회사·상장사·비교 페이지의 마지막 광고 아래 블록 — 직업 연봉 링크(CompanyRelatedJobs), 비교·성과급·순위(CompanyNextSteps),
// 공시 평균 표가 없는 비교 쪽의 확인한 급여·채용(ComparePayFacts), 공공기관의 직급별 기본급·초임 추이(CompanyPublicPay).
// 병렬 라우트 src/app/salary-db/@below 의 쪽들만 쓴다(salary-db/layout.tsx 의 {below} 자리 = PageFooterAds 뒤).
// ★ 서버 전용: 회사 자료 전체와 DART 집계를 읽는다. 맵은 여기서 한 번만 만들고, 그 쪽의 몫만 그려 내보낸다
//   (2026-12-25 WP-09 — 전에는 layout 이 맵 전체 약 23KB 를 클라이언트로 넘겨 회사 쪽마다 함께 실렸다).
// 이름을 …Ads 로 끝내지 않는다 — 광고 인접 검사(adUnitAdjacency)가 *Ad·*Ads 태그를 광고로 센다.
import ComparePayFacts, { type ComparePayCompany } from "@/components/ComparePayFacts";
import CompanyNextSteps from "@/components/CompanyNextSteps";
import CompanyPublicPay from "@/components/CompanyPublicPay";
import CompanyRelatedJobs from "@/components/CompanyRelatedJobs";
import { getCompanyPayNotes } from "@/data/companyPay";
import { getPublicPay } from "@/data/publicPay";
import { buildCompanyJobsMap } from "@/lib/companyJobsMap";
import { resolveHub } from "@/lib/companyJobsResolve";
import { resolveCompanyNextSteps, type CompanyNextStepsContent } from "@/lib/companyNextSteps";
import { buildCompanyNextStepsGroups } from "@/lib/companyNextStepsMap";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { getComparePairBySlug } from "@/lib/salary-data/companyComparePairs";
import { listedCohort } from "@/lib/salary-data/dartLite";

const companyJobsMap = buildCompanyJobsMap(companyRepository.getAll(), listedCohort);
const companyNextStepsGroups = buildCompanyNextStepsGroups(companyJobsMap);

/** 비교 쪽에서 공시 평균 표를 만들 수 없지만 두 회사 모두 확인한 자료(companyPay)가 있는 쌍 — 그 자료. 아니면 null */
function comparePayCompanies(
  path: string,
  nextSteps: CompanyNextStepsContent | null,
): readonly [ComparePayCompany, ComparePayCompany] | null {
  const slug = /^\/salary-db\/compare\/([^/]+)$/.exec(path)?.[1];
  const pair = slug ? getComparePairBySlug(slug) : null;
  if (!pair || (nextSteps?.kind === "compare" && nextSteps.table)) return null;
  const [a, b] = [pair.aId, pair.bId].map((id): ComparePayCompany | null => {
    const company = companyRepository.getById(id);
    const notes = getCompanyPayNotes(id);
    // 이름 끝의 병기 괄호('삼성E&A (삼성엔지니어링)')는 뺀다 — 같은 자리의 다른 블록(companyNextStepsMap)과 같은 표기
    return company && notes ? { id, name: company.name.ko.replace(/\s*\([^()]*\)$/, ""), notes } : null;
  });
  return a && b ? [a, b] : null;
}

/** 회사 쪽(/salary-db/[id])이고 급여 공시를 옮긴 공공기관이면 그 자료 */
function companyPublicPay(path: string) {
  const id = /^\/salary-db\/([^/]+)$/.exec(path)?.[1];
  const pay = getPublicPay(id);
  const company = pay && id ? companyRepository.getById(id) : undefined;
  return pay && company ? { name: company.name.ko, pay } : null;
}

/** path = 이 쪽의 주소. 무엇을 보일지는 주소로 정해진다(resolveHub·resolveCompanyNextSteps). */
export default function CompanyBelowAdsBlocks({ path }: { path: string }) {
  const nextSteps = resolveCompanyNextSteps(path, companyJobsMap, companyNextStepsGroups);
  const payCompanies = comparePayCompanies(path, nextSteps);
  const publicPay = companyPublicPay(path);
  return (
    <>
      {publicPay && <CompanyPublicPay {...publicPay} />}
      <CompanyRelatedJobs hub={resolveHub(path, companyJobsMap)} maxWidth="5xl" />
      {payCompanies && <ComparePayFacts companies={payCompanies} />}
      <CompanyNextSteps content={nextSteps} />
    </>
  );
}
