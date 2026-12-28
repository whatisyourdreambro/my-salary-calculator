// 연봉·월급 표 첫머리의 줄 찾기 (/table/2026·2027 × annual·monthly, 2026-12-27).
//
// 표는 177줄이고 휴대폰에서는 줄마다 카드라 6만 px 가까이 된다. 5,000만원 줄을 보려면 스무 번 넘게 밀어야 했다.
// 막대를 밀면 그 줄의 실수령이 바로 보이고, "표에서 보기"가 그 줄로 데려가 1초쯤 밝혀 준다(주소 끝 #row-5000, CSS :target).
// 값은 모두 표에 있는 그 줄의 값이다(따로 계산하지 않는다). 마크업은 서버가 그리고 미는 일은 SlideBox 가 한다.
// ★ 이 아래 표 중간과 끝에 광고가 있다 — 높이는 종전 설명 글 자리 안이다(TableHero finder: 509px 미만 두 줄 80px, 그 위 한 줄 52px).
import type { ReactNode } from "react";
import Reels from "@/components/motion/Reels";
import MoneySlider from "@/components/pay/MoneySlider";
import SlideBox from "@/components/pay/SlideBox";
import { formatManwonKorean } from "@/lib/manwonFormat";
import type { PayScale } from "@/lib/payScale";
import "@/components/pay/pay.css";
import "./looks.css";

interface TableFinderProps {
  /** 표 첫 칸의 이름 — "연봉" · "월급" */
  word: string;
  /** 표의 줄. shown: 첫 칸 금액(원), annual: 그 줄의 연봉(원), net: 월 실수령(원) */
  rows: { shown: number; annual: number; net: number }[];
  /** 막대 아래 적을 눈금(연봉 만원과 글) */
  ticks: PayScale["ticks"];
  /** 막대 아래 한 줄 — 종전 설명 글이 길어 자리가 남는 쪽(2026 연봉 표에는 없고, 2027 연봉 표는 509px 부터 자리가 난다) */
  note?: ReactNode;
}

const START = 5_000;

export default function TableFinder({ word, rows, ticks, note }: TableFinderProps) {
  // 1억까지는 모든 줄(100만원씩), 그 위는 500만원마다 — 휴대폰에서 한 칸이 3px 쯤이라 원하는 줄에 세울 수 있다
  const stops = rows.filter((row) => row.annual <= 100_000_000 || row.annual % 5_000_000 === 0);
  const scale: PayScale = { amounts: stops.map((row) => row.annual / 10_000), ticks };
  const amount = stops.map((row) => formatManwonKorean(Math.round(row.shown / 10_000)));
  const net = stops.map((row) => Math.round(row.net / 10_000).toLocaleString("ko-KR"));
  const card = scale.amounts.map((manwon) => `#row-${manwon}`);
  const line = scale.amounts.map((manwon) => `#tr-${manwon}`);
  const start = Math.max(0, scale.amounts.indexOf(START));
  const jump = "-my-2.5 min-h-11 items-center rounded-lg text-sm font-bold text-link underline underline-offset-4";
  return <>
    <SlideBox label={`${word}으로 표에서 줄 찾기`} texts={{ amount, net, card, line }} say={[`${word} `, "amount", ", 월 실수령 약 ", "net", "만원"]}
      className="mb-2 grid gap-1 sm:mb-1 pay-min-509px-grid-cols-2 min-[509px]:items-center min-[509px]:gap-6">
      <p className="flex h-6 items-center justify-between gap-2 whitespace-nowrap text-sm leading-6 text-muted-foreground min-[360px]:text-[15px] min-[509px]:h-11">
        <span className="flex items-baseline gap-1.5">
          <span>{word} <b data-q="amount" className="font-bold text-foreground">{amount[start]}</b></span>
          <span className="flex items-baseline font-bold text-foreground">→ 월&nbsp;<span data-q="net"><Reels text={net[start]} className="text-lg font-extrabold text-link min-[360px]:text-xl" /></span>만원</span>
        </span>
        <a data-q="card" href={card[start]} className={`inline-flex md:hidden ${jump}`}>표에서 보기</a>
        <a data-q="line" href={line[start]} className={`hidden md:inline-flex ${jump}`}>표에서 보기</a>
      </p>
      <MoneySlider scale={scale} index={start} label={`${word} 막대`} valueText={`${word} ${amount[start]}, 월 실수령 약 ${net[start]}만원`} />
    </SlideBox>
    {note && <p className="-mt-1 text-sm leading-5 min-[509px]:mb-2 min-[509px]:mt-0">{note}</p>}
  </>;
}

export const ANNUAL_TICKS: PayScale["ticks"] = [[2_400, "2,400만"], [5_000, "5천만"], [8_000, "8천만"], [10_000, "1억"], [20_000, "2억"]];
/** 월급 표 — 같은 줄을 열두 달로 나눈 금액으로 적는다 */
export const MONTHLY_TICKS: PayScale["ticks"] = [[2_400, "200만"], [4_800, "400만"], [7_200, "600만"], [12_000, "1천만"]];
