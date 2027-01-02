// 회사·상장사·비교 페이지의 마지막 광고 아래 블록 — 회사마다 확인한 초봉·성과급·임금협상(CompanyPayFacts), 공공기관의 직급별 기본급·초임 추이(CompanyPublicPay),
// 육아휴직·유연근무 사용 현황(CompanyWelfareFacts), 직업 연봉 링크(CompanyRelatedJobs), 비교·성과급·순위(CompanyNextSteps),
// 공시 평균 표가 없는 비교 쪽의 확인한 급여·채용(ComparePayFacts), 회사 쪽의 성과급 한 문단(CompanyBonusLine), 채용 인원·임금 협약 한 문단(CompanyPayExtra),
// 회사 쪽의 한 번 누르는 투표(Vote).
// 병렬 라우트 src/app/salary-db/@below 의 쪽들만 쓴다(salary-db/layout.tsx 의 {below} 자리 = PageFooterAds 뒤).
// ★ 서버 전용: 회사 자료 전체와 DART 집계를 읽는다. 맵은 여기서 한 번만 만들고, 그 쪽의 몫만 그려 내보낸다
//   (2026-12-25 WP-09 — 전에는 layout 이 맵 전체 약 23KB 를 클라이언트로 넘겨 회사 쪽마다 함께 실렸다).
// 이름을 …Ads 로 끝내지 않는다 — 광고 인접 검사(adUnitAdjacency)가 *Ad·*Ads 태그를 광고로 센다.
import type { ComponentType } from "react";
import CompareBonusFacts, { type CompareBonusFact } from "@/components/CompareBonusFacts";
import ComparePayFacts, { type ComparePayCompany } from "@/components/ComparePayFacts";
import CompanyBonusLine from "@/components/CompanyBonusLine";
import CompanyNextSteps from "@/components/CompanyNextSteps";
import CompanyPayExtra from "@/components/CompanyPayExtra";
import CompanyPayFacts from "@/components/CompanyPayFacts";
import CompanyPublicPay from "@/components/CompanyPublicPay";
import CompanyRelatedJobs from "@/components/CompanyRelatedJobs";
import type { CompanyVoteProps } from "@/components/vote/CompanyVote";
import CompanyWelfareFacts from "@/components/CompanyWelfareFacts";
import ListedCompanyMore from "@/components/ListedCompanyMore";
import { COMPANY_BONUS_LINES } from "@/data/companyBonusLines";
import { getCompanyPayNotes } from "@/data/companyPay";
import { getCompanyPayBelowNotes } from "@/data/companyPay/below";
import { companySalaryTableRow } from "@/data/publicEntryPay";
import { getPublicPay } from "@/data/publicPay";
import { buildCompanyJobsMap } from "@/lib/companyJobsMap";
import { resolveHub } from "@/lib/companyJobsResolve";
import { formatManwonKorean } from "@/lib/manwonFormat";
import { resolveCompanyNextSteps, type CompanyNextStepsContent } from "@/lib/companyNextSteps";
import { buildCompanyNextStepsGroups } from "@/lib/companyNextStepsMap";
import { schoolPensionExtra } from "@/lib/companySchoolPension";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { getComparePairBySlug, getComparePairsOf } from "@/lib/salary-data/companyComparePairs";
import { getListedByStockCode, listedCohort } from "@/lib/salary-data/dartLite";
import { listedView } from "@/lib/salary-data/listedCompanyText";
import { getWelfareByCompany, getWelfareByCorp, type Welfare } from "@/lib/salary-data/welfare";

const companyJobsMap = buildCompanyJobsMap(companyRepository.getAll(), listedCohort);
const companyNextStepsGroups = buildCompanyNextStepsGroups(companyJobsMap);

const plainName = (id: string) => (companyRepository.getById(id)?.name.ko ?? "").replace(/\s*\([^()]*\)$/, "");

