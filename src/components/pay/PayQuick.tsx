// "연봉 5,000만원이면 한 달에 약 357만원" — 막대를 밀면 바로 답하는 칸 (2026-12-27).
//
// 홈 첫 화면에서는 "01 조건 입력 · 02 공제 확인 · 03 다음 계획" 이라는 글 세 줄이 있던 자리다(같은 높이: 휴대폰 185px, 태블릿 65px, 데스크톱 164px).
// 그때는 숫자를 보려면 계산기까지 두 화면 넘게 내려가야 했다. 더 자세한 계산(가족·비과세·항목별 공제)은 아래 계산기 몫이다.
// 마크업은 서버가 그리고 스크립트는 PayQuickBox 가 숫자만 고쳐 쓴다. 금액은 계산기와 같은 함수로 미리 셈한다(본인 1명·비과세 월 20만원).
// ★ 바로 아래가 첫 광고(HomeTopAd)다 — 높이를 늘리지 말 것. 밀 수 있는 막대는 가운데 두어 광고에서 80px 넘게 떨어뜨린다.
import type { CSSProperties } from "react";
import Reels from "@/components/motion/Reels";
import { SplitBar } from "@/components/motion/Meter";
import MoneySlider from "@/components/pay/MoneySlider";
import PayQuickBox from "@/components/pay/PayQuickBox";
import { formatManwonKorean } from "@/lib/manwonFormat";
import { payColor } from "@/lib/payParts";
import { ANNUAL_SCALE, nearestIndex } from "@/lib/payScale";
import { calculateSalary2026 } from "@/lib/TaxLogic";

const START = nearestIndex(ANNUAL_SCALE, 5_000);

/** 막대의 모든 칸에서 한 달 실수령과 4대보험(만원) */
export function payTable() {
  const rows = ANNUAL_SCALE.amounts.map((manwon) => calculateSalary2026(manwon * 10_000));
  return {
    nets: rows.map((tax) => Math.round(tax.netPay / 10_000)),
    insurance: rows.map((tax) => Math.round((tax.nationalPension + tax.healthInsurance + tax.longTermCare + tax.employmentInsurance) / 10_000)),
  };
}

export default function PayQuick({ className = "" }: { className?: string }) {
  const { nets, insurance } = payTable();
  const annual = ANNUAL_SCALE.amounts[START];
  const gross = annual / 12;
  const net = nets[START].toLocaleString("ko-KR");
  const parts = [
    { label: "실수령", value: nets[START], color: payColor("net") },
    { label: "4대보험", value: insurance[START], color: payColor("pension") },
    { label: "세금", value: gross - nets[START] - insurance[START], color: payColor("tax") },
  ];
  return (
    <PayQuickBox nets={nets} insurance={insurance} style={{ "--ms-after": 4 } as CSSProperties}
      className={`grid gap-x-8 gap-y-2 border-t border-border pt-5 sm:grid-cols-3 sm:items-center lg:grid-cols-1 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0 ${className}`}>
      <div className="whitespace-nowrap">
        <p className="text-sm leading-5 text-muted-foreground sm:leading-4 lg:leading-5">연봉 <b data-q="annual" className="font-bold text-foreground">{formatManwonKorean(annual)}</b>이면 한 달에 약</p>
        <p className="mt-1 flex items-baseline gap-1 text-foreground sm:mt-0 lg:mt-1">
          <Reels text={net} className="text-4xl font-extrabold tracking-tight text-link sm:text-[1.375rem] lg:text-4xl" />
          <span className="text-lg font-bold sm:text-base lg:text-lg">만원</span>
        </p>
      </div>
      <MoneySlider hint scale={ANNUAL_SCALE} index={START} label="연봉 막대" tip={formatManwonKorean(annual)} valueText={`연봉 ${formatManwonKorean(annual)}, 한 달에 약 ${net}만원`} />
      <div>
        <SplitBar pour className="h-2.5" parts={parts} />
        <p className="mt-1.5 flex items-center gap-x-4 text-xs leading-4 text-muted-foreground sm:gap-x-2 lg:gap-x-3">
          {parts.map((part) => (
            <span key={part.label} className="flex items-center gap-1 whitespace-nowrap">
              <i aria-hidden="true" className="h-2 w-2 rounded-full" style={{ background: part.color }} />{part.label}{" "}
              <b data-q="share" className="font-semibold tabular-nums text-foreground">{`${Math.round((part.value / gross) * 100)}%`}</b>
            </span>
          ))}
        </p>
      </div>
    </PayQuickBox>
  );
}
