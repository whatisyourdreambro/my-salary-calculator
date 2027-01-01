// '이어서 확인할 내용' 상자 (서버 컴포넌트) — 글은 src/lib/topicNextSteps.ts, 그림은 TopicNextStepsView.tsx
//
// 두 회사 비교 링크는 그 짝의 비교 쪽이 있으면 그 쪽으로, 없으면 두 회사를 골라 둔 화면으로 간다. 어느 쪽이 있는지는 여기 서버에서 보고
// 이름만 넘긴다(src/lib/pairHref.ts 는 서버 전용). ★ "use client" 파일에서 이 파일을 가져오지 않는다(topicNextSteps1115.test.ts).
import TopicNextStepsView from '@/components/TopicNextStepsView';
import { hasPairPage } from '@/lib/pairHref';
import { LINKED_PAIRS } from '@/lib/topicNextSteps';

/** 상자가 잇는 짝 가운데 비교 쪽이 있는 것 */
export const PAIR_PAGES: readonly string[] = LINKED_PAIRS.filter(hasPairPage);

export default function TopicNextSteps({ path }: { path?: string }) {
  return <TopicNextStepsView path={path} pairPages={PAIR_PAGES} />;
}
