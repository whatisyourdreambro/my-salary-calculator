// 회사별 급여 사실 84곳(2026-12-27) — 회사 쪽의 마지막 광고 아래 첫 블록(CompanyPayFacts), 비교 쪽(ComparePayFacts), 검색 설명 끝 문장(companyPageMetadata.ts), 닫힌 질문의 공식 평균(companyFaqItems.ts, average 만)이 쓴다.
// ★ 서버 전용 — 84곳의 글이 통째로 들어 있다. 클라이언트 컴포넌트에서 import 하지 않는다(시험이 쓰는 곳을 붙잡아 둔다).
// ★ 이 회사들을 companyPayNotes(index.ts)로 옮기지 않는다 — 그 글은 광고 사이라 아래 광고가 내려간다.
// 고칠 때: 글을 고친 날 siteDates.ts 의 COMPANY_PAY_FACTS_DATE 를 올린다. 회사를 더하면 belowIds.ts 에도 적는다.
import { companyPayBelow01 } from "./below01";
import { companyPayBelow02 } from "./below02";
import { companyPayBelow03 } from "./below03";
import { companyPayBelow04 } from "./below04";
import { companyPayBelow05 } from "./below05";
import { companyPayBelow06 } from "./below06";
import type { CompanyPayBelowNotes, CompanyPayBelowPart } from "./types";

const PARTS: readonly CompanyPayBelowPart[] = [
  companyPayBelow01, companyPayBelow02, companyPayBelow03, companyPayBelow04, companyPayBelow05, companyPayBelow06,
];

/** 회사 id → 마지막 광고 아래에 두는 급여 사실 */
export const companyPayBelowNotes: ReadonlyMap<string, CompanyPayBelowNotes> = new Map(PARTS.flatMap((part) => Object.entries(part)));

export function getCompanyPayBelowNotes(companyId: string): CompanyPayBelowNotes | null {
  return companyPayBelowNotes.get(companyId) ?? null;
}
