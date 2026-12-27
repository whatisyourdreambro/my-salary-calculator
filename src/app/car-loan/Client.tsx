"use client";

// 자동차 할부 계산기의 움직이는 부분 (2026-12-27, 구역 D) — 제목·FAQ·구조화 데이터는 page.tsx(서버)에 있다.
//  - 맨 위 답: 적정 예산과 "실수령액의 20% 안쪽인 차 몇 대". 아래 눈금자의 줄 하나가 차 한 대이고, 막대를 밀면 줄의 색이 바뀐다.
//  - 차 카드는 여섯 줄(357px)에서 네 줄로 줄이고, 갈래마다 네 대까지만 펼쳐 둔다 — 휴대폰에서 이 쪽은 39,000px 이었다.
//  - 입력 카드는 화면에 붙이지 않는다(sticky 금지): 바로 아래 사이드바 광고를 덮었다.
import { Fragment, useMemo, useState } from "react";
import { Calculator, Car as CarIcon, Gauge, Gem, Rocket, Sparkles, Truck, Wrench, Zap } from "lucide-react";
import { GuideMidAd, InArticleAd, SidebarAd } from "@/components/AdPlacement";
import AnimatedNumber from "@/components/AnimatedNumber";
import Chevron from "@/components/calc/Chevron";
import LiveAnswer from "@/components/calc/LiveAnswer";
import SlideField from "@/components/calc/SlideField";
import WonField from "@/components/calc/WonField";
import Meter from "@/components/motion/Meter";
import { calculateCarLoan, recommendCarsBySalary, type Car } from "@/lib/carLoanCalculator";
import { compactKo, digits } from "@/lib/moneyWords";

const categoryIcons: { [key: string]: React.ElementType } = {
 경차: CarIcon,
 소형: CarIcon,
 준중형: CarIcon,
 중형: CarIcon,
 준대형: CarIcon,
 "소형 SUV": Truck,
 "준중형 SUV": Truck,
 "중형 SUV": Truck,
 "대형 SUV": Truck,
 미니밴: Truck,
 "수입 소형": CarIcon,
 "수입 준중형": CarIcon,
 "수입 중형": CarIcon,
 "수입 준대형": CarIcon,
 "수입 소형 SUV": Truck,
 "수입 준중형 SUV": Truck,
 "수입 중형 SUV": Truck,
 "수입 대형 SUV": Truck,
 "수입 하이브리드": Zap,
 전기차: Zap,
 프리미엄: Gem,
 "프리미엄 SUV": Gem,
 "프리미엄 전기차": Gem,
 "수입 프리미엄": Gem,
 플래그십: Sparkles,
 스포츠카: Rocket,
 "스포츠 SUV": Rocket,
 슈퍼카: Rocket,
 "럭셔리 스포츠": Rocket,
 럭셔리: Sparkles,
};

const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;
/** 실수령액에서 차에 쓰는 돈이 이 비율을 넘으면 '주의' */
const LIMIT = 20;
/** 갈래마다 처음부터 펼쳐 두는 차 수 */
const OPEN_CARS = 4;

interface Row {
  car: Car;
  monthly: number;
  total: number;
  ratio: number;
  /** 할부금을 연 8%로 굴렸다면 */
  missed: number;
}

function CarCard({ row: { car, monthly, total, ratio, missed }, upkeep }: { row: Row; upkeep: number }) {
  const high = ratio > LIMIT;
  return (
    <div className="group relative overflow-hidden rounded-xl border border-border bg-card p-4 transition-shadow duration-300 hover:shadow-lg">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h4 className="font-bold leading-6">{car.name}</h4>
          <p className="text-[13px] tabular-nums text-muted-foreground">{won(car.price)}{high && <b className="ml-1.5 rounded bg-red-600 px-1.5 py-0.5 text-xs text-white">주의</b>}</p>
        </div>
        <p className="shrink-0 text-right">
          <span className="block text-xs leading-4 text-muted-foreground">월 할부금</span>
          <span className="block text-lg font-black leading-7 tabular-nums">{won(monthly)}</span>
        </p>
      </div>
      <div className="mt-2.5 flex items-center gap-2.5 text-xs">
        <span className="text-muted-foreground">월 실수령액 대비 지출</span>
        <div className="min-w-0 flex-1"><Meter value={ratio / 100} color={high ? "#dc2626" : "var(--pay-net)"} className="!h-1.5" /></div>
        <span className={`font-bold tabular-nums ${high ? "text-red-600 dark:text-red-400" : "text-primary"}`}>{ratio.toFixed(1)}%</span>
      </div>
      <div className="mt-2 flex flex-wrap justify-between gap-x-4 text-[13px] leading-6 tabular-nums">
        <p className="flex gap-1.5"><span className="text-muted-foreground">유지비 합계</span><span>+{won(upkeep)}</span></p>
        <p className="flex gap-1.5"><span className="text-muted-foreground">월 총 지출</span><span className="font-bold text-primary">{won(total)}</span></p>
      </div>
      <p className="mt-1 flex flex-wrap justify-between gap-x-3 text-xs leading-5 text-muted-foreground">
        <span>기회비용 (연 8% 수익 가정)</span><span className="font-medium text-electric">+{Math.round(missed / 10000).toLocaleString("ko-KR")}만원 가정 수익</span>
      </p>
    </div>
  );
}

