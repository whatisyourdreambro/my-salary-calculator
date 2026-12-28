// src/components/CompanyCareerLevels.tsx
//
// 회사 페이지 — CL(Career Level) 세부 직급별 연봉표.
// 삼성전자처럼 CL1-1, CL1-2, CL2(2년 단위) 같은 세부 단계 체계가 있는
// 회사에서만 렌더링됨. careerLevels 데이터가 없으면 컴포넌트가 null 반환.
//
// SEO: server component + 직급 라벨·연봉 수치 모두 본문 텍스트.
//      "삼성전자 CL2 대리 연봉" 같은 long-tail 키워드 자연 매칭.
//
// ⚠️ 안내문·출처 박스는 회사별 분기 — 삼성전자 전용 내용(CL 정의·임금협약·OPI/TAI)이
//    다른 회사 페이지에 노출되지 않도록 company.id 로 분기한다.

import { formatManwonShort } from "@/lib/manwonFormat";
import { getPublicPay } from "@/data/publicPay";
import { josa } from "@/lib/josa";
import { Fragment, type CSSProperties } from "react";
import type { CompanyProfile } from "@/types/company";
import { vars } from "@/components/motion/RowBar";
import "../app/salary-db/looks.css";

interface Props {
  company: CompanyProfile;
}

/** 줄 아래 가는 막대 — 전체 길이가 영끌(평균), 진한 부분이 계약연봉이다. 칸의 아래 여백에 얹혀 줄 높이는 그대로다(2026-12-27) */
function StepBar({ base, total, top, className }: { base?: number; total?: number; top: number; className: string }) {
  if (!total) return null;
  return (
    <span className={`ms-line-bar ${className}`} style={{ ...vars(total / top), "--part": `${Math.round((Math.min(base ?? total, total) / total) * 100)}%` } as CSSProperties}>
      <i data-ms-run="" />
    </span>
  );
}

