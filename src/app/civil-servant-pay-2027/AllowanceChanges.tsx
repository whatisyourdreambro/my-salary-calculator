// 2027년에 달라지는 공무원 수당 — 2026년 12월 29일 국무회의를 통과한 개정(인사혁신처·행정안전부 발표).
// 마지막 광고 아래에만 둔다. 공포된 규정(별표)과 다르면 규정을 따른다.
import { ALLOWANCE_2027_CONFIRMED } from "@/lib/publicPay2027";

const STATE_RELEASE_URL =
  "https://www.mpm.go.kr/mpm/comm/newsPress/newsPressRelease/?boardId=bbs_0000000000000029&mode=view&cntId=4396";
const LOCAL_REPORT_URL = "https://www.fnnews.com/news/202612291304033848";

export const ALLOWANCE_CHANGES_2027: readonly { name: string; who: string; before: string; after: string }[] = [
  { name: "업무대행수당", who: "출산휴가·육아휴직·질병휴직자의 일을 대신하는 공무원", before: "월 20만원", after: "월 30만원" },
  { name: "위험근무수당", who: "경찰·소방", before: "월 8만원", after: "월 9만원" },
  { name: "위험근무수당", who: "내수면경찰대 경찰", before: "월 5만원", after: "월 6만원" },
  { name: "위험근무수당", who: "수용자를 직접 만나는 교정 공무원", before: "없음", after: "월 4만원" },
  { name: "위험근무수당", who: "항만세관에서 대형 화물을 검사하는 공무원", before: "없음", after: "월 4만원" },
  { name: "위험근무수당", who: "비무장지대에서 수색·매복하는 군인", before: "없음", after: "월 11만 9,000원~22만 6,000원" },
  { name: "특수업무수당", who: "인명구조·화재진화를 맡은 소방", before: "월 8만원", after: "월 12만원" },
  { name: "특수업무수당", who: "수사 경찰(월 6만원)", before: "과학수사 등 일부", after: "모든 수사 담당, 책임수사관은 5만원 더" },
  { name: "직급보조비", who: "하사", before: "월 16만 5,000원", after: "월 17만 5,000원" },
  { name: "시간외근무수당 단가", who: "5~7급", before: "기준호봉 봉급의 55%", after: "60%(8·9급과 같음)" },
  { name: "중요직무급", who: "핵심 직무를 맡은 공무원", before: "정원의 27%까지", after: "정원의 30%까지" },
  { name: "의료업무수당", who: "광역자치단체 본청과 자치구의 수의직", before: "월 35만원", after: "월 40만원" },
];

export default function AllowanceChanges() {
  return (
    <section aria-labelledby="civil-allowance-2027-title" className="mt-10 max-w-3xl mx-auto p-6 sm:p-8 bg-white rounded-3xl border border-canvas-200">
      <h2 id="civil-allowance-2027-title" className="text-xl font-black text-navy mb-2">
        2027년에 오르는 공무원 수당
      </h2>
      <p className="text-sm leading-7 text-muted-blue mb-5">
        {ALLOWANCE_2027_CONFIRMED
          ? "2027년 1월 1일부터 적용하는 개정 수당규정의 내용입니다."
          : "수당규정 개정안이 봉급 인상안과 함께 2026년 12월 29일 국무회의를 통과했습니다. 2027년 1월 1일부터 적용합니다."}
      </p>
      <table className="w-full text-sm break-keep">
        <caption className="sr-only">2027년에 달라지는 공무원 수당과 2026년 금액</caption>
        <thead>
          <tr className="border-b-2 border-canvas-200 text-navy">
            <th scope="col" className="py-3 pr-2 text-left font-black">수당과 대상</th>
            <th scope="col" className="w-[27%] py-3 px-2 text-left font-black">2026년</th>
            <th scope="col" className="w-[31%] py-3 pl-2 text-left font-black">2027년</th>
          </tr>
        </thead>
        <tbody>
          {ALLOWANCE_CHANGES_2027.map((row) => (
            <tr key={`${row.name}-${row.who}`} className="border-b border-canvas-100 align-top">
              <th scope="row" className="py-2.5 pr-2 text-left font-bold text-navy">
                {row.name}
                <span className="block text-xs font-medium leading-5 text-muted-blue">{row.who}</span>
              </th>
              <td className="py-2.5 px-2 text-muted-blue">{row.before}</td>
              <td className="py-2.5 pl-2 font-bold text-navy">{row.after}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-4 text-sm leading-7 text-muted-blue">
        시·도와 시·군·구의 지방공무원도 보수가 3.9% 오르고 업무대행수당이 월 30만원이 됩니다. 행정안전부는
        지방공무원 규정을 2027년 1월 초에 공포할 예정이라고 밝혔습니다.
      </p>
      <p className="mt-2 text-xs leading-6 text-faint-blue">
        출처:{" "}
        <a href={STATE_RELEASE_URL} className="font-bold text-electric hover:underline" target="_blank" rel="noopener noreferrer">
          인사혁신처 2026년 12월 29일 발표
        </a>
        ,{" "}
        <a href={LOCAL_REPORT_URL} className="font-bold text-electric hover:underline" target="_blank" rel="noopener noreferrer">
          행정안전부 발표(뉴스1 2026년 12월 29일)
        </a>
      </p>
    </section>
  );
}
