// 막대를 밀면 그 연봉의 세후 월급이 바로 나오는 파란 카드 (2026-12-27, 구역 F) — 직업 쪽의 "세후 실수령액 바로 계산". 서버 컴포넌트.
//
//  - 종전에는 "월 실수령액은 얼마일까요?" 라고 묻고 다른 쪽으로 가는 단추 셋이 답이었다. 여기서 바로 답하고, 단추는 고른 금액의 공제 내역으로 간다.
//  - 모든 칸의 글은 서버가 만들어 두고 미는 일은 SlideBox 가 한다(계산기를 받지 않는다). 조건은 사이트의 기본값과 같다: 본인 1명, 비과세 월 20만원.
//  - 높이는 종전 카드 안이다(휴대폰 196~220px, 460px 부터 156px) — 공식 통계 상자가 없는 직업은 여기서 1px 이라도 늘면 아래 광고가 내려간다.
import type { CSSProperties } from "react";
import Reels from "@/components/motion/Reels";
import MoneySlider from "@/components/pay/MoneySlider";
import SlideBox from "@/components/pay/SlideBox";
import { nearestIndex, type PayScale } from "@/lib/payScale";
import { getMonthlyNetEstimateManwon } from "@/lib/salaryMetadataEstimate";
import "./looks.css";

interface PaySlideProps {
  title: string;
  /** 제목을 h2 로 — 이미 있던 제목 자리일 때만(새 상자는 제목을 늘리지 않는다) */
  heading?: boolean;
  /** 누구의 연봉인지 — "간호사" */
  name: string;
  /** 막대의 양 끝과 처음 자리(만원) */
  from: number;
  to: number;
  start: number;
  /** 막대 밑에 적는 자리 — ["신입", 3700] … */
  marks: [text: string, manwon: number][];
  money: (manwon: number) => string;
  href: (manwon: number) => string;
  /** 넓은 화면에만 보이는 범위 설명 — 안 적으면 "신입 하한부터 시니어 상한까지" */
  span?: string;
  /** 다른 상자와 나란히 놓을 때 — 넓은 화면에서도 위아래로 쌓는다(높이 214px) */
  stacked?: boolean;
}

/** 칸이 예순을 넘지 않게 — 범위가 넓은 직업은 성기게 */
const stepOf = (span: number) => [50, 100, 200, 500, 1_000].find((step) => span / step <= 60) ?? 2_000;

export default function PaySlide({ title, heading = true, name, from, to, start, marks, money, href, span, stacked }: PaySlideProps) {
  const step = stepOf(to - from);
  const first = Math.floor(from / step) * step;
  const amounts = Array.from({ length: Math.ceil((to - first) / step) + 1 }, (_, i) => first + i * step);
  // 처음 자리와 표시한 자리는 눈금에 없는 금액이어도 그대로 선다
  for (const manwon of [start, ...marks.map(([, m]) => m)]) if (!amounts.includes(manwon)) amounts.push(manwon);
  amounts.sort((a, b) => a - b);
  // 가운데 표시가 옆 글과 닿을 만큼 가까우면 양 끝의 둘만 적는다
  const where = (manwon: number) => amounts.indexOf(manwon) / (amounts.length - 1);
  const shown = marks.filter(([, manwon], i) => i === 0 || i === marks.length - 1 || (where(manwon) - where(marks[i - 1][1]) > 0.17 && where(marks[i + 1][1]) - where(manwon) > 0.17));
  const scale: PayScale = { amounts, ticks: shown.map(([text, manwon]) => [manwon, text]) };
  const annual = amounts.map(money);
  const net = amounts.map((manwon) => getMonthlyNetEstimateManwon(manwon).toLocaleString("ko-KR"));
  const at = nearestIndex(scale, start);
  const Title = heading ? "h2" : "p";
  return (
    <section data-msy-module="pay-slide" className={`rounded-2xl bg-gradient-to-r wage-blue-600-2 px-6 py-4 text-white ${stacked ? "" : "mb-6 min-[460px]:grid wage-min-460px-grid-cols-0 min-[460px]:items-center min-[460px]:gap-5 sm:gap-8"}`}
      style={{ "--foreground": "0 0% 100%", "--border": "0 0% 100% / 0.32", "--card": "223 90% 47%", "--content-muted": "220 100% 94%" } as CSSProperties}>
      <div>
        <Title className="text-lg font-bold">{title}</Title>
        <p className={`mt-1 text-sm leading-5 wage-blue-100 ${stacked ? "" : "sm:leading-6"}`}>막대를 밀면 한 달에 들어오는 돈이 바뀌어요.{!stacked && <span className="max-sm:hidden">{` ${span ?? "신입 하한부터 시니어 상한까지"}, ${name} 연봉의 범위입니다.`}</span>}</p>
      </div>
      <SlideBox label="연봉으로 세후 월급 보기" texts={{ annual, net, to: amounts.map(href) }} say={["연봉 ", "annual", ", 세후 월 약 ", "net", "만원"]} className={stacked ? "mt-1.5" : "mt-1 min-[460px]:mt-0"}>
        <p className="whitespace-nowrap text-[13px] leading-5 wage-blue-100">연봉 <b data-q="annual" className="text-white">{annual[at]}</b>이면 세후 월 약</p>
        <div className="flex items-center justify-between gap-3">
          <p className="flex items-baseline gap-1 whitespace-nowrap font-bold"><span data-q="net"><Reels text={net[at]} className="text-[2rem] font-extrabold tracking-tight" /></span>만원</p>
          {/* 주소가 미는 대로 바뀐다 — next/link 는 처음 주소를 기억해 두므로 보통 링크로 둔다 */}
          <a data-q="to" href={href(amounts[at])} className="inline-flex min-h-11 shrink-0 items-center rounded-xl px-3 text-sm font-semibold text-white transition-colors wage-black-15">공제 내역 →</a>
        </div>
        <div className="mt-1.5"><MoneySlider scale={scale} index={at} label="연봉 막대" valueText={`연봉 ${annual[at]}, 세후 월 약 ${net[at]}만원`} /></div>
      </SlideBox>
    </section>
  );
}
