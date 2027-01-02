// 호봉을 밀면 그 호봉의 세후 월급이 나오는 파란 카드 (2027-01-02) — 계급별 월급 쪽. 서버 컴포넌트.
//
//   <RankSlide name="대위" rows={…} at={0} estimate />
//
//  - 모습은 직업 쪽의 PaySlide 와 같다(연봉 대신 호봉을 민다). 칸마다의 글은 서버가 만들어 두고 미는 일은 SlideBox 가 한다 → 계산기를 받지 않는다.
//  - 봉급표가 공포되기 전(estimate)에는 큰 금액이 예상이라고 적고, 아래에 공포된 2026년 금액을 함께 보인다.
//  - 어느 호봉에서도 줄 수가 같다: 밀어도 아래 글이 움직이지 않는다.
import type { CSSProperties } from "react";
import Reels from "@/components/motion/Reels";
import MoneySlider from "@/components/pay/MoneySlider";
import SlideBox from "@/components/pay/SlideBox";
import type { PayScale } from "@/lib/payScale";
import "./looks.css";

export interface RankSlideRow {
  step: number;
  /** "복무 8년부터" — 없으면 빈 글 */
  when: string;
  /** 세후 월급(만원) "345" */
  net: string;
  /** 봉급(연봉제는 연봉) "3,610,000원" */
  pay: string;
  /** 한 해 세전 "5,812만원" */
  year: string;
  /** 2026년의 같은 호봉 — 봉급 "3,474,600원"과 세후 "338만원" */
  beforePay: string;
  beforeNet: string;
}

interface RankSlideProps {
  name: string;
  rows: readonly RankSlideRow[];
  at: number;
  /** 큰 금액의 해 */
  year: number;
  /** 봉급표가 공포되기 전의 예상인지 */
  estimate: boolean;
  /** 연봉제 — '봉급' 대신 '연봉' */
  annual?: boolean;
  /** 예상을 셈한 방법 한 문장 */
  basis?: string;
}

export default function RankSlide({ name, rows, at, year, estimate, annual, basis }: RankSlideProps) {
  const steps = rows.map((row) => row.step);
  const [first, last] = [steps[0], steps[steps.length - 1]];
  // 처음 자리는 양 끝과 멀 때만 적는다(글이 겹치지 않게)
  const middle = (at / (steps.length - 1) > 0.2 && at / (steps.length - 1) < 0.8) ? [steps[at]] : [];
  const scale: PayScale = { amounts: steps, ticks: [first, ...middle, last].map((step) => [step, `${step}호봉`]) };
  const pick = (key: "when" | "net" | "pay" | "year" | "beforePay" | "beforeNet") => rows.map((row) => row[key]);
  const label = rows.map((row) => `${row.step}호봉`);
  const now = rows[at];
  const word = annual ? "연봉" : "봉급";
  return (
    <section aria-labelledby="rank-slide" className="mt-6 rounded-2xl bg-gradient-to-r wage-blue-600-2 px-5 py-4 text-white sm:px-6 sm:py-5"
      style={{ "--foreground": "0 0% 100%", "--border": "0 0% 100% / 0.32", "--card": "223 90% 47%", "--content-muted": "220 100% 94%" } as CSSProperties}>
      <h2 id="rank-slide" className="text-lg font-bold">{`${name} 호봉을 골라 보세요`}</h2>
      <p className="mt-1 break-keep text-sm leading-5 wage-blue-100">막대를 밀면 한 달에 들어오는 돈이 바뀌어요.</p>
      <SlideBox label="호봉으로 세후 월급 보기" texts={{ label, when: pick("when"), net: pick("net"), pay: pick("pay"), year: pick("year"), beforePay: pick("beforePay"), beforeNet: pick("beforeNet") }}
        say={["label", ", 세후 월 약 ", "net", "만원"]} className="mt-3">
        <div className="sm:grid sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:items-end sm:gap-6">
          <div>
            <p className="whitespace-nowrap text-sm leading-5 wage-blue-100"><b data-q="label" className="text-base text-white">{label[at]}</b>{now.when && <> <span data-q="when">{now.when}</span></>}</p>
            <p className="mt-1 flex items-baseline gap-1 whitespace-nowrap font-bold">
              <span className="text-sm font-medium wage-blue-100">{estimate ? `${year}년 예상 세후 월 약` : "세후 월 약"}</span>
              <span data-q="net"><Reels text={now.net} className="text-[2rem] font-extrabold tracking-tight" /></span>만원
            </p>
          </div>
          <dl className="mt-1 space-y-0.5 text-sm leading-6 tabular-nums">
            {([
              [word, "pay", now.pay, true],
              ...(annual ? [] : [["한 해 세전", "year", now.year, true]]),
              [`2026년 ${word}`, "beforePay", now.beforePay, false],
              ["2026년 세후", "beforeNet", now.beforeNet, false],
            ] as [string, string, string, boolean][]).map(([text, key, value, strong]) => (
              <div key={key} className="flex justify-between gap-3"><dt className="shrink-0 wage-blue-100">{text}</dt><dd data-q={key} className={`whitespace-nowrap text-right ${strong ? "font-semibold" : ""}`}>{value}</dd></div>
            ))}
          </dl>
        </div>
        <div className="mt-2"><MoneySlider scale={scale} index={at} label={`${name} 호봉 막대`} valueText={`${label[at]}, 세후 월 약 ${now.net}만원`} hint /></div>
      </SlideBox>
      {basis && <p className="mt-2 break-keep text-xs leading-5 wage-blue-100">{basis}</p>}
    </section>
  );
}
