// 금액을 고르는 막대 (2026-12-27, 구역 A). 눈금은 src/lib/payScale.ts, 그림은 ../calc/slider.css 의 .ms-slide.
//
// 손가락과 마우스는 계산기 막대와 같은 slideHand 가 받는다(2026-12-28): 톡 누르면 그 자리로, 옆으로 밀면 따라오고, 위아래로 밀면 쪽이 넘어간다.
// 종전에는 진짜 range 칸에 맡겨, 막대 위에서 쪽을 넘기기만 해도 고른 연봉이 바뀌었다. range 칸은 키보드와 화면 읽기 도구의 것이다.
// 누르고 있는 동안 손잡이 위에 금액(tip)이 뜨고, 단추나 키보드로 값을 바꾸면 손잡이가 미끄러진다.
// 훅이 없어 서버에서도 그린다: 쓰는 쪽이 onIndex 를 주면 값이 정해진 입력, 안 주면 defaultValue 로 시작한다(SlideBox).
import type { CSSProperties, ReactNode } from "react";
import SlideGrip from "@/components/calc/SlideGrip";
import { nearestIndex, type PayScale } from "@/lib/payScale";
import "@/components/calc/slider.css";

interface MoneySliderProps {
  scale: PayScale;
  index: number;
  /** 입력의 이름 — 옆 입력 칸의 이름과 달라야 한다("연봉 막대") */
  label: string;
  /** 화면 읽기 도구가 읽는 값 — "연봉 5,000만원, 한 달에 약 357만원" */
  valueText: string;
  /** 누르고 있을 때 손잡이 위에 뜨는 글. 막대 바로 위에 같은 금액이 적혀 있으면 주지 않는다(말풍선이 그 글을 가린다) */
  tip?: ReactNode;
  onIndex?: (index: number) => void;
  /** 첫 화면에서 손잡이가 한 번 움직여 밀 수 있음을 보인다 */
  hint?: boolean;
  className?: string;
}

export default function MoneySlider({ scale, index, label, valueText, tip, onIndex, hint, className = "" }: MoneySliderProps) {
  const last = scale.amounts.length - 1;
  return (
    <SlideGrip className={`ms-slide ${className}`} data-ms-hint={hint ? "" : undefined} style={{ "--v": (index / last).toFixed(4), ...(!scale.ticks.length && { "--y": "1.375rem" }) } as CSSProperties}>
      {/* autoComplete off: 뒤로 왔을 때 브라우저가 막대 값만 되살려 옆의 금액과 어긋나지 않게 */}
      <input className="ms-focus-inset" type="range" autoComplete="off" min={0} max={last} step={1} aria-label={label} aria-valuetext={valueText}
        {...(onIndex ? { value: index, onChange: (event: React.ChangeEvent<HTMLInputElement>) => onIndex(Number(event.target.value)) } : { defaultValue: index })} />
      <i aria-hidden="true" className="ms-hand" />
      <span aria-hidden="true" className="ms-slide-line"><i /></span>
      {scale.ticks.length > 0 && <span aria-hidden="true" className="ms-slide-ticks">
        {scale.ticks.map(([manwon, text]) => <span key={manwon} style={{ "--at": nearestIndex(scale, manwon) / last } as CSSProperties}>{text}</span>)}
      </span>}
      <span aria-hidden="true" className="ms-slide-run"><i />{tip && <b>{tip}</b>}</span>
    </SlideGrip>
  );
}
