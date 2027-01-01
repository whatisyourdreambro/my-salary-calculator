// 계산기 마지막 광고 아래의 글 한 묶음 — 간이 계산기와 세금 계산기 (2026-12-27). 이 쪽들에서만 받는다.
// 한 쪽에 한 파일로 나누지 않는 까닭: 늦게 받는 파일 하나마다 사이트 모든 쪽의 첫 스크립트에 14바이트씩 붙는다(26개면 0.4KB).
import * as bmiQuick from "../data/bmi-quick";
import * as corporateTaxQuick from "../data/corporate-tax-quick";
import * as dividendTaxQuick from "../data/dividend-tax-quick";
import * as electricityBill from "../data/electricity-bill";
import * as employeeCostQuick from "../data/employee-cost-quick";
import * as hourlyToYearly from "../data/hourly-to-yearly";
import * as medicalExpenseCoverage from "../data/medical-expense-coverage";
import * as parentalLeaveHouseholdGap from "../data/parental-leave-household-gap";
import * as pensionHike2027 from "../data/pension-hike-2027";
import * as registrationTaxQuick from "../data/registration-tax-quick";
import * as severanceVsPension from "../data/severance-vs-pension";
import * as smbIncomeTaxBreak from "../data/smb-income-tax-break";
import type { AfterTexts } from "../texts";

const texts: Readonly<Record<string, AfterTexts>> = {
  "bmi-quick": bmiQuick,
  "corporate-tax-quick": corporateTaxQuick,
  "dividend-tax-quick": dividendTaxQuick,
  "electricity-bill": electricityBill,
  "employee-cost-quick": employeeCostQuick,
  "hourly-to-yearly": hourlyToYearly,
  "medical-expense-coverage": medicalExpenseCoverage,
  "parental-leave-household-gap": parentalLeaveHouseholdGap,
  "pension-hike-2027": pensionHike2027,
  "registration-tax-quick": registrationTaxQuick,
  "severance-vs-pension": severanceVsPension,
  "smb-income-tax-break": smbIncomeTaxBreak,
};

export default texts;