/** 많이 찾는 비교를 앞에 둔다 — 회사 쪽은 그 회사의 짝, 비교 쪽은 두 회사의 다른 짝을 번갈아 */
function withDemandPairs(path: string, content: CompanyNextStepsContent | null): CompanyNextStepsContent | null {
  if (!content) return null;
  const compare = /^\/salary-db\/compare\/([^/]+)$/.exec(path)?.[1];
  const ids = compare ? compare.split("-vs-") : content.kind === "company" ? [content.company.id] : [];
  const lists = ids.map((id) => getComparePairsOf(id).filter((p) => p.demand && p.slug !== compare));
  const mixed = Array.from({ length: Math.max(0, ...lists.map((l) => l.length)) }, (_, i) => lists.flatMap((l) => l.slice(i, i + 1))).flat();
  // 회사 쪽에는 그 회사의 짝을 모두 둔다(가장 많은 삼성전자가 11개) — 마지막 광고 아래라 길어져도 광고가 움직이지 않는다
  const links = [...new Set(mixed)].slice(0, compare ? 4 : 12).map((p) => ({
    href: `/salary-db/compare/${p.slug}`,
    label: `${plainName(p.aId)} vs ${plainName(p.bId)} 연봉 비교`,
  }));
  if (!links.length) return content;
  const rest = content.links.filter((link) => !links.some((l) => l.href === link.href));
  // 회사 쪽의 업종 짝은 광고 사이(CompanyConnections)에 이미 있다 — 많이 찾는 짝이 있으면 그것과 성과급·순위만 둔다
  return { ...content, links: [...links, ...(content.kind === "company" ? rest.filter((l) => !l.href.includes("/compare/")) : rest)].slice(0, Math.max(6, links.length + 2)) };
}

