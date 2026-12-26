// /job/civil-servant-9·7·5 의 호봉별 봉급과 세후 표 — 마지막 광고(MultiplexAd) 아래에만 둔다. 광고 위로 옮기지 말 것.
// 8급·6급·4급은 /civil-servant-pay/grade-8·6·4 에 따로 있다. 표와 계산은 RankStepTable.tsx·src/lib/rankPay.ts 와 같다.
// 승진 시기와 호봉이 바뀌는 셈은 같은 쪽의 JobPayGuide 가 이미 말하므로 여기서는 되풀이하지 않는다.
import Link from "@/components/AppLink";
import RankStepTable, { RankAssumption } from "@/components/RankStepTable";
import { annualLimit, net, payGap, payTable, payWon, won } from "@/data/rankPay/kit";
import { stepPay, yearOfRank } from "@/lib/rankPay";

type JobGrade = "9급" | "7급" | "5급";

const GRADES: Readonly<Record<string, { grade: JobGrade; text: () => string[]; next: { href: string; label: string } }>> = {
  "civil-servant-9": {
    grade: "9급",
    text: () => [
      `경력이 없는 9급은 1호봉에서 시작합니다. ${yearOfRank("9급")}년 봉급은 ${payWon("9급", 1)}, 세후는 ${net("9급", 1)}입니다.`,
      `군 의무복무 18개월을 마쳤으면 2호봉에서 시작해 봉급이 ${payGap(["9급", 1], ["9급", 2])} 많습니다. 교정·보호·출입국관리직은 다른 봉급표(별표 4)를 씁니다.`,
    ],
    next: { href: "/civil-servant-pay/grade-8", label: "8급 공무원 월급과 7급 승진 기간" },
  },
  "civil-servant-7": {
    grade: "7급",
    text: () => [
      `7급 1호봉은 ${yearOfRank("7급")}년 봉급 ${payWon("7급", 1)}, 세후 ${net("7급", 1)}입니다. 9급 1호봉보다 봉급이 ${payGap(["9급", 1], ["7급", 1])} 많습니다.`,
      `군 의무복무 18개월을 마친 신규 7급은 2호봉 ${payWon("7급", 2)}에서 시작합니다. 9급에서 올라온 7급도 같은 표를 씁니다.`,
    ],
    next: { href: "/civil-servant-pay/grade-6", label: "6급 공무원 월급과 5급 승진 방법" },
  },
  "civil-servant-5": {
    grade: "5급",
    text: () => {
      const limit = annualLimit("5급");
      const first = stepPay("5급", 1).salary!;
      return [
        `봉급표 1호봉으로 정한 5급의 ${yearOfRank("5급")}년 연봉은 ${first === limit.min ? "하한액인 " : ""}${won(first)}이고, 열두 달로 나눈 세후 월급은 ${net("5급", 1)}입니다.`,
        `표의 봉급은 연봉을 처음 정할 때 쓰는 기준입니다. 이미 5급인 사람의 연봉은 해마다 인상률과 성과연봉에 따라 달라지고, 하한 ${won(limit.min)}과 상한 ${won(limit.max)} 사이입니다(${limit.year}년).`,
      ];
    },
    next: { href: "/civil-servant-pay/grade-4", label: "4급 공무원 연봉과 승진할 때 오르는 금액" },
  },
};

export default function JobStepPay({ jobId }: { jobId: string }) {
  const job = GRADES[jobId];
  if (!job) return null;
  const { grade, text, next } = job;
  const year = yearOfRank(grade);
  const headingId = `job-steps-${jobId}`;
  const source = payTable("3");
  return (
    <section
      id="step-pay"
      aria-labelledby={headingId}
      data-msy-module="job-step-pay"
      className="mt-8 scroll-mt-24 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800 sm:p-6"
    >
      <h2 id={headingId} className="text-lg font-bold text-gray-900 dark:text-white">
        {grade} 공무원 호봉별 {grade === "5급" ? "연봉과 세후 월급" : "봉급과 세후 월급"} ({year}년)
      </h2>
      {text().map((sentence) => (
        <p key={sentence} className="mt-3 break-keep text-sm leading-7 text-gray-700 dark:text-gray-200">
          {sentence}
        </p>
      ))}
      <RankStepTable name={grade} label={`${grade} 공무원`} />
      <RankAssumption family="general" ranks={[grade]} />
      <p className="mt-3 text-sm leading-7 text-gray-600 dark:text-gray-300">
        승진한 뒤의 월급은{" "}
        <Link href={next.href} className="font-bold text-blue-600 hover:underline dark:text-blue-400">
          {next.label}
        </Link>
        에서 볼 수 있습니다. 봉급 출처:{" "}
        <a href={source.href} target="_blank" rel="nofollow noopener noreferrer" className="underline underline-offset-2">
          {source.label}
        </a>
      </p>
    </section>
  );
}