export default function CarFinder() {
  const [annualSalary, setAnnualSalary] = useState("60,000,000");
  const [loanTerm, setLoanTerm] = useState(60); // 개월
  const [interestRate, setInterestRate] = useState(5.5);
  const [fuelCost, setFuelCost] = useState("200,000"); // 한 달
  const [insuranceCost, setInsuranceCost] = useState("1,000,000"); // 한 해

  const salary = digits(annualSalary);
  const takeHome = Math.floor(salary / 12) * 0.85;
  const upkeep = digits(fuelCost) + Math.floor(digits(insuranceCost) / 12);

  const rows = useMemo(() => recommendCarsBySalary(salary).map((car): Row => {
    const monthly = calculateCarLoan(car.price, { annualSalary: salary, loanTerm: loanTerm / 12, interestRate }).monthlyPayment;
    const total = monthly + upkeep;
    // 매달 낸 돈을 연 8%로 굴렸을 때의 수익: PMT × ((1 + r)^n − 1) / r − 낸 돈
    const r = 0.08 / 12;
    return { car, monthly, total, ratio: total / takeHome * 100, missed: monthly * (Math.pow(1 + r, loanTerm) - 1) / r - monthly * loanTerm };
  }), [salary, loanTerm, interestRate, upkeep, takeHome]);

  const groups = useMemo(() => {
    const byKind = new Map<string, Row[]>();
    for (const row of rows) byKind.set(row.car.category, [...(byKind.get(row.car.category) ?? []), row]);
    return [...byKind];
  }, [rows]);

  const easy = rows.filter((row) => row.ratio <= LIMIT);
  const top = easy.at(-1);
  // 눈금자: 왼쪽 끝이 가장 싼 차, 오른쪽 끝이 가장 비싼 차
  const low = rows[0]?.car.price ?? 0;
  const high = rows.at(-1)?.car.price ?? 1;
  const at = (price: number) => Math.min(100, Math.max(0, high > low ? (price - low) / (high - low) * 99 + 0.5 : 50));
  const ticks = (list: Row[]) => list.map(({ car }) => `M${at(car.price).toFixed(1)} 0V10`).join("");

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* 입력 */}
      <div className="lg:col-span-4 space-y-6">
        <div className="bg-card rounded-2xl shadow-xl border border-border p-5 sm:p-6">
          <div className="flex items-center gap-2 mb-5">
            <Calculator className="w-5 h-5 text-primary" />
            <h2 className="text-xl font-bold">내 조건 입력</h2>
          </div>
          <div className="space-y-6">
            <WonField id="car-salary" label="세전 연봉" value={annualSalary} onChange={setAnnualSalary} max={200_000_000} step={1_000_000} strong />
            <div className="grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-1">
              <SlideField id="car-term" label="할부 기간" value={loanTerm} min={12} max={120} step={12} text={`${loanTerm}개월`} onChange={setLoanTerm} />
              <SlideField id="car-rate" label="이자율" value={interestRate} min={0} max={20} step={0.1} text={`${interestRate}%`} onChange={setInterestRate} />
            </div>
            <div className="border-t border-border pt-5">
              <h3 className="mb-4 flex items-center gap-2 text-base font-semibold">
                <Wrench className="w-4 h-4 text-muted-foreground" />
                유지비 설정 (월 평균)
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <WonField id="car-fuel" label="예상 월 주유/충전비" value={fuelCost} onChange={setFuelCost} max={1_000_000} step={10_000} tight />
                <WonField id="car-insurance" label="연간 자동차 보험료" value={insuranceCost} onChange={setInsuranceCost} max={3_000_000} step={50_000} tight />
              </div>
            </div>
            <div className="rounded-xl bg-primary/5 p-4">
              <p className="flex flex-wrap items-baseline justify-between gap-x-3 text-[13px] font-bold text-primary">월 예상 실수령액 (약)
                <span className="text-xl font-black tabular-nums text-foreground"><AnimatedNumber value={takeHome} /> 원</span></p>
              <p className="mt-1 text-xs text-muted-foreground">* 세금 및 공제 제외 (약 15% 공제 가정)</p>
            </div>
          </div>
        </div>

        {/* Sidebar Ad — 데스크톱 전용 (모바일은 인피드 광고로 충분) */}
        <div className="hidden lg:flex justify-center">
          <SidebarAd />
        </div>
      </div>

      {/* 결과 */}
      <div className="lg:col-span-8 space-y-8">
        <div className="rounded-2xl bg-gradient-to-br from-[#0145F2] to-[#0D5BFF] p-5 text-white shadow-xl sm:p-6">
          <h3 className="text-base font-medium">차량 구매 적정 예산</h3>
          {/* 원 단위 두 값은 휴대폰에서 뒷값이 잘렸다(24,000,000 원 ~ 42,00…) — 만원 단위로 한 줄에 */}
          <div className="flex flex-wrap items-baseline gap-x-1.5 sm:gap-x-2">
            <span className="text-2xl min-[380px]:text-3xl sm:text-4xl font-bold">
              <AnimatedNumber value={Math.round(salary * 0.4 / 10000)} />
            </span>
            <span className="whitespace-nowrap text-base sm:text-xl">만원 ~</span>
            <span className="text-2xl min-[380px]:text-3xl sm:text-4xl font-bold">
              <AnimatedNumber value={Math.round(salary * 0.7 / 10000)} />
            </span>
            <span className="whitespace-nowrap text-base sm:text-xl">만원</span>
          </div>
          <p className="text-[13px] text-white/90">연봉의 40~70% 구간입니다.</p>
          {rows.length > 0 && (
            <>
              <div aria-hidden="true" className="relative mt-3 h-7">
                <span className="absolute inset-y-0 rounded bg-white/25" style={{ left: `${at(salary * 0.4)}%`, right: `${100 - at(salary * 0.7)}%` }} />
                <svg viewBox="0 0 100 10" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" fill="none" strokeWidth="2">
                  <path d={ticks(rows.filter((row) => row.ratio > LIMIT))} stroke="#fff" strokeOpacity="0.35" vectorEffect="non-scaling-stroke" />
                  <path d={ticks(easy)} stroke="#fff" vectorEffect="non-scaling-stroke" />
                </svg>
              </div>
              <p className="mt-1 flex justify-between text-xs tabular-nums text-white/90"><span>{compactKo(low)}원</span><span>{compactKo(high)}원</span></p>
              <p id="car-answer" className="mt-2 scroll-mt-44 text-sm font-bold leading-6">
                {top
                  ? <>차에 드는 돈이 실수령액의 {LIMIT}% 안쪽인 차는 <b className="font-black tabular-nums">{easy.length}대</b>, 가장 비싼 차는 {top.car.name}({compactKo(top.car.price)}원)입니다.</>
                  : <>차에 드는 돈이 모두 실수령액의 {LIMIT}%를 넘습니다. 기간을 늘리거나 더 저렴한 차를 살펴보세요.</>}
              </p>
            </>
          )}
        </div>
        <LiveAnswer to="car-answer" label={`실수령 ${LIMIT}% 안쪽`} text={`${easy.length}대`} />

        <div className="space-y-8">
          {groups.map(([category, cars], idx) => {
            const Icon = categoryIcons[category] || CarIcon;
            return (
              <Fragment key={category}>
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 bg-secondary rounded-lg">
                      <Icon className="w-5 h-5 text-foreground" />
                    </div>
                    <h3 className="text-xl font-bold">{category}</h3>
                  </div>
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    {cars.slice(0, OPEN_CARS).map((row) => <CarCard key={row.car.name} row={row} upkeep={upkeep} />)}
                  </div>
                  {cars.length > OPEN_CARS && (
                    <details className="group mt-1">
                      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-center gap-1.5 text-sm font-bold text-primary [&::-webkit-details-marker]:hidden">
                        {category} {cars.length - OPEN_CARS}대 더 보기 <Chevron />
                      </summary>
                      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        {cars.slice(OPEN_CARS).map((row) => <CarCard key={row.car.name} row={row} upkeep={upkeep} />)}
                      </div>
                    </details>
                  )}
                </div>

                {/* 카테고리 그룹 2~3개마다 인피드 광고 — InArticleAd 는 동일 슬롯 dedup 이라
                    두 번째 위치는 GuideMidAd 사용 (페이지당 슬롯 1회 정책 준수) */}
                {idx === 1 && <InArticleAd />}
                {idx === 4 && <GuideMidAd />}
              </Fragment>
            );
          })}

          {rows.length === 0 && (
            <div className="text-center py-20 bg-card rounded-2xl border border-dashed border-border">
              <Gauge className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-lg text-muted-foreground">
                추천할 수 있는 차량이 없습니다. <br />
                연봉을 조금 더 올려보세요!
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
