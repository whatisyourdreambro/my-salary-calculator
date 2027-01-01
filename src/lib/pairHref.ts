// 두 회사 비교 링크의 주소 (2027-01-01) — 그 짝의 비교 쪽(/salary-db/compare/a-vs-b)이 있으면 그 쪽, 없으면 두 회사를 골라 둔 화면(/company/compare#a-vs-b).
// 새 비교 쪽이 열리면(src/data/comparePairSlugs.ts) 링크가 저절로 그 쪽으로 옮겨 간다.
// ★ 서버 전용 — 짝 목록(12KB)을 브라우저로 보내지 않는다. 클라이언트 컴포넌트에는 답만 넘긴다(TopicNextSteps.tsx).
import { COMPARE_PAIR_SLUGS } from "@/data/comparePairSlugs";

const OPEN: ReadonlySet<string> = new Set(COMPARE_PAIR_SLUGS);

/** 이 짝의 비교 쪽이 있다 */
export const hasPairPage = (pair: string) => OPEN.has(pair);
export const pairHref = (pair: string) => (hasPairPage(pair) ? `/salary-db/compare/${pair}` : `/company/compare#${pair}`);
