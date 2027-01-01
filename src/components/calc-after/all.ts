// 계산기 마지막 광고 아래의 글 모두 — 시험과 서버에서만 쓴다.
// ★ 클라이언트 컴포넌트에서 가져오지 말 것: 스물몇 쪽의 글이 한꺼번에 스크립트에 실린다(시험이 막는다).
import * as sOilBonus from "./data/s-oil-bonus";
import * as samsungBiologicsBonus from "./data/samsung-biologics-bonus";
import * as hyundaiMobisBonus from "./data/hyundai-mobis-bonus";
import * as gsCaltexBonus from "./data/gs-caltex-bonus";
import * as skInnovationBonus from "./data/sk-innovation-bonus";
import * as poscoBonus from "./data/posco-bonus";
import * as doosanEnerbilityBonus from "./data/doosan-enerbility-bonus";
import * as samsungSdiBonus from "./data/samsung-sdi-bonus";
import * as bonusCalculators from "./data/bonus-calculators";
import * as pensionHike2027 from "./data/pension-hike-2027";
import * as samsungBonus from "./data/samsung-bonus";
import * as skHynixBonus from "./data/sk-hynix-bonus";
import * as hyundaiBonus from "./data/hyundai-bonus";
import * as kiaBonus from "./data/kia-bonus";
import * as lgEnergyBonus from "./data/lg-energy-bonus";
import * as lgDisplayBonus from "./data/lg-display-bonus";
import * as corporateTaxQuick from "./data/corporate-tax-quick";
import * as dividendTaxQuick from "./data/dividend-tax-quick";
import * as registrationTaxQuick from "./data/registration-tax-quick";
import * as employeeCostQuick from "./data/employee-cost-quick";
import * as hourlyToYearly from "./data/hourly-to-yearly";
import * as parentalLeaveHouseholdGap from "./data/parental-leave-household-gap";
import * as medicalExpenseCoverage from "./data/medical-expense-coverage";
import * as electricityBill from "./data/electricity-bill";
import * as severanceVsPension from "./data/severance-vs-pension";
import * as smbIncomeTaxBreak from "./data/smb-income-tax-break";
import * as bmiQuick from "./data/bmi-quick";
import type { CalcAfterAdsFacts, CalcAfterAdsLinkItem } from "./LinksView";
import type { CalcNewsNoteItem } from "./NewsView";

/** 계산기 경로(끝 슬래시 없음) → 마지막 광고 아래 보도 요약 */
export const CALC_NEWS_NOTES: Readonly<Record<string, CalcNewsNoteItem>> = {
  "/calc/s-oil-bonus": sOilBonus.news,
  "/calc/samsung-biologics-bonus": samsungBiologicsBonus.news,
  "/calc/hyundai-mobis-bonus": hyundaiMobisBonus.news,
  "/calc/gs-caltex-bonus": gsCaltexBonus.news,
  "/calc/sk-innovation-bonus": skInnovationBonus.news,
  "/calc/posco-bonus": poscoBonus.news,
  "/calc/doosan-enerbility-bonus": doosanEnerbilityBonus.news,
  "/calc/samsung-sdi-bonus": samsungSdiBonus.news,
};

/** 현재 경로(끝 슬래시 없음) → 링크 줄(위에서 아래 순서) */
export const CALC_AFTER_ADS_LINKS: ReadonlyMap<string, readonly CalcAfterAdsLinkItem[]> = new Map<string, readonly CalcAfterAdsLinkItem[]>([
  ["/calc/bonus-calculators", bonusCalculators.links],
  ["/calc/pension-hike-2027", pensionHike2027.links],
  ["/calc/samsung-bonus", samsungBonus.links],
  ["/calc/sk-hynix-bonus", skHynixBonus.links],
  ["/calc/hyundai-bonus", hyundaiBonus.links],
  ["/calc/kia-bonus", kiaBonus.links],
  ["/calc/lg-energy-bonus", lgEnergyBonus.links],
  ["/calc/lg-display-bonus", lgDisplayBonus.links],
  ["/calc/posco-bonus", poscoBonus.links],
  ["/calc/corporate-tax-quick", corporateTaxQuick.links],
  ["/calc/dividend-tax-quick", dividendTaxQuick.links],
  ["/calc/registration-tax-quick", registrationTaxQuick.links],
  ["/calc/employee-cost-quick", employeeCostQuick.links],
  ["/calc/hourly-to-yearly", hourlyToYearly.links],
  ["/calc/severance-vs-pension", severanceVsPension.links],
  ["/calc/parental-leave-household-gap", parentalLeaveHouseholdGap.links],
  ["/calc/medical-expense-coverage", medicalExpenseCoverage.links],
]);

/** 현재 경로(끝 슬래시 없음) → 공식 기준표 */
export const CALC_AFTER_ADS_FACTS: ReadonlyMap<string, CalcAfterAdsFacts> = new Map<string, CalcAfterAdsFacts>([
  ["/calc/electricity-bill", electricityBill.facts],
  ["/calc/corporate-tax-quick", corporateTaxQuick.facts],
  ["/calc/smb-income-tax-break", smbIncomeTaxBreak.facts],
  ["/calc/bmi-quick", bmiQuick.facts],
  ["/calc/samsung-bonus", samsungBonus.facts],
  ["/calc/sk-hynix-bonus", skHynixBonus.facts],
  ["/calc/bonus-calculators", bonusCalculators.facts],
]);

function keyOf(pathname: string | null | undefined): string | null {
  if (!pathname) return null;
  return pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
}

/** 경로(끝 슬래시 무시)에 맞는 항목 — 없으면 null */
export function calcNewsNoteFor(pathname: string | null): CalcNewsNoteItem | null {
  if (!pathname) return null;
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  return CALC_NEWS_NOTES[path] ?? null;
}

export function calcAfterAdsLinkFor(pathname: string | null | undefined): readonly CalcAfterAdsLinkItem[] | null {
  const key = keyOf(pathname);
  return key ? CALC_AFTER_ADS_LINKS.get(key) ?? null : null;
}

export function calcAfterAdsFactsFor(pathname: string | null | undefined): CalcAfterAdsFacts | null {
  const key = keyOf(pathname);
  return key ? CALC_AFTER_ADS_FACTS.get(key) ?? null : null;
}
