import { TOPIC_NEXT_STEPS } from '@/lib/topicNextSteps';
import { FUN_PAGES } from '@/lib/funRelatedPages';
import { ENGLISH_TOOL_READING } from '@/lib/englishContentLinks';
import { isRevisedOn20261225 } from './revisedPages20261225';
import { isRevisedOn20261226 } from './revisedPages20261226';
import { isRevisedOn20270101 } from './revisedPages20270101';
import { isRevisedOn20270102 } from './revisedPages20270102';
import { isRevisedOn20261227 } from './revisedPages20261227';
import { isRevisedOn20261229 } from './revisedPages20261229';

// Explicit scope of the 2026-10-19 editorial release: new explanatory next-step
// sections and comparison choices. Incoming links alone do not change a page's
// date. Guide recommendation reordering does not change the article revision.
// KST midnight is already past when an early-morning Korean release is built.
export const PAGE_LINK_REVIEW_DATE = new Date('2026-10-19T00:00:00+09:00');
export const PAGE_LINK_REVIEW_PATHS: ReadonlySet<string> = new Set([
  ...Object.keys(TOPIC_NEXT_STEPS),
  ...Object.keys(FUN_PAGES).map(slug => `/fun/${slug}`),
  ...Object.keys(ENGLISH_TOOL_READING).map(slug => `/en/tools/${slug}`),
  '/en', '/en/about', '/en/help', '/en/flat-tax', '/en/guides',
  '/en/bonus', '/en/salary-db', '/en/season', '/en/tools', '/en/fun',
  ...[2026, 2027].flatMap(year => ['annual', 'monthly', 'weekly', 'hourly'].map(kind => `/table/${year}/${kind}`)),
]);

// Visible revision dates (PublishedMeta updatedDate, OG modifiedTime, Article modifiedDate) of
// pages whose only October 19 change was the TopicNextSteps link box. src/app/about/page.tsx:221:
// 가이드의 발행일은 보존하고, 본문·계산 기준·출처를 실질적으로 바꾼 경우 수정일을 별도로 표시합니다.
// 날짜만 바꾸어 새 정보처럼 보이게 하지 않습니다. A calculation-basis change counts even when it
// arrives through a shared engine the page renders: /chuseok-bonus-2026 was listed at 2026-09-25, when A18
// (78f10ee20) changed calcBonusNet and so its mini calculator results, not its 8/16 article text.
// The sitemap lastmod keeps PAGE_LINK_REVIEW_DATE (links are a real change for crawlers).
// verify:sitemap accepts a listed date only while the sitemap still carries that link-review day
// and never a visible date later than it; a substantive revision removes the route.
// B36, owner approval 8 (2026-11-01). Not listed: /health-checkup-2026 (real 11/1 STR-06 revision),
// and /year-end-tax-settlement-2026 and /tips, whose body facts were corrected after their older
// displayed dates, so those dates are not their last real revision. Removed: /chuseok-bonus-2026
// (2026-11-03 R1 re-land ledger: its collapsed FAQ[0] source became the 2026 KEF survey, a substantive
// revision, so the visible, OG, Article and sitemap dates are all 2026-11-03).
// Removed 2026-12-25: /health-insurance-2026, /basic-pension-2026 and /civil-servant-pay-2027 — their text was
// revised on that day (revisedPages20261225.ts), so all of their dates are 2026-12-25 again. The table is empty now.
export const PAGE_VISIBLE_REVISION_DATES: Readonly<Record<string, string>> = {};

// Only these pages received factual pension/tax corrections on October 23.
// Storage, routing and measurement changes do not refresh unrelated articles.
export const PAGE_ACCURACY_REVIEW_DATE = new Date('2026-10-23T00:00:00+09:00');
export const PAGE_ACCURACY_REVIEW_PATHS: ReadonlySet<string> = new Set([
  '/calc/pension-hike-2027', '/tools/finance/irp',
]);