export default function CompanyCareerLevels({ company }: Props) {
  if (!company.careerLevels || company.careerLevels.length === 0) return null;

  const fmt = formatManwonShort; // "14,600만원" 대신 "1.46억원"
  const isSamsung = company.id === "samsung-electronics";
  const isHynix = company.id === "sk-hynix";
  // LH·국민연금공단·한국수자원공사·인천국제공항공사·한국가스공사 — 보수규정과 알리오 공시를 그대로 옮긴 표라 '추정치'·'공식 발표 수치가 아님'은
  // 사실이 아니다. 두 안내문 모두 종전보다 짧다(광고 위)
  const officialTable = getPublicPay(company.id) !== null;
  // 회사가 직급별 평균을 직접 공시한 표(은행연합회 지배구조공시, 하나·신한·국민·우리은행) — '추정치'나 '회사 공식 발표 수치가 아님'은 사실이 아니다.
  // 아래 두 안내문은 종전 문장보다 짧다(광고 위).
  const disclosureUrl = company.careerLevels.every((g) => g.sourceUrl) ? company.careerLevels[0].sourceUrl : undefined;

  // 산정 기준 괴리 감지 — 상단 요약(신입 영끌: 기본급+평균 인센티브 추정)과
  // 이 표의 신입 단계(보도·공시 초봉 기준)가 모두 10% 넘게 다르면 기준 차이를 명시.
  // 신입 줄이 여럿이면(삼성전자 CL1 고졸·CL2 대졸) 하나라도 맞으면 된다 — 2026-12-25 에 두 값을 맞춘
  // 삼성전자·SK하이닉스는 이 안내가 나오지 않는다.
  // 수치는 그대로 두고 라벨만 붙인다 — 랭킹·비교에는 요약 기준값 하나만 쓰인다.
  const entryTotalWon =
    company.salary.entry.base + (company.salary.entry.incentive.avgAmount || 0);
  const entryStepTotals = company.careerLevels
    .flatMap((g) => g.steps)
    .flatMap((s) => (typeof s.totalManwon === "number" && s.description?.includes("신입") ? [s.totalManwon * 10000] : []));
  const hasBasisGap =
    // 공시를 옮긴 공공기관은 맨 위 칸도 공시 초임이라 표의 신입 줄과 같다
    !officialTable &&
    entryTotalWon > 0 &&
    entryStepTotals.length > 0 &&
    entryStepTotals.every((total) => Math.abs(total - entryTotalWon) / entryTotalWon > 0.1);

  // 휴대폰에서 직급 이름을 접어 영끌 금액 열이 화면 안에 들어오게 한다. 설명이 아주 긴 표(국민연금공단)는
  // 표가 좁아지면 설명 줄이 크게 늘어 아래 광고를 밀므로 종전처럼 이름을 한 줄로 둔다(2026-12-25 실측).
  const notesLength = company.careerLevels
    .flatMap((g) => g.steps)
    .reduce((sum, s) => sum + (s.description?.length ?? 0), 0);
  const labelWrap = notesLength > 1000 ? "whitespace-nowrap" : "break-keep sm:whitespace-nowrap";

  // 현대자동차의 사무·연구직 칸은 회사 지속가능성보고서에 실린 평균이라 '추정치·공식 수치 아님'이 틀린 말이 된다(2026-12-25)
  const isHyundai = company.id === "hyundai";

  // 막대의 잣대 — 계약연봉이 있는 단계 가운데 가장 큰 영끌. 합계만 있는 임원은 몇 배씩 커서 끝까지 찬 막대로 둔다
  const steps = company.careerLevels.flatMap((group) => group.steps);
  const barTop = Math.max(...(steps.some((s) => s.baseManwon) ? steps.filter((s) => s.baseManwon) : steps).map((s) => s.totalManwon ?? 0), 1);

  return (
    <section className="page-width py-12" aria-labelledby="career-levels-heading">
      <div className="mb-8 max-w-3xl">
        <p className="text-sm font-bold uppercase tracking-wider text-primary mb-2">
          직급별 세부 연봉 — Career Level
        </p>
        <h2
          id="career-levels-heading"
          className="text-3xl sm:text-4xl font-black tracking-tight mb-4"
        >
          {company.name.ko}{" "}
          {/* '(2026)'은 2026년 자료인 삼성전자·SK하이닉스만 — 타사 표는 2019~2025년 보도·공시 기준이 섞여 있어
              연도 대신 '(공개 자료)'. 같은 폭이라 제목 줄 수·아래 Display2Ad 위치 불변 (COMP-07, 2026-09-25 실측) */}
          {isSamsung || isHynix ? "CL 직급별 연봉 (2026)" : "직급별 세부 연봉 (공개 자료)"}
        </h2>
        {officialTable ? (
          <p className="text-base text-faint leading-relaxed">
            {`${company.name.ko}의 직급별 연봉표입니다. 보수규정과 알리오 공시에 적힌 금액을 그대로 옮겼습니다. 계약연봉은 성과급과 수당을 뺀 기본급입니다.`}
          </p>
        ) : isSamsung ? (
          <p className="text-base text-faint leading-relaxed">
            {company.name.ko}의 Career Level(CL) 체계 — <strong>CL1(고졸·전문대졸)</strong>{" "}
            / <strong>CL2(대졸 사원·대리)</strong> / <strong>CL3(과장·차장)</strong> /{" "}
            <strong>CL4(부장·수석)</strong> 4단계로 나뉩니다.{" "}
            <strong>샐러리캡(Salary Cap)</strong>은 같은 CL에서 받을 수 있는 base(계약) 연봉 상한선으로, 진급 없이는 캡을
            넘을 수 없습니다.
          </p>
        ) : isHynix ? (
          <p className="text-base text-faint leading-relaxed">
            {company.name.ko}의 기술사무직 직급 체계 — <strong>CL2(사원)</strong> /{" "}
            <strong>CL3(대리)</strong> / <strong>CL4(과장·차장)</strong> /{" "}
            <strong>CL5(부장)</strong> 4단계로 나뉘며, 사내 호칭은 직급과 무관하게{" "}
            <strong>TL(Technical Leader)</strong>로 통일되어 있습니다.
            영끌(평균)은 base(계약 연봉)에 <strong>PS(초과이익분배금)</strong> 등
            성과급의 최근 3년 지급 평균을 더한 추정치로, 해마다 변동이 큽니다.
          </p>
        ) : disclosureUrl ? (
          <p className="text-base text-faint leading-relaxed">
            {`${josa(company.name.ko, "이/가")} 은행연합회에 공시한 2025년 직급별 평균 보수입니다. 성과급이 들어 있고 계약 연봉은 따로 공시하지 않습니다.`}
          </p>
        ) : (
          <p className="text-base text-faint leading-relaxed">
            {company.name.ko}의 직급별 세부 연봉표입니다. 직급 체계와 호칭,
            연차별 인상 구조는 회사마다 다르며, 아래 표는 공개 자료·보도값을
            기반으로 정리한 직급별 base(계약 연봉)와 영끌(평균 총보상)
            {isHyundai ? " 금액입니다." : " 추정치입니다."}
          </p>
        )}
        {hasBasisGap && (
          <p className="mt-3 rounded-xl bg-electric-5 border border-electric/20 px-4 py-3 text-sm text-muted-blue leading-relaxed">
            <strong className="text-electric">산정 기준 안내</strong> — 페이지
            상단 요약의 신입 영끌은 <strong>기본급+평균 인센티브(본 DB 추정)</strong>{" "}
            기준이고, 아래 직급별 표의 신입 수치는{" "}
            <strong>보도·공시 초봉</strong> 기준이라 두 값이 다를 수 있습니다.
            전국·업종 순위와 회사 비교에는 상단 요약 기준값 하나만 사용합니다.
          </p>
        )}
      </div>

      <div className="space-y-6">
        {company.careerLevels.map((group) => (
          <article
            key={group.group}
            className="rounded-2xl border border-canvas-deep firm-canvas-40 p-6 sm:p-8"
          >
            <header className="mb-5 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
              <div>
                <h3 className="text-xl sm:text-2xl font-black tracking-tight mb-2">
                  {group.group}
                </h3>
                {group.promotionNote && (
                  <p className="text-sm text-faint leading-relaxed max-w-2xl">
                    {group.promotionNote}
                  </p>
                )}
              </div>
              {typeof group.salaryCapManwon === "number" && (
                <div className="inline-flex items-center gap-2 rounded-full bg-electric/10 px-4 py-2 text-sm font-bold text-electric self-start whitespace-nowrap">
                  <span className="text-xs uppercase tracking-wider opacity-70">
                    샐러리캡
                  </span>
                  <span>base {fmt(group.salaryCapManwon)}</span>
                </div>
              )}
            </header>

            <div className="ms-bars overflow-x-auto -mx-6 firm-mx-8 px-6 sm:px-8">
              <table data-ms-still="" className="ms-tight-table w-full text-sm border-collapse">
                <thead>
                  <tr className="border-b border-canvas-deep text-left">
                    <th className="whitespace-nowrap py-3 pl-2 pr-2 font-bold text-faint text-xs uppercase tracking-wider sm:px-4">
                      직급·연차
                    </th>
                    <th className="whitespace-nowrap py-3 px-2 font-bold text-faint text-xs uppercase tracking-wider text-right sm:px-4">
                      계약연봉
                    </th>
                    <th className="whitespace-nowrap py-3 px-2 font-bold text-faint text-xs uppercase tracking-wider text-right sm:px-4">
                      영끌(평균)
                    </th>
                    <th className="py-3 font-bold text-faint text-xs uppercase tracking-wider hidden md:table-cell">
                      설명
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {group.steps.map((step) => {
                    // 아래에 설명 줄이 붙는 좁은 화면에서는 금액과 설명이 한 묶음으로 보이게 아래 여백을 줄이고 줄을 긋지 않는다
                    const pad = step.description ? "border-b-0 pt-3 pb-1 md:border-b md:pb-3" : "py-3";
                    return (
                    <Fragment key={step.label}>
                    <tr
                      data-ms-scene=""
                      className={`border-canvas-deep/60 align-top md:border-b md:last:border-0${step.description ? "" : " border-b last:border-0"}`}
                    >
                      <td className={`relative ${pad} px-2 font-bold sm:px-4 sm:whitespace-nowrap`}>
                        <StepBar base={step.baseManwon} total={step.totalManwon} top={barTop} className={step.description ? "hidden md:block" : ""} />
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={labelWrap}>{step.label}</span>
                          {step.isCapReached && (
                            <span className="inline-flex items-center rounded-full firm-orange-500-15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-orange-800 dark:text-orange-300">
                              CAP
                            </span>
                          )}
                        </div>
                      </td>
                      <td className={`whitespace-nowrap ${pad} px-2 text-right tabular-nums font-semibold sm:px-4`}>
                        {typeof step.baseManwon === "number" ? fmt(step.baseManwon) : "—"}
                      </td>
                      <td className={`whitespace-nowrap ${pad} px-2 text-right tabular-nums font-bold text-primary sm:px-4`}>
                        {step.totalManwon ? fmt(step.totalManwon) : "—"}
                      </td>
                      <td className="py-3 text-xs text-faint hidden md:table-cell leading-relaxed">
                        {step.description}
                      </td>
                    </tr>
                    {/* 휴대폰·좁은 화면: 설명은 금액 줄 아래에 표 너비로 — 첫 열에 넣으면 영끌 금액이 화면 밖으로 밀리거나 표가 아주 길어진다(2026-12-25) */}
                    {step.description && (
                      <tr data-ms-scene="" className="border-b border-canvas-deep/60 last:border-0 md:hidden">
                        <td colSpan={3} className="relative px-2 pt-0 pb-3 text-xs text-faint leading-snug sm:px-4">
                          <StepBar base={step.baseManwon} total={step.totalManwon} top={barTop} className="" />
                          {step.description}
                        </td>
                      </tr>
                    )}
                    </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </article>
        ))}
      </div>

      <aside className="mt-8 space-y-4">
        {/* 삼성전자 전용 — 2026 임금협약 타결 보도 박스 (2026-05-27 조합원 투표 가결로 타결, 타사 노출 금지).
            공개 출처만(2026-10-08): 아주경제 2026-05-21 https://www.ajunews.com/view/20260521081655279 — 광고 위라 문구는 1,123폭 실측 같은 높이 이하 */}
        {isSamsung && (
        <div className="rounded-xl border-2 border-primary/30 bg-primary/5 p-5 text-sm leading-relaxed">
          <p className="font-black text-foreground mb-3">
            2026년 임금협약 타결 보도 — 핵심 변경사항
          </p>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <p className="font-bold mb-1 text-primary">샐러리캡 전면 상향</p>
              <ul className="space-y-0.5 text-xs">
                <li>• CL2: <strong>0.76억 → 0.80억</strong></li>
                <li>• CL3: <strong>1.03억 → 1.10억</strong></li>
                <li>• CL4: <strong>(개발 1.22억 / 비개발 1.20억) → 통합 1.30억</strong></li>
              </ul>
            </div>
            <div>
              <p className="font-bold mb-1 text-primary">임금인상률</p>
              <ul className="space-y-0.5 text-xs">
                <li>• 기준인상률(Base-up): <strong>4.1%</strong></li>
                <li>• 성과인상률 평균: <strong>2.1%</strong> (CL·고과 차등)</li>
                <li>• 합산: <strong>약 6.2%</strong></li>
              </ul>
            </div>
            <div>
              <p className="font-bold mb-1 text-primary">자녀출산경조금 상향</p>
              <ul className="space-y-0.5 text-xs">
                <li>• 첫째: 30만 → <strong>100만원</strong></li>
                <li>• 둘째: 50만 → <strong>200만원</strong></li>
                <li>• 셋째 이상: 100만 → <strong>500만원</strong></li>
              </ul>
            </div>
            <div>
              <p className="font-bold mb-1 text-primary">기타 신규 항목</p>
              <ul className="space-y-0.5 text-xs">
                <li>• 사내 주택대부 제도 신설(무주택 조합원)</li>
                <li>• 변형교대 휴일근무 보상(통상시급 4시간분 추가)</li>
              </ul>
            </div>
          </div>
        </div>
        )}

        {/* 데이터 출처·주의사항 — 회사별 보상 구조(OPI/TAI vs PS 등)에 맞춰 분기 */}
        <div className="rounded-xl border border-canvas-deep firm-canvas-20 p-5 text-xs leading-relaxed text-faint">
          <p className="font-bold text-foreground mb-2">📌 데이터 출처·주의사항</p>
          {officialTable ? (
            <ul className="space-y-1 list-disc list-inside">
              <li>금액은 보수규정과 알리오 공시의 <strong>원문 값</strong>입니다.</li>
              <li><strong>영끌(평균)</strong>은 공시된 초임·평균보수·임원연봉입니다.</li>
              <li>실제 연봉은 직무·고과·성과·연차별 호봉에 따라 차이 가능.</li>
            </ul>
          ) : isSamsung ? (
            <ul className="space-y-1 list-disc list-inside">
              <li>
                <strong>샐러리캡 수치</strong>는 아주경제 2026-05-21 보도 기준.
              </li>
              <li>
                <strong>base(계약 연봉)</strong>는 회사와 체결한 연 단위 기본
                급여, <strong>영끌(평균)</strong>은 base + 평균 OPI(연봉의 25~50%)
                + TAI(월 기본급의 100% × 2회) 합산 추정치.
              </li>
              {/* 종전 '±30% 변동'·'±15% 차이'는 근거가 없어 뺐다(2026-12-25). DS OPI 2023년분 0%·2024년분 14%·2025년분 47% — 뉴시스 2025-01-17 https://www.newsis.com/view/NISX20250117_0003036286 · 아시아경제 2026-01-16 https://www.asiae.co.kr/en/article/2026011615432590212 */}
              <li>
                반도체 사이클·사업부 흑/적자에 따라 OPI 변동 — 다운사이클
                시 OPI 0% 지급 사례 있음(DS 사업부 2023년분).
              </li>
              <li>
                실제 연봉은 사업부·직무·고과·성과·연차에 따라 차이
                가능. 보도값(머니투데이·아주경제·잡코리아 등)으로 보강.
              </li>
            </ul>
          ) : isHynix ? (
            <ul className="space-y-1 list-disc list-inside">
              <li>
                직급별 연봉은 보도된 초임과 <strong>공시 평균에 맞춘
                추정치</strong>이며, 회사 공식 발표 수치가 아님.
              </li>
              <li>
                <strong>base(계약 연봉)</strong>는 회사와 체결한 연 단위 기본
                급여, <strong>영끌(평균)</strong>은 base + PS(초과이익분배금,
                영업이익의 10% 재원) 등 성과급 합산 추정치.
              </li>
              <li>
                PS는 반도체 사이클·영업이익에 따라 변동 폭이 커서 연도별 영끌
                차이가 큼.
              </li>
              {/* 출처 없는 셀러리캡 추정치·CAP 표시를 지워(N2-data-07 2번, 2026-11-18) 그 설명 문장도 뺐다 — 더 짧은 항목 */}
              <li>
                실제 연봉은 직무·고과·성과·연차별 호봉에 따라 차이 가능.
              </li>
            </ul>
          ) : disclosureUrl ? (
            <ul className="space-y-1 list-disc list-inside">
              <li>
                직급별 금액은{" "}
                <a href={disclosureUrl} target="_blank" rel="nofollow noopener noreferrer" className="underline underline-offset-2">
                  은행연합회 지배구조공시
                </a>
                (2025년 연차보고서)의 평균입니다.
              </li>
              <li>
                <strong>영끌(평균)</strong>은 성과급을 포함한 1년 보수입니다.
              </li>
              <li>
                실제 연봉은 직무·고과·성과·연차별 호봉에 따라 차이 가능.
              </li>
            </ul>
          ) : (
            <ul className="space-y-1 list-disc list-inside">
              {isHyundai ? (
                <li>
                  사무·연구직은 <strong>회사 보고서의 2025년 평균</strong>,
                  생산직은 2023년 보도값.
                </li>
              ) : (
                <li>
                  직급별 연봉은 공개 자료·보도값 기반 <strong>추정치</strong>이며,
                  회사 공식 발표 수치가 아님.
                </li>
              )}
              <li>
                <strong>base(계약 연봉)</strong>는 회사와 체결한 연 단위 기본
                급여, <strong>영끌(평균)</strong>은 base + 평균 성과급·수당 합산
                {isHyundai ? " 금액." : " 추정치."}
              </li>
              <li>
                실제 연봉은 직무·고과·성과·연차별 호봉에 따라 차이 가능.
              </li>
            </ul>
          )}
        </div>
      </aside>
    </section>
  );
}