/** 비교 쪽에서 공시 평균 표를 만들 수 없지만 두 회사 모두 확인한 자료(companyPay 의 본문용이나 광고 아래용)가 있는 쌍 — 그 자료. 아니면 null */
function comparePayCompanies(
  path: string,
  nextSteps: CompanyNextStepsContent | null,
): readonly [ComparePayCompany, ComparePayCompany] | null {
  const slug = /^\/salary-db\/compare\/([^/]+)$/.exec(path)?.[1];
  const pair = slug ? getComparePairBySlug(slug) : null;
  if (!pair || (nextSteps?.kind === "compare" && nextSteps.table)) return null;
  const [a, b] = [pair.aId, pair.bId].map((id): ComparePayCompany | null => {
    const company = companyRepository.getById(id);
    const notes = getCompanyPayNotes(id) ?? getCompanyPayBelowNotes(id);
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

/** 회사 쪽(/salary-db/[id])이고 광고 아래에 둘 확인한 사실이 있으면 그 자료 */
function companyPayExtra(path: string) {
  const id = /^\/salary-db\/([^/]+)$/.exec(path)?.[1];
  const company = id ? companyRepository.getById(id) : undefined;
  const extra = company && (getCompanyPayNotes(company.id)?.below ?? schoolPensionExtra(company));
  return company && extra ? { name: company.name.ko, extra } : null;
}

/** 회사 쪽(/salary-db/[id])이고 광고 아래에 싣는 급여 사실(below.ts)이 있으면 그 자료 — 성과급 한 줄도 있는 회사는 그 줄을 이 블록에 넣는다 */
function companyPayFacts(path: string) {
  const id = /^\/salary-db\/([^/]+)$/.exec(path)?.[1];
  const company = id ? companyRepository.getById(id) : undefined;
  const notes = company ? getCompanyPayBelowNotes(company.id) : null;
  return company && notes ? { name: company.name.ko.replace(/\s*\([^()]*\)$/, ""), notes, bonusLine: COMPANY_BONUS_LINES[company.id] } : null;
}

/** 회사 쪽(/salary-db/[id])이고 마지막으로 준 성과급을 확인한 회사면 그 자료 */
function companyBonusLine(path: string) {
  const id = /^\/salary-db\/([^/]+)$/.exec(path)?.[1];
  const company = id ? companyRepository.getById(id) : undefined;
  const line = company ? COMPANY_BONUS_LINES[company.id] : undefined;
  return company && line ? { name: company.name.ko, line } : null;
}

/** 비교 쪽 — 두 회사 가운데 마지막으로 준 성과급을 확인한 곳의 한 줄 */
function compareBonusFacts(path: string): CompareBonusFact[] {
  const slug = /^\/salary-db\/compare\/([^/]+)$/.exec(path)?.[1];
  const pair = slug ? getComparePairBySlug(slug) : null;
  if (!pair) return [];
  return [pair.aId, pair.bId].flatMap((id) => {
    const company = companyRepository.getById(id);
    const line = COMPANY_BONUS_LINES[id];
    return company && line ? [{ name: company.name.ko.replace(/\s*\([^()]*\)$/, ""), line }] : [];
  });
}

/** 회사 쪽·상장사 쪽 — 그 회사가 사업보고서에 적은 육아휴직·유연근무 사용 현황. 없으면 null */
function companyWelfare(path: string): { name: string; welfare: Welfare } | null {
  const stockCode = /^\/salary-db\/listed\/([0-9A-Z]{6})$/.exec(path)?.[1];
  const id = stockCode ? null : /^\/salary-db\/([^/]+)$/.exec(path)?.[1];
  const listed = stockCode ? getListedByStockCode(stockCode) : null;
  const company = id ? companyRepository.getById(id) : undefined;
  const welfare = listed ? getWelfareByCorp(listed.corpCode) : company ? getWelfareByCompany(company.id) : null;
  const name = listed?.nameKo ?? company?.name.ko;
  return welfare && name ? { name: name.replace(/\s*\([^()]*\)$/, ""), welfare } : null;
}

/** 상장사 쪽(/salary-db/listed/[stockCode]) — 어림하는 법·공제 내역·실적·질문답 */
function listedCompany(path: string) {
  const stockCode = /^\/salary-db\/listed\/([0-9A-Z]{6})$/.exec(path)?.[1];
  const company = stockCode ? getListedByStockCode(stockCode) : null;
  return company ? listedView(company) : null;
}

/** 회사 쪽(/salary-db/[id]) — '이 연봉, 실제와 비슷한가요?'에서 되짚는 직급별 표의 두 금액 */
function companyVote(path: string) {
  const id = /^\/salary-db\/([^/]+)$/.exec(path)?.[1];
  const company = id ? companyRepository.getById(id) : undefined;
  if (!company) return null;
  const pay = (rank: "entry" | "senior") => formatManwonKorean(Math.round(companySalaryTableRow(company, rank).total / 10_000));
  return { id: company.id, name: company.name.ko.replace(/\s*\([^()]*\)$/, ""), entry: pay("entry"), senior: pay("senior") };
}

/**
 * path = 이 쪽의 주소. 무엇을 보일지는 주소로 정해진다(resolveHub·resolveCompanyNextSteps).
 * Vote = 회사 쪽의 한 번 누르는 투표. 회사 쪽(@below/[id])만 넘긴다 — 여기서 불러오면 상장사·비교 쪽 수천 곳도 그 스크립트를 함께 싣는다.
 */
export default function CompanyBelowAdsBlocks({ path, Vote }: { path: string; Vote?: ComponentType<CompanyVoteProps> }) {
  const nextSteps = withDemandPairs(path, resolveCompanyNextSteps(path, companyJobsMap, companyNextStepsGroups));
  const payCompanies = comparePayCompanies(path, nextSteps);
  const publicPay = companyPublicPay(path);
  const payFacts = companyPayFacts(path);
  const payExtra = companyPayExtra(path);
  const bonusLine = companyBonusLine(path);
  const facts = companyWelfare(path);
  const listed = listedCompany(path);
  const vote = Vote && companyVote(path);
  const hub = resolveHub(path, companyJobsMap);
  return (
    <>
      {payFacts && <CompanyPayFacts {...payFacts} />}
      {listed && <ListedCompanyMore view={listed} />}
      {bonusLine && !payFacts && <CompanyBonusLine {...bonusLine} />}
      {publicPay && <CompanyPublicPay {...publicPay} />}
      {facts && <CompanyWelfareFacts companyName={facts.name} welfare={facts.welfare} />}
      <CompanyRelatedJobs hub={hub} maxWidth="5xl" />
      {payCompanies && <ComparePayFacts companies={payCompanies} />}
      {payExtra && <CompanyPayExtra {...payExtra} />}
      {/* 한 번 누르는 투표(2027-01-01 운영자 결정). 위에 다른 블록이 없는 회사는 마지막 광고에서 120px 넘게 띄운다 */}
      {Vote && vote && <Vote {...vote} far={!(payFacts || bonusLine || publicPay || facts || payExtra || hub?.jobs.length)} />}
      <CompareBonusFacts facts={compareBonusFacts(path)} />
      <CompanyNextSteps content={nextSteps} />
    </>
  );
}
