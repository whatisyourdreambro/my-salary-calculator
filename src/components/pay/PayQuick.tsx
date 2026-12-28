// "연봉 5,000만원이면 한 달에 약 357만원" — 막대를 밀면 바로 답하는 칸 (홈 첫 화면, 2026-12-27).
//
// "01 조건 입력 · 02 공제 확인 · 03 다음 계획" 이라는 글 세 줄이 있던 자리다(같은 높이: 휴대폰 185px, 태블릿 65px, 데스크톱 164px).
// 그때는 숫자를 보려면 계산기까지 두 화면 넘게 내려가야 했다. 더 자세한 계산(가족·비과세·항목별 공제)은 아래 계산기 몫이다.
// 마크업과 모든 칸의 금액은 서버가 만든다(계산기와 같은 함수, 본인 1명·비과세 월 20만원). 미는 일은 SlideBox, 기억은 PayQuickMemory.
// 쪽이 열릴 때 움직이는 것: 숫자 드럼 → 나눈 막대 → 손잡이 한 번. 칸째 올라오지는 않는다(첫 화면에서 한꺼번에 움직이는 것을 12개 안으로).
// ★ 바로 아래가 첫 광고(HomeTopAd)다 — 높이를 늘리지 말 것. 밀 수 있는 막대는 가운데 두어 광고에서 80px 넘게 떨어뜨린다.
import type { CSSProperties } from "react";
import Reels from "@/components/motion/Reels";
import { SplitBar } from "@/components/motion/Meter";
import MoneySlider from "@/components/pay/MoneySlider";
import PayQuickMemory from "@/components/pay/PayQuickMemory";
import SlideBox from "@/components/pay/SlideBox";
import { formatManwonKorean } from "@/lib/manwonFormat";
import { payColor } from "@/lib/payParts";
import { ANNUAL_SCALE, nearestIndex } from "@/lib/payScale";
import { calculateSalary2026 } from "@/lib/TaxLogic";
import "@/components/pay/pay.css";
import "./looks.css";

const START = nearestIndex(ANNUAL_SCALE, 5_000);

/** 막대의 모든 칸 — 연봉·한 달 실수령의 글과 나눈 막대의 끝 */
export function payTable() {
  const taxes = ANNUAL_SCALE.amounts.map((manwon) => calculateSalary2026(manwon * 10_000));
  const cut = (won: number, i: number) => Math.round((won / (ANNUAL_SCALE.amounts[i] * 10_000 / 12)) * 1000) / 1000;
  return {
    annual: ANNUAL_SCALE.amounts.map(formatManwonKorean),
    net: taxes.map((tax) => Math.round(tax.netPay / 10_000).toLocaleString("ko-KR")),
    cuts: taxes.map((tax, i) => [cut(tax.netPay, i), cut(tax.netPay + tax.nationalPension + tax.healthInsurance + tax.longTermCare + tax.employmentInsurance, i)]),
  };
}

export default function PayQuick() {
  const { annual, net, cuts } = payTable();
  const [toNet, toInsurance] = cuts[START];
  const parts = [
    { label: "실수령", value: toNet, color: payColor("net") },
    { label: "4대보험", value: toInsurance - toNet, color: payColor("pension") },
    { label: "세금", value: 1 - toInsurance, color: payColor("tax") },
  ];
  return (
    <SlideBox label="연봉으로 한 달 실수령액 보기" texts={{ annual, net }} cuts={cuts} say={["연봉 ", "annual", ", 한 달에 약 ", "net", "만원"]}
      style={{ "--ms-wait": "240ms" } as CSSProperties}
      className="grid gap-x-8 gap-y-2 border-t border-border pt-5 sm:grid-cols-3 sm:items-center lg:grid-cols-1 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
      <div className="whitespace-nowrap">
        <p className="text-sm leading-5 text-muted-foreground sm:leading-4 lg:leading-5">연봉 <b data-q="annual" className="font-bold text-foreground">{annual[START]}</b>이면 한 달에 약</p>
        <p className="mt-1 flex items-baseline gap-1 text-foreground sm:mt-0 sm:h-7 lg:mt-1 lg:h-auto">
          <span data-q="net"><Reels text={net[START]} className="text-4xl font-extrabold tracking-tight text-link sm:text-[1.375rem] sm:leading-7 pay-text-4xl" /></span>
          <span className="text-lg font-bold sm:text-base lg:text-lg">만원</span>
        </p>
      </div>
      <div>
        <MoneySlider hint scale={ANNUAL_SCALE} index={START} label="연봉 막대" valueText={`연봉 ${annual[START]}, 한 달에 약 ${net[START]}만원`} />
      </div>
      <div>
        {/* 읽어 주는 글은 바로 아래 줄에 있고, 그 글은 미는 대로 바뀐다 */}
        <div aria-hidden="true" className="ms-quick-bar"><SplitBar pour className="h-2.5" parts={parts} /></div>
        <p className="ms-quick-shares mt-1.5 flex items-center gap-x-4 text-xs leading-4 text-muted-foreground sm:gap-x-2 lg:gap-x-3">
          {parts.map((part) => (
            <span key={part.label} className="flex items-center gap-1 whitespace-nowrap">
              <i aria-hidden="true" className="h-2 w-2 rounded-full" style={{ background: part.color }} />{part.label}{" "}
              <b data-q="share" className="font-semibold tabular-nums text-foreground">{`${Math.round(part.value * 100)}%`}</b>
            </span>
          ))}
        </p>
      </div>
      <PayQuickMemory />
    </SlideBox>
  );
}
