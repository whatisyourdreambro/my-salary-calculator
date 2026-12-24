"use client";

// /fun/rank·/fun/salary-rank 의 마지막 광고 아래에 국세청 근로소득 통계를 싣는다(2026-12-25).
// 두 계산기의 '상위 몇 %'는 자체 참고표라, 공식 숫자를 나란히 보여 준다. 숫자는 모두 src/data/officialWageStats.ts 에서 온다.
// 마지막 광고는 app/fun/layout.tsx 에 있고 layout 은 주소를 모르므로 FunRelatedPages 처럼 주소로 가린다.
import { usePathname } from "next/navigation";
import { OFFICIAL_WAGE_STATS } from "@/data/officialWageStats";

const PATHS = ["/fun/rank", "/fun/salary-rank"];

const SOURCES = [
  { name: "서울경제", href: "https://www.sedaily.com/article/20009950" },
  // 상위 30·40% 금액
  { name: "SBS Biz", href: "https://v.daum.net/v/20260219162104854" },
  { name: "이데일리", href: "https://news.nate.com/view/20251223n01601" },
  // 일용근로자 제외·연중 입퇴사자 포함
  { name: "세계일보", href: "https://www.segye.com/newsView/20261211501091" },
];

const won = (manwon: number) => `${manwon.toLocaleString("ko-KR")}만원`;

export default function FunOfficialWageStats() {
  const pathname = (usePathname() ?? "").replace(/\/$/, "");
  if (!PATHS.includes(pathname)) return null;

  const { year, filersManPeople, meanManwon, medianManwon, over100m, points } = OFFICIAL_WAGE_STATS;
  const rows: [label: string, value: string][] = [
    ...points.filter(([top]) => top < 50).map(([top, manwon]): [string, string] => [`상위 ${top}%`, won(manwon)]),
    ["중위(한가운데)", won(medianManwon)],
    ["평균", won(meanManwon)],
    ["1억원 넘는 사람", `${over100m.manPeople}만 명(${over100m.sharePercent}%)`],
  ];

  return (
    <section aria-labelledby="official-wage-stats-title" data-msy-module="official-wage-stats" className="mx-auto max-w-3xl px-4 pb-16 sm:px-6 lg:px-8">
      <h2 id="official-wage-stats-title" className="text-xl font-bold">국세청 통계로 본 연봉 위치</h2>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        {year}년에 번 근로소득을 신고한 {filersManPeople.toLocaleString("ko-KR")}만 명 전체의 연간 총급여(비과세를 뺀 세전 금액)입니다. 일용근로자는 빠지고, 그해 몇 달만 일한 사람은 들어 있습니다.
      </p>
      <table className="mt-4 w-full border-collapse text-sm">
        <caption className="sr-only">국세청 {year}년 귀속 근로소득 총급여 분포</caption>
        <thead>
          <tr className="border-b border-border">
            <th scope="col" className="py-2 text-left font-bold">위치</th>
            <th scope="col" className="py-2 text-right font-bold">연간 총급여·인원</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, value]) => (
            <tr key={label} className="border-b border-border">
              <th scope="row" className="py-2 text-left font-medium">{label}</th>
              <td className="py-2 text-right font-bold tabular-nums">{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-4 text-sm leading-6 text-muted-foreground">
        상위 10~40% 금액은 보도에 평균 연봉으로 실린 값이고 일부는 반올림한 금액입니다. 1억원 넘는 사람만 {over100m.sharePercent}%이므로 상위 10% 전체를 평균한 값이 아니라 그 순위쯤 되는 사람의 연봉으로 보면 됩니다. 이 페이지 계산기의 결과는 공식 순위가 아니라 머니샐러리의 자체 참고표로 나눈 것이라 이 표와 다를 수 있습니다.
      </p>
      <p className="mt-3 text-xs leading-5 text-muted-foreground">
        출처: 국세청 {year}년 귀속 근로소득 통계, 보도{" "}
        {SOURCES.map(({ name, href }, index) => (
          <span key={href}>
            {index > 0 && " · "}
            <a href={href} target="_blank" rel="nofollow noopener noreferrer" className="underline underline-offset-2">{name}</a>
          </span>
        ))}
      </p>
    </section>
  );
}
