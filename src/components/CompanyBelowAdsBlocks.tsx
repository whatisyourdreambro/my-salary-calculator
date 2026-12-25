// 회사·상장사·비교 페이지의 마지막 광고 아래 두 블록 — 직업 연봉 링크(CompanyRelatedJobs)와 비교·성과급·순위(CompanyNextSteps).
// 병렬 라우트 src/app/salary-db/@below 의 쪽들만 쓴다(salary-db/layout.tsx 의 {below} 자리 = PageFooterAds 뒤).
// ★ 서버 전용: 회사 자료 전체와 DART 집계를 읽는다. 맵은 여기서 한 번만 만들고, 그 쪽의 몫만 그려 내보낸다
//   (2026-12-25 WP-09 — 전에는 layout 이 맵 전체 약 23KB 를 클라이언트로 넘겨 회사 쪽마다 함께 실렸다).
// 이름을 …Ads 로 끝내지 않는다 — 광고 인접 검사(adUnitAdjacency)가 *Ad·*Ads 태그를 광고로 센다.
import CompanyNextSteps from "@/components/CompanyNextSteps";
import CompanyRelatedJobs from "@/components/CompanyRelatedJobs";
import { buildCompanyJobsMap } from "@/lib/companyJobsMap";
import { resolveHub } from "@/lib/companyJobsResolve";
import { resolveCompanyNextSteps } from "@/lib/companyNextSteps";
import { buildCompanyNextStepsGroups } from "@/lib/companyNextStepsMap";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { listedCohort } from "@/lib/salary-data/dartLite";

const companyJobsMap = buildCompanyJobsMap(companyRepository.getAll(), listedCohort);
const companyNextStepsGroups = buildCompanyNextStepsGroups(companyJobsMap);

/** path = 이 쪽의 주소. 무엇을 보일지는 주소로 정해진다(resolveHub·resolveCompanyNextSteps). */
export default function CompanyBelowAdsBlocks({ path }: { path: string }) {
  return (
    <>
      <CompanyRelatedJobs hub={resolveHub(path, companyJobsMap)} maxWidth="5xl" />
      <CompanyNextSteps content={resolveCompanyNextSteps(path, companyJobsMap, companyNextStepsGroups)} />
    </>
  );
}
