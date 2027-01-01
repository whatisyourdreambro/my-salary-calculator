// 계급·급수별 월급 쪽으로 가는 표 — 계급 이름, 1호봉 봉급, 1호봉 세후. 모든 광고 아래에만 둔다(서버 컴포넌트).
// 쓰는 곳: 봉급표 다섯 쪽(/military-pay-2026·/police-pay-2027·/firefighter-pay-2027·/civil-servant-pay-2027·/teacher-pay-2027)의 맨 아래와
// 계급별 쪽(RankPayPage)의 맨 아래. 금액은 봉급표에서 셈하므로 2027년 표가 들어오면 함께 바뀐다.
import Link from "@/components/AppLink";
import RowBar, { BARS } from "@/components/stats/RowBar";
import { RANK_FAMILIES, rankPath, ranksOf } from "@/data/rankPay/nav";
import { ENLISTED_PAY } from "@/lib/militaryNetPay";
import { payCase } from "@/lib/publicPay2027";
import { isAnnualGrade } from "@/lib/annualGradePay";
import { rankYear, stepPay, type RankFamily, type StepPay, type SteppedRank } from "@/lib/rankPay";

interface Row {
  name: string;
  href: string | null;
  pay: number;
  net: number;
  note?: string;
}

const row = (name: string, href: string | null, r: Pick<StepPay, "pay" | "net">, note?: string): Row => ({ name, href, pay: r.pay, net: r.net, note });
/** 급수 이름 → 이미 있는 직업 쪽. 새 쪽이 있는 급수는 nav 에서 온다 */
const JOB_PAGES: Readonly<Record<string, string>> = { "9급": "/job/civil-servant-9", "7급": "/job/civil-servant-7", "5급": "/job/civil-servant-5" };

function rowsOf(family: RankFamily): Row[] {
  if (family === "teacher") {
    const year = rankYear("teacher");
    const teacher = payCase({ name: "교사", hobong: 30, years: 20, hours: 10 }, { year });
    return [
      row("교사 30호봉", "/teacher-pay-2027", { pay: teacher.pay, net: teacher.net }, "담임이 아닌 경우"),
      row("교감 30호봉", "/teacher-pay/principal", stepPay("교감", 30)),
      row("교장 30호봉", "/teacher-pay/principal", stepPay("교장", 30)),
    ];
  }
  if (family === "general") {
    return (["9급", "8급", "7급", "6급", "5급", "4급"] as const).map((grade) =>
      row(`${grade} 공무원`, JOB_PAGES[grade] ?? `/civil-servant-pay/grade-${grade[0]}`, stepPay(grade, 1), isAnnualGrade(grade) ? "연봉제" : undefined),
    );
  }
  return ranksOf(family).map((rank) => {
    if (rank.slug === "enlisted") return row(rank.name, rankPath(rank), { pay: ENLISTED_PAY.병장, net: ENLISTED_PAY.병장 }, "병장 금액");
    const name = rank.name.split("·")[0] as SteppedRank;
    return row(rank.name, rankPath(rank), stepPay(name, 1), isAnnualGrade(name) ? "연봉제" : rank.slug === "general" ? "준장 금액" : undefined);
  });
}

export default function RankPayLinks({ family, current, className = "" }: { family: RankFamily; current?: string; className?: string }) {
  const year = rankYear(family);
  const { groupLabel, hub } = RANK_FAMILIES[family];
  // 봉급표 쪽(current 없음)에 놓일 때는 그 쪽 자신을 잇지 않는다 — /teacher-pay-2027 의 '교사 30호봉' 줄
  const here = current ?? hub.path;
  const rows = rowsOf(family);
  const most = Math.max(...rows.map((item) => item.net));
  const headingId = `rank-links-${family}`;
  const step = family === "teacher" ? "" : "1호봉 ";
  return (
    <section
      id="rank-pay"
      aria-labelledby={headingId}
      data-msy-module="rank-pay-links"
      className={`scroll-mt-24 rounded-2xl border border-border bg-card p-5 text-foreground sm:p-7 ${className}`}
    >
      <h2 id={headingId} className="text-xl font-bold">
        {groupLabel} ({year}년)
      </h2>
      <p className="mt-2 text-sm leading-7 text-muted-foreground">
        이름을 누르면 모든 호봉의 세후와 수당, 승진까지 걸리는 기간을 볼 수 있습니다. 세후는 부양가족 없이 셈한 어림값이고, 시간외근무수당을 받는 사람은 10시간을 넣었습니다.
        {/* 군인사법 제26조의 최저 기간과 군인보수법 별표 2 — 상사 3호봉, 원사 2호봉, 소령 6호봉, 중령·준장·소장 9호봉, 대령 11호봉 */}
        {family === "military" && " 상사·원사와 소령 이상은 최저 기간에 진급해도 1호봉보다 높은 호봉에서 시작합니다."}
      </p>
      <div className={BARS}>
      <table className="ms-tight-table mt-4 w-full text-sm tabular-nums [&_tbody_th]:bg-transparent [&_td]:text-right [&_thead_th:not(:first-child)]:text-right">
        <caption className="sr-only">
          {year}년 {groupLabel}
        </caption>
        <thead>
          <tr>
            <th scope="col">{family === "general" ? "급수" : family === "teacher" ? "직위" : "계급"}</th>
            <th scope="col">{step}봉급(원)</th>
            <th scope="col">{step}세후(만원)</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((item) => (
            <tr key={item.name} data-ms-quiet="" {...(item.href === current && { "data-mine": "" })}>
              <th scope="row">
                <RowBar value={item.net / most} />
                {item.href && item.href !== here ? (
                  <Link href={item.href} className="inline-flex min-h-8 items-center text-link underline underline-offset-4">
                    {item.name}
                  </Link>
                ) : (
                  item.name
                )}
                {item.note && <span className="block text-xs font-normal text-muted-foreground">{item.note}</span>}
              </th>
              <td>{item.pay.toLocaleString("ko-KR")}</td>
              <td className="font-bold">{(item.net / 10_000).toFixed(1)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
      {current && (
        <p className="mt-5 flex flex-wrap gap-3">
          <Link href={hub.path} className="inline-flex min-h-12 items-center rounded-xl bg-primary px-5 font-semibold text-primary-foreground">
            {hub.name} 전체 보기
          </Link>
          {family !== "military" && (
            <Link href="/calc/civil-servant-net-pay" className="inline-flex min-h-12 items-center rounded-xl border border-border px-5 font-semibold text-foreground">
              내 조건으로 세후 계산하기
            </Link>
          )}
        </p>
      )}
    </section>
  );
}
