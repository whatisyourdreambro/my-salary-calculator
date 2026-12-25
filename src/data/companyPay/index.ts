import { companyPayPart01 } from "./part01";
import { companyPayPart02 } from "./part02";
import { companyPayPart03 } from "./part03";
import { companyPayPart04 } from "./part04";
import { companyPayPart05 } from "./part05";
import { companyPayPart06 } from "./part06";
import { companyPayPart07 } from "./part07";
import { companyPayPart08 } from "./part08";
import { companyPayPart09 } from "./part09";
import { companyPayPart10 } from "./part10";
import type { CompanyPayNotes, CompanyPayPart } from "./types";

export type { CompanyPayBelow, CompanyPayNotes, CompanyPayPart, CompanyPayPoint } from "./types";

const PARTS: readonly CompanyPayPart[] = [
  companyPayPart01, companyPayPart02, companyPayPart03, companyPayPart04, companyPayPart05, companyPayPart06, companyPayPart07, companyPayPart08, companyPayPart09, companyPayPart10,
];

/** 회사 id → 확인한 급여 사실 (서버에서만 쓴다 — 회사 상세는 자기 것만 HTML 에 싣는다) */
export const companyPayNotes: ReadonlyMap<string, CompanyPayNotes> = new Map(PARTS.flatMap((part) => Object.entries(part)));

export function getCompanyPayNotes(companyId: string): CompanyPayNotes | null {
  return companyPayNotes.get(companyId) ?? null;
}
