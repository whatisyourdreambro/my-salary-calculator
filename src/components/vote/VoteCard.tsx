// 한 번 누르는 투표의 틀 — 물음과 설명(왼쪽), 답(오른쪽). 좁은 화면에서는 위아래로 선다 (2027-01-01 운영자 결정: 글은 받지 않는다).
// ★ 자리: 마지막 광고 아래에만, 광고에서 120px 넘게 떨어뜨린다. 쓰는 곳은 CalcArticle(삼성 성과급 계산기)과 CompanyBelowAdsBlocks(회사 쪽) 둘이다.
// 바깥 태그가 aside 인 이유: 형제 section·div 의 순번을 밀지 않는다(자동광고가 배운 CSS 경로 보존).
// 모양(vote.css)은 Ballot 이 불러온다 — 여기서 부르면 투표가 없는 비교 쪽·상장사 쪽에도 실린다(BallotLazy.tsx).
import { Vote } from "lucide-react";
import type { ReactNode, Ref } from "react";

interface VoteCardProps {
  id: string;
  title: string;
  lead?: ReactNode;
  /** 설명 아래에 더 둘 것(사업부 고르기와 그 사업부의 말) */
  more?: ReactNode;
  eyebrow?: string;
  className: string;
  ref?: Ref<HTMLElement>;
  /** <Ballot /> */
  children: ReactNode;
}

export const VoteText = ({ children }: { children: ReactNode }) => <p className="mt-2 break-keep text-pretty text-sm leading-6 text-muted-blue dark:text-canvas-300">{children}</p>;

export default function VoteCard({ id, title, lead, more, eyebrow = "한 번 누르는 투표", className, ref, children }: VoteCardProps) {
  return (
    <aside ref={ref} data-msy-module="vote" aria-labelledby={id} className={`mx-auto px-4 sm:px-6 lg:px-8 ${className}`}>
      <div className="ms-vote rounded-2xl border border-canvas-200 bg-white p-4 dark:border-canvas-800 dark:bg-canvas-900 sm:p-7">
        <div>
          <p className="flex items-center gap-1.5 text-[13px] font-bold text-link">
            <Vote size={16} aria-hidden="true" />
            {eyebrow}
          </p>
          <h2 id={id} className="mt-1.5 break-keep text-lg font-black leading-snug text-navy dark:text-canvas-50 sm:text-xl">{title}</h2>
          {lead && <VoteText>{lead}</VoteText>}
          {more}
        </div>
        {children}
      </div>
    </aside>
  );
}