// 2026-11-15 (DATAB fd8c50245, app-data-pages-b03-F07): the hero label of every region detail page
// reads 2026년 추정 평균 연봉 instead of 2026년 전체 평균 연봉 — a visible correction, because the
// region figures are self-compiled estimates. The /region hub row is dated in ROUTE_OVERRIDES instead.
// If the sweep reverts fd8c50245, remove this date with it.
export const REGION_ESTIMATE_LABEL_DATE = new Date('2026-11-15T00:00:00+09:00');

/** 2026-12-25 전체 점검 — 글이 실제로 달라진 쪽만(revisedPages20261225.ts). 아래의 앞선 날짜들보다 늦다. */
export const FULL_REVIEW_DATE = new Date('2026-12-25T00:00:00+09:00');

/** 2026-12-26 판 — 봉급·연말정산·성과급·순위 글을 새로 쓰거나 고친 쪽만(revisedPages20261226.ts) */
export const GROWTH_REVIEW_DATE = new Date('2026-12-26T00:00:00+09:00');

/** 2027년 요율 전환 게시일 — 금액이나 글이 실제로 달라진 쪽만(revisedPages20270101.ts) */
export const RATE_SWITCH_DATE = new Date('2027-01-01T00:00:00+09:00');

/** 2026-12-27 판 — 국세청 2025년 귀속 통계 등으로 새로 쓴 쪽(revisedPages20261227.ts)과, '상위 몇 %' 답·카드·표가 그 통계로 바뀐 /salary/N */
export const STATISTICS_REVIEW_DATE = new Date('2026-12-27T00:00:00+09:00');

/** 2026-12-27 — 회사 쪽에 실은 사실(src/data/companyPay/below.ts)과 어긋나던 성과급 계산기 네 쪽의 글을 바로잡은 날: 현대로템 2026 임단협 타결 확인, 포스코 PI 지급액, 카카오 RSU 조건, GS칼텍스 격려금 기준과 평균 급여. 회사 쪽의 날짜는 siteDates.ts COMPANY_PAY_FACTS_DATE */
export const COMPANY_FACTS_CALC_DATE = new Date('2026-12-27T00:00:00+09:00');
export const COMPANY_FACTS_CALC_PATHS: ReadonlySet<string> = new Set([
  '/calc/hyundai-rotem-bonus', '/calc/posco-bonus', '/calc/kakao-bonus', '/calc/gs-caltex-bonus',
]);

/** 2026-12-29 국무회의 의결(고용보험료율·공무원 보수)로 글이나 금액이 달라진 쪽(revisedPages20261229.ts) */
export const CABINET_DECISION_DATE = new Date('2026-12-29T00:00:00+09:00');

/** 2027-01-02 — 2026년 12월 말에 공포·고시된 2027년 기준과 성과급 보도로 글이나 금액을 고친 쪽(revisedPages20270102.ts) */
export const NEW_YEAR_FACTS_DATE = new Date('2027-01-02T00:00:00+09:00');

export function pageContentRevision(path: string): Date | undefined {
  if (isRevisedOn20270102(path)) return NEW_YEAR_FACTS_DATE;
  if (isRevisedOn20270101(path)) return RATE_SWITCH_DATE;
  if (isRevisedOn20261229(path)) return CABINET_DECISION_DATE;
  if (COMPANY_FACTS_CALC_PATHS.has(path)) return COMPANY_FACTS_CALC_DATE;
  if (isRevisedOn20261227(path) || /^\/salary\/\d+$/.test(path)) return STATISTICS_REVIEW_DATE;
  if (isRevisedOn20261226(path)) return GROWTH_REVIEW_DATE;
  if (isRevisedOn20261225(path)) return FULL_REVIEW_DATE;
  if (PAGE_ACCURACY_REVIEW_PATHS.has(path)) return PAGE_ACCURACY_REVIEW_DATE;
  if (PAGE_LINK_REVIEW_PATHS.has(path)) return PAGE_LINK_REVIEW_DATE;
  if (/^\/region\/[^/]+$/.test(path)) return REGION_ESTIMATE_LABEL_DATE;
  // Industry net-pay descriptions were substantively corrected by
  // commit 579d60bb on this day. Job/calculator recommendation changes alone do
  // not advance their content date.
  if (/^\/industry\/[^/]+$/.test(path)) return PAGE_LINK_REVIEW_DATE;
  return undefined;
}
