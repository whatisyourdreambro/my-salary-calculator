import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import { companyCountPlus } from "@/config/site";
import PageFooterAds from "@/components/PageFooterAds";
import AutoShareSection from "@/components/AutoShareSection";
import FloatingShareBar from "@/components/FloatingShareBar";
import CompanyRelatedJobs from "@/components/CompanyRelatedJobs";
import CompanyNextSteps from "@/components/CompanyNextSteps";
import EditorialTrustNoteFromPath from "@/components/EditorialTrustNoteFromPath";
import ListedIndustryCrossLink from "@/components/ListedIndustryCrossLink";
import { buildCompanyJobsMap } from "@/lib/companyJobsMap";
import { buildCompanyNextStepsGroups } from "@/lib/companyNextStepsMap";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { listedCohort } from "@/lib/salary-data/dartLite";

export const metadata: Metadata = buildPageMetadata({
 title: `회사별 연봉 데이터베이스 — ${companyCountPlus} 기업 평균 연봉·복지·워라밸`,
 description: `삼성전자, 네이버, 카카오, 현대차, SK하이닉스 등 ${companyCountPlus} 한국 기업의 직급별 연봉, 복지, 워라밸 데이터를 한눈에 비교하세요. 같은 업종 평균과 차이도 자동 계산.`,
 path: "/salary-db",
 keywords: [
 "회사별 연봉",
 "기업 연봉 비교",
 "대기업 연봉",
 "IT 회사 연봉",
 "삼성전자 연봉",
 "네이버 연봉",
 "카카오 연봉",
 "현대차 연봉",
 ],
});

// 회사→직업 연봉 링크 맵 — 서버 layout 모듈 스코프에서 1회 계산(salary-db 하위 900여 페이지 공유).
// listedCohort(dartLite) 는 서버 전용 — 이 layout 은 서버 컴포넌트라 허용, 클라에는 경량 맵만 전달.
const companyJobsMap = buildCompanyJobsMap(companyRepository.getAll(), listedCohort);
// 회사·비교 페이지 광고 아래 블록 자료 — 업종별 짧은 문자열(형식은 src/lib/companyNextSteps.ts). 회사 id 는 companyJobsMap 을 함께 쓴다.
const companyNextStepsGroups = buildCompanyNextStepsGroups(companyJobsMap);

export default function SalaryDbLayout({ children }: { children: React.ReactNode }) {
 // breadcrumb JSON-LD는 페이지 단위로 이전(2026-08-07) — layout이 2단 크럼을
 // 하위 전체에 주입하면 자체 breadcrumb을 가진 [id]·ranking·compare 페이지에서
 // BreadcrumbList가 이중 주입됐다. 인덱스 크럼은 salary-db/page.tsx가 담당.
 return (
 <>
 {children}
 {/* 회사 페이지(/salary-db/[id]) 는 자체 광고 풍부하지만 메인·비교 페이지는 부족.
     layout 자동 광고로 회사 검색 트래픽 수익 회복. /salary-db/submit 도 포함되지만
     폼 페이지라 별 영향 없음. */}
 <PageFooterAds maxWidth="5xl" />
 {/* 회사→업종별 직업 연봉(/job) 내부링크 블록 — 반드시 PageFooterAds 아래(광고 위 UI 금지).
     layout 에는 params 가 없어 서버가 경량 맵(~15KB)만 계산해 넘기고 클라가 pathname 으로
     회사·상장 lite 를 판별. 인덱스·ranking·compare·submit 에서는 스스로 null 렌더. */}
 <CompanyRelatedJobs map={companyJobsMap} maxWidth="5xl" />
 {/* 회사 페이지: 같은 업종 비교·성과급·업종 순위 링크 / 비교 페이지: 공시 평균연봉 표 + 다른 비교 (2026-12-25).
     반드시 PageFooterAds 아래. 다른 경로는 null. jobs 는 위와 같은 객체라 HTML 에 두 번 실리지 않는다(참조로 직렬화). */}
 <CompanyNextSteps jobs={companyJobsMap} groups={companyNextStepsGroups} />
 {/* 공유 fallback은 광고 아래 — 광고 밀림 방지 (2026-08-16 수익 대응) */}
 <AutoShareSection contentType="company" maxWidth="5xl" className="pb-16" />
 {/* "{회사명} 연봉" 검색 = 최대 유입 엔진. 히어로 공유가 스크롤 밖으로
     사라진 뒤에도 모바일에서 공유 접점 유지 (광고·PWA 배너 감지 시 자동 숨김) */}
 <FloatingShareBar />
 {/* 공시 업종 순위(/salary-db/listed/industry/*) → 업계 추정 연봉 교차 링크(2026-11-15 SEASONC) — PageFooterAds·공유 뒤, 다른 경로는
     null(DOM 없음). 맨 끝 형제(신뢰 상자) 앞에 둔다 — 그 쪽들에서는 상자가 null 이라 결과는 맨 끝이다(editorialTrustNote 테스트 규칙). */}
 <ListedIndustryCrossLink />
 {/* 만든 사람과 확인 방법(G4, 운영자 승인 2026-11-01 구글 개선 5번) — 회사 페이지(/salary-db/[id])에서만, PageFooterAds·
     직업 링크·공유 뒤 맨 끝(광고 위 UI 금지 + 기존 형제의 자동광고 CSS 경로 불변). 인덱스·ranking·compare·상장 lite 는 null
     (src/lib/editorialTrust.ts). page.tsx 에는 두지 말 것 — PageFooterAds 위가 된다. */}
 <EditorialTrustNoteFromPath className="mx-auto my-10 max-w-5xl px-4 sm:px-6 lg:px-8" />
 </>
 );
}
