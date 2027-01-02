// 회사 쪽(/salary-db/[id])의 투표 — "이 연봉, 실제와 비슷한가요?" (2027-01-01 운영자 결정)
// 무엇을 묻는지 알 수 있게 위 직급별 표의 두 금액(신입, 6~10년차의 총 연봉)을 다시 적는다. 금액은 표와 같은 함수에서 온다.
// ★ 자리: CompanyBelowAdsBlocks 가 마지막 광고 아래, 비교·순위 상자 바로 위에 둔다(그 위에는 늘 직업 연봉 상자가 있어 광고에서 120px 넘게 떨어진다).
// ★ 이 파일은 @below/[id]/page.tsx 만 부른다 — CompanyBelowAdsBlocks 가 부르면 투표가 없는 비교 쪽·상장사 쪽도 투표의 모양과 스크립트를 받는다.
import PayBallot from "@/components/vote/PayBallot";
import VoteCard from "@/components/vote/VoteCard";
import { companySalaryTableRow } from "@/data/publicEntryPay";
import { formatManwonKorean } from "@/lib/manwonFormat";
import { PAY_POLL } from "@/lib/voteContract";
import type { CompanyProfile, JobLevel } from "@/types/company";

export default function CompanyVote({ company }: { company: CompanyProfile }) {
  const row = (rank: JobLevel) => companySalaryTableRow(company, rank);
  const pay = (rank: JobLevel) => formatManwonKorean(Math.round(row(rank).total / 10_000));
  const name = company.name.ko.replace(/\s*\([^()]*\)$/, "");
  const basis = row("entry").official ? "신입은 공시, 6~10년차는 추정" : "모두 추정";
  return (
    <VoteCard
      id="pay-vote-title"
      className="my-10 max-w-5xl"
      title="이 연봉, 실제와 비슷한가요?"
      lead={`이 페이지에는 ${name}의 세전 총 연봉이 신입 ${pay("entry")}, 6~10년차 ${pay("senior")}으로 적혀 있습니다(${basis}). 다니고 있거나 다녀 본 분의 답이 다음 사람에게 도움이 됩니다.`}
    >
      <PayBallot poll={`${PAY_POLL}.${company.id}`} labelledBy="pay-vote-title" />
    </VoteCard>
  );
}
