// 숫자를 치지 않고 밀기만 하는 칸 (2026-12-27, 구역 D) — 기간·이자율처럼 범위가 정해진 값.
//
//   <SlideField id="home-loan-term" label="대출 기간" value={years} min={5} max={40} step={1} text={`${years}년`} onChange={setYears} />
//
// 이름과 고른 값이 한 줄, 그 아래 44px 막대 — 모두 72px.
import Slider, { type SliderProps } from "@/components/calc/Slider";

type SlideFieldProps = Omit<SliderProps, "edge" | "quiet" | "id"> & { id: string };

export default function SlideField({ id, label, text, ...slider }: SlideFieldProps) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="break-keep text-[13px] font-bold leading-5 text-muted-blue dark:text-canvas-300">{label}</label>
        <b aria-hidden="true" className="shrink-0 text-base font-black leading-7 min-[360px]:text-lg min-[360px]:leading-7 tabular-nums text-navy dark:text-canvas-50">{text}</b>
      </div>
      <Slider id={id} label={label} text={text} {...slider} />
    </div>
  );
}
