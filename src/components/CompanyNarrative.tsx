// 회사 페이지 본문 — 이 회사의 숫자로 답할 수 있는 것만 짧게 적는다.
// 2026-12-25: 모든 회사에 똑같이 들어가던 문단(대출 한도·협상 요령·비슷한 회사 목록·검색어 나열)을 뺐다.
// 같은 내용은 아래 인사이트·FAQ·DSR 계산기에 있다. 새 문단은 회사마다 답이 달라질 때만 더한다.
// 위아래가 광고(Display2Ad·InArticleAd)라 두 광고가 붙지 않게 여섯 문단 안팎은 남긴다.

import Link from "@/components/AppLink";
import type { CompanyProfile } from "@/types/company";
import { calculateSalary2026 } from "@/lib/TaxLogic";
import {
  getIndustryBenchmark,
  getIndustryRanking,
  formatSalaryKorean,
  describeSalaryGrowth,
  describeWorkLife,
  industryLabelKo,
} from "@/lib/companyContentBuilder";
import { josa, josaParticle } from "@/lib/josa";
import { displayTierNarrative } from "@/lib/companyDisplayTier";
import { getCompanyPayNotes } from "@/data/companyPay";
import { companySalaryTableRow, getOfficialEntryPay } from "@/data/publicEntryPay";
import { getPublicPay, publicEntryWon } from "@/data/publicPay";
import { publicBodyUse } from "@/lib/publicBodyUse";
import { nearestStaticSalaryAmount } from "@/lib/salaryRedirect";
import StaffPayTable from "@/components/StaffPayTable";
import { getStaffPayByCompany, staffPaySentences } from "@/lib/salary-data/staffPay";
import { formatManwonKorean } from "@/lib/manwonFormat";
import { companyOwnGuide } from "@/lib/companyOwnGuide";

interface Props {
  company: CompanyProfile;
}

const TIER_LABEL: Record<CompanyProfile["tier"], string> = {
  conglomerate: "대기업 계열",
  unicorn: "유니콘 IT/스타트업",
  startup: "성장 단계 스타트업",
  foreign: "외국계",
  public: "공기업/공공기관",
};

const REMOTE_LABEL: Record<CompanyProfile["workLife"]["remoteWork"]["policy"], string> = {
  remote: "전면 원격 가능",
  hybrid: "하이브리드(재택 병행)",
  office: "사무실 근무",
};

