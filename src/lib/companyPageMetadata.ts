// src/lib/companyPageMetadata.ts
//
// 회사 상세(/salary-db/[id]) 메타데이터 입력값 단일 소스 (2026-09-25 B7, SEO-CRAWL-03).
//
// page.tsx generateMetadata 와 rss-companies.xml 이 같은 입력으로 buildCompanyMetadata 를
// 호출해, RSS item <title>·<description> 이 페이지 <title>·description 과 문자열 그대로
// 같게 유지된다. 이 파일은 page.tsx 에 있던 인자 조립을 그대로 옮긴 것 — 산식을 바꾸면
// 회사 페이지 <title> 이 바뀐다(회사 <title> 은 불변 원칙). 수정 금지에 가깝게 다룰 것.
// disclosedAverage(L10', 2026-09-25 준비)는 description 후미에만 쓰이고 title 산식과 무관하다 —
// companyMetaDescription.test.ts 가 전 회사 <title> 을 고정 스냅샷과 대조한다.
// 운영자 승인 예외(2026-11-01 승인 목록 8번, B34): titleName·titleFigures(kotra)와 nameChange 의
// 현재 상장명·변경일(lig-nex1)만 제목·description 을 바꾼다 — 해당 회사에만 키가 생겨 다른 회사 입력은 그대로.
// 제목에 '성과급'이 들어가는 회사(2026-12-27)는 src/config/companyBonusTitles.ts 한 목록이고 seo.ts 가 만든다 — 여기 입력은 그대로다.
// searchAliases(검색 전용 별칭, NAVER-05)는 keywords 꼬리에만 쓰인다 — 제목·description 과 무관(companySearchAliases.test).

import type { Metadata } from "next";
import type { CompanyProfile } from "@/types/company";
import { getCompanySalaryBasis } from "@/lib/companySalaryBasis";
import { companyMetaDisclosedFigure } from "@/lib/companyMetaDisclosed";
import { buildCompanyMetadata } from "@/lib/seo";
import { COMPANY_BONUS_LINES } from "@/data/companyBonusLines";
import { getCompanyPayBelowNotes } from "@/data/companyPay/below";
import { getOfficialEntryPay } from "@/data/publicEntryPay";
import { getPublicPay } from "@/data/publicPay";
import { getWelfareByCompany } from "@/lib/salary-data/welfare";

type CompanyMetadataInput = Parameters<typeof buildCompanyMetadata>[0];

/** page.tsx generateMetadata 가 buildCompanyMetadata 에 넘기는 인자 (신입=공시 우선 영끌 기준) */
export function companyMetadataInput(company: CompanyProfile): CompanyMetadataInput {
  const { entryTotalWon: entryTotal } = getCompanySalaryBasis(company);
  const seniorTotal =
    company.salary.senior.base + (company.salary.senior.incentive.avgAmount || 0);
  const juniorTotal =
    company.salary.junior.base + (company.salary.junior.incentive.avgAmount || 0);
  const leadTotal =
    company.salary.lead.base + (company.salary.lead.incentive.avgAmount || 0);
  const disclosedAverage = companyMetaDisclosedFigure(company);
  // 급여 공시 전체를 옮긴 공공기관(publicPay.ts)은 쪽의 연봉표 첫 줄·맨 위 칸과 같은 공시 초임을 쓴다(2026-12-25)
  const officialEntry = getPublicPay(company.id) ? getOfficialEntryPay(company) : null;
  const welfare = getWelfareByCompany(company.id);
  const [women, men] = [welfare?.rateWomen?.[0], welfare?.rateMen?.[0]];
  const bonusLine = COMPANY_BONUS_LINES[company.id]?.meta ?? getCompanyPayBelowNotes(company.id)?.meta;

  return {
    id: company.id,
    name: company.name.ko,
    industry: company.industry,
    averageSalary: officialEntry?.totalWon ?? entryTotal,
    ...(officialEntry ? { officialEntry: true } : {}),
    seniorSalary: seniorTotal,
    juniorSalary: juniorTotal,
    leadSalary: leadTotal,
    aliases: company.aliases,
    // 검색 전용 별칭(NAVER-05) — keywords 꼬리에만, 목록에 있는 회사만 키가 생긴다
    ...(company.searchAliases ? { searchAliases: company.searchAliases } : {}),
    hasCareerLevels: !!company.careerLevels?.length,
    lastUpdated: company.lastUpdated,
    // L10' 대상 회사만 — 날짜 게이트(10/1 KST)는 buildCompanyMetadata 가 건다
    ...(disclosedAverage ? { disclosedAverage } : {}),
    // 육아휴직 사용률을 공시 서식의 방법(태어난 지 1년 안)으로 적은 회사만(2026-12-25) — 다른 방법이면 숫자만으로는 오해를 준다. 제목과 무관하고 description 꼬리에만 쓴다
    ...(welfare?.basis === "year" && women != null && men != null ? { leaveRates: { women, men } } : {}),
    // 마지막으로 준 성과급 한 줄(2026-12-26) — 확인한 회사만. description 의 끝 문장에만 쓴다
    ...(bonusLine ? { bonusLine } : {}),
    // 제목 승인 예외(B34 CTR-6) — 회사 데이터에 적힌 회사만 키가 생긴다
    ...(company.titleName ? { titleName: company.titleName } : {}),
    ...(company.titleFigures === false ? { titleFigures: false } : {}),
    // 상호 변경 회사(B34 OPP-17) — 새 상장명(구 사명) 제목과 description 머리 문장
    ...(company.nameChange
      ? {
          currentListedName: company.nameChange.currentListedName,
          nameChangedAt: company.nameChange.changedAt,
        }
      : {}),
  };
}

/** Metadata.title → 실제 <title> 문자열 (buildPageMetadata 는 { absolute } 형태로 돌려준다) */
export function metadataTitleText(title: Metadata["title"]): string {
  if (!title) return "";
  if (typeof title === "string") return title;
  if ("absolute" in title && title.absolute) return title.absolute;
  if ("default" in title && title.default) return title.default;
  return "";
}

/** 회사 페이지 <title> · meta description 문자열 — RSS item 용 */
export function companyPageTitleAndDescription(company: CompanyProfile): {
  title: string;
  description: string;
} {
  const metadata = buildCompanyMetadata(companyMetadataInput(company));
  return {
    title: metadataTitleText(metadata.title),
    description: metadata.description ?? "",
  };
}
