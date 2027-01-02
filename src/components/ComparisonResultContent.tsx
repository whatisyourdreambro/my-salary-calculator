// /company/compare/[slug] — 두 회사를 한 카드 안에서 맞대결로 보여 준다 (2026-12-27). 서버 컴포넌트.
// 종전에는 회사 카드가 따로 떨어져 있어 휴대폰에서 두 숫자를 한 화면에 볼 수 없었고, 방사형 차트(recharts, 100KB)는 금액을 적지 않았다.
// 항목은 그 차트와 같은 다섯 가지다. 큰 쪽이 파란 막대이고, 막대는 가운데에서 바깥으로 달린다(data-ms-scene, layout 의 Scenes).
import type { CSSProperties } from "react";
import { ArrowLeft, Crown, Trophy } from "lucide-react";
import Link from "@/components/AppLink";
import Art from "@/components/art/Art";
import { companyArt } from "@/lib/art/pick";
import { vars } from "@/components/motion/RowBar";
import { companies, type CompanyProfile } from "@/lib/companyData";
import { formatManwonKorean } from "@/lib/manwonFormat";
import "../app/salary-db/looks.css";

/** 연차별 연봉 곡선의 마지막 해 ÷ 첫해. 자료가 모자라면 null — 그 항목을 빼고 그린다 */
function growth(c: CompanyProfile): { times: number; year: number } | null {
  const points = c.salaryGrowth;
  if (!points || points.length < 2 || points[0].salary <= 0) return null;
  const last = points[points.length - 1];
  return { times: last.salary / points[0].salary, year: last.year };
}

interface Row {
  label: string;
  a: number;
  b: number;
  text: (value: number) => string;
}

export default function ComparisonResultContent({ slug }: { slug: string }) {
  const [idA, idB] = slug.split("-vs-");
  const companyA = companies.find((c) => c.id === idA);
  const companyB = companies.find((c) => c.id === idB);

  if (!companyA || !companyB) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">비교할 기업을 찾을 수 없습니다.</h1>
          <Link href="/company/compare" className="text-primary hover:underline">
            다시 선택하기
          </Link>
        </div>
      </div>
    );
  }

  const [growthA, growthB] = [growth(companyA), growth(companyB)];
  const rows: Row[] = [
    { label: "평균 연봉", a: companyA.averageSalary, b: companyB.averageSalary, text: formatManwonKorean },
    { label: "신입 초봉", a: companyA.entryLevelSalary, b: companyB.entryLevelSalary, text: formatManwonKorean },
    { label: "임원 연봉", a: companyA.executiveSalary, b: companyB.executiveSalary, text: formatManwonKorean },
    { label: "직원 수", a: companyA.employees, b: companyB.employees, text: (n) => `${n.toLocaleString("ko-KR")}명` },
    ...(growthA && growthB && growthA.year === growthB.year
      ? [{ label: `${growthA.year}년차 연봉이 첫해의 몇 배`, a: growthA.times, b: growthB.times, text: (n: number) => `${n.toFixed(1)}배` }]
      : []),
  ];
  const winner = companyA.averageSalary > companyB.averageSalary ? companyA : companyB;

  return (
    <div className="min-h-screen pt-24 pb-12">
      <div className="page-width">
        <Link href="/company/compare" className="-mt-2 inline-flex min-h-11 items-center text-muted-foreground hover:text-primary transition-colors">
          <ArrowLeft className="w-4 h-4 mr-2" />
          다른 기업 비교하기
        </Link>

        <div className="mb-6 text-center">
          <h1 className="text-3xl md:text-5xl font-black mb-2">
            {companyA.name} <span className="text-muted-foreground text-2xl align-middle mx-2">VS</span> {companyB.name}
          </h1>
          <p className="break-keep text-sm text-muted-foreground sm:text-base">
            평균 연봉은 2025년 사업보고서 값이고, 나머지는 추정치입니다.
          </p>
        </div>

        <div className="mx-auto max-w-3xl rounded-3xl border border-border bg-card p-5 shadow-card sm:p-8">
          <h3 className="text-center text-base font-bold text-muted-foreground">종합 능력치 비교</h3>
          <div data-ms-scene="load" className="mt-3 grid grid-cols-2 gap-3 text-center">
            {[companyA, companyB].map((c) => (
              <div key={c.id} className="relative">
                <span className="relative mx-auto block h-14 w-14" aria-hidden="true">
                  {/* 하는 일의 그림 — 종전 첫 글자 칸(56px)과 같은 자리 */}
                  <Art name={companyArt(c)} big className="h-14 w-14" />
                  {c === winner && (
                    <span data-ms-late="" style={{ "--ms-late": "1100ms" } as CSSProperties} className="absolute -right-3 -top-3 text-amber-500">
                      <Crown className="h-7 w-7 rotate-12" fill="currentColor" strokeWidth={1.5} />
                    </span>
                  )}
                </span>
                <h2 className="mt-2 text-lg font-bold">{c.name}</h2>
              </div>
            ))}
          </div>

          {/* 넓은 화면은 두 칸씩 세 줄(마지막 칸이 연봉 킹), 휴대폰은 한 줄씩 */}
          <dl className="mt-4 grid gap-y-3.5 lg:grid-cols-2 lg:gap-x-8">
            {rows.map((row, i) => {
              const top = Math.max(row.a, row.b);
              return (
                <div key={row.label} data-ms-scene="load" style={{ "--ms-i": i + 1 } as CSSProperties}>
                  <dt className="text-center text-[13px] font-semibold text-muted-foreground">{row.label}</dt>
                  <dd className="ms-big-small mt-1 grid grid-cols-2 gap-[3px] text-center text-lg font-bold tabular-nums sm:text-xl">
                    {[row.a, row.b].map((value, side) => (
                      <span key={side} className={`relative isolate whitespace-nowrap py-2 ${value === top ? "text-link" : "text-muted-foreground"}`}>
                        <span className={`ms-race firm-inset-y-0 ${side ? "left-0" : "right-0"}${value === top ? "" : " ms-quiet"}`} style={vars(value / top)}>
                          <i data-ms-run={side ? "" : "left"} />
                        </span>
                        {row.text(value)}
                      </span>
                    ))}
                  </dd>
                </div>
              );
            })}
          </dl>

          {/* 평균 연봉이 높은 쪽 */}
          <div data-ms-scene="" className="mt-6 flex items-center justify-center gap-3 rounded-2xl bg-accent px-4 py-4 lg:-mt-[66px] firm-ml-calc-50-1rem lg:h-[66px]">
            <span data-ms-late=""><Trophy className="h-9 w-9 text-amber-500" aria-hidden="true" /></span>
            <div>
              <h3 className="text-sm font-bold text-link">연봉 킹</h3>
              <p className="text-xl font-black leading-6">{winner.name}</p>
              <p className="text-[13px] text-muted-foreground">평균 연봉이 더 높습니다.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