export default function CompanyNarrative({ company }: Props) {
  const koName = company.name.ko;
  const entryTotal =
    company.salary.entry.base + (company.salary.entry.incentive.avgAmount || 0);
  const juniorTotal =
    company.salary.junior.base + (company.salary.junior.incentive.avgAmount || 0);
  const seniorTotal =
    company.salary.senior.base + (company.salary.senior.incentive.avgAmount || 0);
  const leadTotal =
    company.salary.lead.base + (company.salary.lead.incentive.avgAmount || 0);
  const executiveTotal =
    company.salary.executive.base +
    (company.salary.executive.incentive.avgAmount || 0);
  // 알리오 초임이 있는 공공기관은 위 표의 신입 행이 공시 초임이라, 여기 신입 금액이 추정임을 밝힌다 (글자 수·텍스트 노드 구조는 다른 회사와 같다 — 광고 위)
  const hasOfficialEntry = getOfficialEntryPay(company) !== null;
  // 급여 공시를 옮긴 공공기관 — 인센티브 추정과 연차 사용률 추정 대신 공시된 1인 평균 성과상여금과 육아휴직 인원을 적는다. 두 문장 모두 종전보다 짧다(광고 위)
  const publicPay = getPublicPay(company.id);
  // '신입' 금액은 위 연봉표 첫 줄과 같은 공시 초임으로 적는다. 순위·업종 비교에 쓰는 2년차 추정이 무엇인지는 질문 답과 쪽 맨 아래에 있다
  const officialEntry = publicEntryWon(company.id);
  const salaryPageWon = officialEntry ? nearestStaticSalaryAmount(officialEntry) : entryTotal;
  const notes = getCompanyPayNotes(company.id);
  // 별칭 자료에는 회사 이름과 똑같은 말도 들어 있다(현대자동차·KBS 등) — '다른 이름' 문장에서는 뺀다
  const otherNames = company.aliases?.filter((alias) => alias !== koName) ?? [];
  // 사업보고서의 남녀·부문별 값 — 아래 확인한 사실에 이미 적은 회사는 되풀이하지 않는다
  const staff = notes?.points.some((point) => /남성|여성|부문별|본부별/.test(point.title + point.text)) ? null : getStaffPayByCompany(company.id);
  const noteSources = [...(notes?.sources ?? [])];
  if (staff && !noteSources.some((source) => source.url === staff.dartUrl)) {
    noteSources.push({ label: `DART ${staff.fiscalYear} 사업보고서`, url: staff.dartUrl });
  }
  const benchmark = getIndustryBenchmark(company);
  // 업종 안 위치는 아래 '업종 연봉 순위'와 같은 순위로 적는다 — 종전 '상위 N%'는 자기 회사를 뺀 비율이라 20곳 중 2위가 '상위 5%'로 찍혔다(2026-12-25)
  const industryRank = getIndustryRanking(company)?.myRank;
  // 업종 평균 대비 신입 차이(%) — 반올림해 0 이면 '0% 낮은' 대신 '같은'(더 긴 말은 특정 폭에서 한 줄 늘어난다)
  const entryVsIndustryPercent = benchmark
    ? Math.round(((entryTotal - benchmark.averageEntry) / benchmark.averageEntry) * 100)
    : 0;
  const remotePolicy = REMOTE_LABEL[company.workLife.remoteWork.policy];
  const vacation = company.workLife.vacation;
  // 넷플릭스류 무제한 연차 센티널(999) — 숫자 그대로 노출 금지
  const unlimitedVacation = vacation.days >= 300;
  // 전 직급 인센티브 avgAmount 0 = 현금 연봉 중심 보상(쿠팡·넷플릭스·테슬라·아마존·당근 등)
  const noIncentive = !(
    (company.salary.entry.incentive.avgAmount || 0) +
    (company.salary.junior.incentive.avgAmount || 0) +
    (company.salary.senior.incentive.avgAmount || 0) +
    (company.salary.lead.incentive.avgAmount || 0) +
    // 공시 합계만 있는 임원은 성과급이 0 으로 담겨 있다 — '인센티브 없음'으로 세지 않는다
    (company.salary.executive.filedPeople || company.salary.executive.incentive.avgAmount || 0)
  );

  // 그 가운데 주식을 주는 회사(쿠팡·테슬라·아마존 — 감사보고서와 주주총회 자료, companyPay/below04.ts)에는 '전액 현금'이라고 쓰지 않는다. 맨 위 칸(CompanyDetailClient)과 같은 판정(2026-12-27)
  const paysStock = company.salary.entry.stock?.type === "RSU";

  // 성과급 지급률 보도가 없어 신입·시니어 평균을 0 으로 비워 둔 회사(SK바이오사이언스) — '평균 0만원 추정'도, '지급이 없었다'도 사실이 아니다
  const incentiveLeftOut =
    company.salary.entry.incentive.target > 0 &&
    company.salary.entry.incentive.avgAmount === 0 &&
    company.salary.senior.incentive.avgAmount === 0;

  // 직급별 세후 월급(만원) — 위 연봉표의 월 실수령 열과 같은 행·같은 엔진·같은 기준(본인 1명, 비과세 식대 월 20만원)
  const monthlyNet = (rank: "entry" | "junior" | "senior" | "lead") =>
    Math.round(calculateSalary2026(companySalaryTableRow(company, rank).total, 200_000, 1, 0).netPay / 10000).toLocaleString("ko-KR");

  // 섹션 번호 — 조건부 섹션(업종 평균)이 빠져도 결번 없이 이어지도록 카운터
  const ownGuide = companyOwnGuide(company);
  let sec = 0;

  return (
    <section
      data-msy-module="company-narrative"
      className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10"
      aria-label={`${koName} 상세 분석`}
    >
      <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-navy dark:text-canvas-50 mb-6">
        {koName} 연봉·복지 한눈에 보기
      </h2>

      <div className="prose prose-slate dark:prose-invert max-w-none space-y-5 text-[15px] leading-7 text-muted-blue dark:text-canvas-300">
        <p>
          <strong className="text-navy dark:text-canvas-50">{koName}</strong>{josaParticle(koName, "은/는")}{" "}
          <strong>{displayTierNarrative(company) ?? TIER_LABEL[company.tier]}</strong> 분류의{" "}
          <strong>{industryLabelKo(company.industry)}</strong>{officialEntry ? " 기업입니다. 신입 초임은" : " 기업입니다. 신입 영끌 추정 연봉은"}{" "}
          <strong>{formatSalaryKorean(officialEntry ?? entryTotal)}</strong>{officialEntry ? "(알리오 공시)이며, 시니어급은" : " 수준이며, 시니어급은"}{" "}
          <strong>{formatSalaryKorean(seniorTotal)}</strong>{officialEntry ? "으로 추정합니다." : "까지 올라갑니다."}
        </p>

        {otherNames.length > 0 && (
          <p className="text-sm text-faint-blue">
            참고로, {josa(koName, "은/는")} <strong>{otherNames.join(", ")}</strong> 등의
            이름·표기로도 검색됩니다.
          </p>
        )}

        <h3 className="text-lg font-black text-navy dark:text-canvas-50 !mt-8">
          {++sec}. {koName} 신입 vs 시니어 연봉 격차
        </h3>
        <p>
          {describeSalaryGrowth(company, officialEntry)}.{" "}
          {noIncentive && paysStock ? (
            // 종전 문장보다 짧다 — 아래가 광고다
            <>주식과 성과급은 이 추정에 넣지 않아, 기본급이 곧 영끌 연봉입니다.</>
          ) : noIncentive ? (
            <>
              보상 구조는 별도 인센티브 없이 전액 현금 연봉 중심으로 책정되는
              것으로 알려져 있어, 기본급 자체가 곧 영끌 연봉에 해당합니다.
            </>
          ) : publicPay ? (
            <>{`성과상여금은 ${publicPay.years[0][0]}년 1인 평균 ${formatManwonKorean(Math.round(publicPay.years[0][3] / 10))}입니다.`}</>
          ) : incentiveLeftOut ? (
            // 종전 문장의 낱말 폭 안에 들어가는 말(line-proof SAFE) — 광고 위 줄 수가 늘지 않는다
            <>인센티브는 지급률 보도가 없습니다.</>
          ) : !company.salary.entry.incentive.avgAmount && !company.salary.senior.incentive.avgAmount ? (
            <>인센티브는 신입과 시니어 모두 없는 것으로 추정합니다.</>
          ) : (
            <>
              인센티브는 신입 평균{" "}
              {formatManwonKorean(Math.round((company.salary.entry.incentive.avgAmount || 0) / 10000))},
              시니어 평균{" "}
              {formatManwonKorean(Math.round((company.salary.senior.incentive.avgAmount || 0) / 10000))}
              으로 추정됩니다.
            </>
          )}
        </p>

        {benchmark && (
          <>
            <h3 className="text-lg font-black text-navy dark:text-canvas-50 !mt-8">
              {++sec}. 같은 업종 평균 대비 위치
            </h3>
            <p>
              {industryLabelKo(company.industry)} 업종 내 {benchmark.sampleSize}개 회사 데이터 기준,{" "}
              {koName}의 {officialEntry ? "2년차 추정은" : "신입 평균은"} 업종 평균(
              {formatSalaryKorean(benchmark.averageEntry)}) 대비{" "}
              <strong>
                {entryVsIndustryPercent === 0
                  ? "같은"
                  : entryVsIndustryPercent > 0
                    ? `+${entryVsIndustryPercent}% 높은`
                    : `${-entryVsIndustryPercent}% 낮은`}
              </strong>{" "}
              수준이며, 업종 내 <strong>{industryRank}위</strong>입니다.
            </p>
          </>
        )}

        <h3 className="text-lg font-black text-navy dark:text-canvas-50 !mt-8">
          {++sec}. {koName} 워라밸·근무 환경
        </h3>
        <p>
          {describeWorkLife(company)}. 원격 근무 정책은{" "}
          <strong>{remotePolicy}</strong>
          이며,{" "}
          {unlimitedVacation ? (
            <>
              연차는 무제한(자율) 운영으로 알려져 있어 정해진 일수 없이 팀·개인
              자율에 맡겨집니다.
            </>
          ) : publicPay ? (
            <>{`${publicPay.years[0][0]}년 육아휴직은 ${publicBodyUse(company.id, publicPay).leavePeople.toLocaleString("ko-KR")}명이 썼습니다.`}</>
          ) : (
            <>
              {/* 회사별 부여 일수는 출처가 없어 법정 일수로 적는다(근로기준법 제60조: 1년 동안 80% 이상 출근하면 15일, 첫해는 한 달에 하루). 해외 본사 쪽에는 한국 법을 적지 않는다(2026-12-25) */}
              {company.isGlobal ? "연차는 나라마다 다르고" : "연차는 1년 뒤 15일 이상,"} 사용률은 약{" "}
              {vacation.usageRate}%로 추정합니다.
            </>
          )}
        </p>

        <h3 className="text-lg font-black text-navy dark:text-canvas-50 !mt-8">
          {++sec}. {koName} 직급별 연봉 — 사원·대리·과장·부장·임원
        </h3>
        <p>
          {koName}{officialEntry
            ? "의 직급별 연봉(영끌 기준)은 다음과 같이 추정합니다. 신입(공시)은"
            : hasOfficialEntry
            ? "의 직급별 연봉(영끌 기준)은 다음과 같이 추정합니다. 신입(추정)은"
            : "의 직급별 연봉(영끌 기준)은 다음과 같이 추정합니다. 신입(사원)은"}{" "}
          <strong>{formatSalaryKorean(officialEntry ?? entryTotal)}</strong>, 주니어(사원·대리,
          3~5년차)는 <strong>{formatSalaryKorean(juniorTotal)}</strong>, 시니어(과장·차장,
          6~10년차)는 <strong>{formatSalaryKorean(seniorTotal)}</strong>,
          리드(차장·부장, 11~15년차)는 <strong>{formatSalaryKorean(leadTotal)}</strong>
          {/* 쉼표부터 한 덩어리 글로 둔다 — 글 조각이 나뉘면 글자 사이 간격의 반올림이 달라져 한 폭에서 줄이 늘었다(2026-12-26 실측) */}
          {company.salary.executive.filedPeople ? ", 임원은 " : ", 임원급은 "}
          <strong>{formatSalaryKorean(executiveTotal)}</strong>
          {company.salary.executive.filedPeople ? "입니다." : " 수준에 도달합니다."}
        </p>

        <h3 className="text-lg font-black text-navy dark:text-canvas-50 !mt-8">
          {++sec}. {koName} 월급 실수령액 — 직급별
        </h3>
        <p>
          {koName} 월급은 직급별로 다음과 같이 환산됩니다(세후, 연봉 ÷ 12). 신입{" "}
          <strong>약 {monthlyNet("entry")}만원</strong>, 주니어{" "}
          <strong>약 {monthlyNet("junior")}만원</strong>, 시니어{" "}
          <strong>약 {monthlyNet("senior")}만원</strong>, 리드{" "}
          <strong>약 {monthlyNet("lead")}만원</strong> 수준입니다. 본인 조건의 금액은{" "}
          <Link
            href={`/salary/${salaryPageWon}`}
            className="text-electric font-bold underline-offset-2 hover:underline"
          >
            연봉 {formatManwonKorean(Math.round(salaryPageWon / 10000))} 실수령액 페이지
          </Link>
          에서 확인할 수 있습니다.
        </p>

        {notes && (
          <>
            <h3 className="text-lg font-black text-navy dark:text-canvas-50 !mt-8">
              {++sec}. {koName} 급여 — 보도와 공시로 확인한 것
            </h3>
            {notes.points.map((point) => (
              <p key={point.title} className="!mt-3">
                <strong className="text-navy dark:text-canvas-50">{point.title}</strong> — {point.text}
              </p>
            ))}
            {staff && (
              <p className="!mt-3">
                <strong className="text-navy dark:text-canvas-50">남녀·부문별 평균 급여</strong> — {staffPaySentences(koName, staff).join(" ")}
              </p>
            )}
            <p className="!mt-3 text-xs leading-6 text-faint-blue">
              확인 {notes.checkedOn} · 출처:{" "}
              {noteSources.map((source, i) => (
                <span key={source.url}>
                  {i > 0 && " · "}
                  <a href={source.url} target="_blank" rel="nofollow noopener noreferrer" className="underline underline-offset-2">
                    {source.label}
                  </a>
                </span>
              ))}
            </p>
          </>
        )}

        {/* 확인한 사실이 있는 회사는 위에서 한 문단으로 끝낸다 — 표까지 넣으면 아래 광고가 내려간다 */}
        {staff && !notes && (
          <>
            <h3 className="text-lg font-black text-navy dark:text-canvas-50 !mt-8">
              {++sec}. {koName} 남녀·부문별 평균 급여
            </h3>
            <div className="not-prose space-y-3">
              <StaffPayTable companyName={koName} staff={staff} openRows={6} />
            </div>
          </>
        )}

        <h3 className="text-lg font-black text-navy dark:text-canvas-50 !mt-8">
          {++sec}. 다음에 확인할 것
        </h3>
        <ul className="list-disc pl-5 space-y-1">
          <li>
            <Link href="/salary-db" className="text-electric hover:underline">
              ← 회사별 연봉 DB 전체 보기
            </Link>
          </li>
          <li>
            {/* 이 회사나 같은 업종을 다룬 글이 있으면 그 글로 (없으면 이직 통계 글) */}
            <Link href={`/guides/${ownGuide.slug}`} className="text-electric hover:underline">
              {ownGuide.label}
            </Link>
          </li>
          <li>
            <Link href="/guides/year-end-tax-2026" className="text-electric hover:underline">
              연말정산 가이드
            </Link>
          </li>
          <li>
            <Link href="/tools/real-estate/dsr" className="text-electric hover:underline">
              DSR 계산기 — 본인 연봉 기준 대출 한도 확인
            </Link>
          </li>
        </ul>
      </div>
    </section>
  );
}
