// 성과급 리포트의 마지막 광고 아래 — 종전의 지급률 기록 세 표. insights/layout.tsx 의 {below} 자리(PageFooterAds 뒤)에 들어간다.
import PayoutHistoryTables from "../../bonus-payout-history-2026/PayoutHistoryTables";

export const dynamic = "force-static";

export default function BonusPayoutBelow() {
  return <PayoutHistoryTables />;
}
