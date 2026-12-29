// /career-stages-2026 의 마지막 광고 아래 — 남녀, 회사 크기·근속별 월급, 가구 순자산, 나이대별로 이어 볼 쪽, 출처.
import Link from "@/components/AppLink";
import StatTable from "@/components/wage/StatTable";
import WageSource, { MODS_SOURCE, SourceLink } from "@/components/wage/WageSource";
import { NET_WORTH_BY_AGE, NET_WORTH_SURVEY_LABEL } from "@/data/netWorthData";
import { AGES_2025, MONTHLY_SERVICE_2024, MONTHLY_SIZE_AGES_2024, SEX_MEANS_2025 } from "@/data/officialWageGroups.generated";
import { OFFICIAL_WAGE_STATS } from "@/data/officialWageStats";
import { formatManwonKorean as won } from "@/lib/manwonFormat";

const h2 = "text-xl font-black text-navy";
const lead = "mt-2 text-sm leading-7 text-muted-blue";
const link = "font-bold text-electric underline underline-offset-4";

/** 나이대별로 이어 볼 쪽 — 있는 쪽만 */
const NEXT: [age: string, items: [label: string, href: string][]][] = [
  ["20대", [["중소기업 취업자 소득세 감면", "/calc/smb-income-tax-break"], ["신입 초봉", "/new-employee-salary-2026"]]],
  ["30대", [["연봉 인상률 계산", "/salary-raise-2026"], ["자녀 공제", "/calc/child-deduction"]]],
  ["40대", [["연금저축·IRP 세액공제", "/tools/finance/irp"], ["대기업 연봉 순위", "/salary-db/ranking"]]],
  ["50대 이후", [["국민연금 예상액", "/national-pension-estimate-2026"], ["퇴직금과 퇴직연금 비교", "/calc/severance-vs-pension"]]],
];

export default function AgePayDetails() {
  return (
    <div data-msy-module="age-pay-details" className="space-y-12">
      <section aria-labelledby="age-sex">
        <h2 id="age-sex" className={h2}>{`남자·여자 나이별 평균 연봉 (${OFFICIAL_WAGE_STATS.year}년 귀속)`}</h2>
        <StatTable
          className="mt-4"
          caption={`남녀 나이별 평균 총급여(국세청 ${OFFICIAL_WAGE_STATS.year}년 귀속)`}
          head={["나이", "남자", "여자"]}
          rows={[...AGES_2025.map(([label, , , men, women]) => [label, won(men), won(women)]), ["전체", won(SEX_MEANS_2025.men), won(SEX_MEANS_2025.women)]]}
          strongRow={AGES_2025.length}
          bars={[...AGES_2025.map((row) => row[3]), SEX_MEANS_2025.men].map((men) => men / Math.max(...AGES_2025.map((row) => row[3])))}
          ages={AGES_2025.map(([label]) => `${label[0]}0`)}
        />
      </section>

      <section aria-labelledby="size-age">
        <h2 id="size-age" className={h2}>대기업·중소기업 나이별 월급 (2024년 12월)</h2>
        <p className={lead}>세전 한 달 보수입니다. 중견기업은 따로 나누지 않고 중소기업 기준을 넘으면 대기업에 들어갑니다. 공공기관·학교 같은 비영리기업은 이 표에 없습니다. 단위는 만원입니다.</p>
        <StatTable
          className="mt-4"
          caption="기업 크기와 나이별 평균·중위 월 보수, 만원(국가데이터처 2024년 12월)"
          head={["나이", "대기업 평균", "대기업 중위", "중소 평균", "중소 중위"]}
          rows={MONTHLY_SIZE_AGES_2024}
          bars={MONTHLY_SIZE_AGES_2024.map(([, large]) => large / Math.max(...MONTHLY_SIZE_AGES_2024.map((row) => row[1])))}
          ages={MONTHLY_SIZE_AGES_2024.map(([label]) => (/^\d/.test(label) ? `${label[0]}0` : undefined))}
        />
      </section>

      <section aria-labelledby="service-years">
        <h2 id="service-years" className={h2}>근속 연차별 평균 월급 (2024년 12월)</h2>
        <p className={lead}>지금 회사에서 일한 기간으로 나눈 평균입니다. 다른 회사에서 일한 경력은 세지 않습니다.</p>
        <StatTable
          className="mt-4"
          caption="근속 기간별 평균 월 보수(국가데이터처 2024년 12월)"
          head={["근속", "전체", "대기업", "중소기업"]}
          rows={MONTHLY_SERVICE_2024.map(([years, mean, , large, , small]) => [years, won(mean), won(large), won(small)])}
          bars={MONTHLY_SERVICE_2024.map(([, mean]) => mean / Math.max(...MONTHLY_SERVICE_2024.map((row) => row[1])))}
        />
      </section>

      <section aria-labelledby="net-worth-age">
        <h2 id="net-worth-age" className={h2}>나이별 가구 평균 순자산 (2026년 3월)</h2>
        <p className={lead}>집을 포함한 자산에서 빚을 뺀 금액이고, 한 사람이 아니라 가구 기준입니다. 자산이 많은 일부 가구가 평균을 끌어올립니다.</p>
        <StatTable
          className="mt-4"
          caption={`가구주 나이별 평균 순자산(${NET_WORTH_SURVEY_LABEL})`}
          head={["가구주 나이", "평균 순자산"]}
          rows={NET_WORTH_BY_AGE.map(({ label, avgManwon }) => [label, won(avgManwon)])}
          bars={NET_WORTH_BY_AGE.map(({ avgManwon }) => avgManwon / Math.max(...NET_WORTH_BY_AGE.map((row) => row.avgManwon)))}
          ages={["20 30", "40", "50", "60 70"]}
        />
      </section>

      <section aria-labelledby="age-next">
        <h2 id="age-next" className={h2}>나이대별로 이어서 볼 것</h2>
        <ul className="mt-3 space-y-2 text-sm leading-7">
          {NEXT.map(([age, items]) => (
            <li key={age}>
              <strong className="mr-2 text-navy">{age}</strong>
              {items.map(([label, href], i) => (
                <span key={href}>{i > 0 && " · "}<Link href={href} className={link}>{label}</Link></span>
              ))}
            </li>
          ))}
          <li><strong className="mr-2 text-navy">모두</strong><Link href="/fun/rank" className={link}>상위 1%~100% 연봉 백분위표</Link>{" · "}<Link href="/region" className={link}>지역별 평균 연봉</Link>{" · "}<Link href="/guides/career-change-mid-level" className={link}>직급별 연봉</Link>{" · "}<Link href="/guides/big-corp-vs-mid-2026" className={link}>대기업·중소기업 평균 연봉</Link></li>
        </ul>
      </section>

      <WageSource>
        <p>월급 통계 출처: <SourceLink href={MODS_SOURCE.href}>{MODS_SOURCE.name}</SourceLink>. 다음 발표는 2027년 2월 예정입니다. 순자산 출처: {NET_WORTH_SURVEY_LABEL}.</p>
      </WageSource>
    </div>
  );
}
