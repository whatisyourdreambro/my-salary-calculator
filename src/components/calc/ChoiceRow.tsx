// 단추로 고르는 칸 (2026-12-27) — 언제 받는지, 무엇을 떼는지처럼 몇 가지뿐인 값.
//
//   <ChoiceRow label="떼는 세율" value={rate} choices={[{ value: 33, label: "3.3%", caption: "2026년" }, …]} onChange={setRate} />
//
//  - 단추 높이는 52px 로 옆의 입력 칸과 같다. small 은 이름줄 오른쪽에 얹는 작은 것(보이는 높이 36px, 누르는 자리 44px).
//  - 고른 것은 색과 aria-pressed 로 알린다. 단추에 다 적지 못한 뜻(say)은 화면 읽기 도구가 이어서 읽는다.
import type { CalculatorChoice } from "@/lib/simpleCalculators/types";

interface ChoiceRowProps {
  label: string;
  /** 이름이 화면에 따로 적혀 있으면 그 id */
  labelId?: string;
  value: number;
  choices: readonly CalculatorChoice[];
  onChange: (choice: CalculatorChoice) => void;
  small?: boolean;
}

export default function ChoiceRow({ label, labelId, value, choices, onChange, small }: ChoiceRowProps) {
  return (
    <div role="group" {...(labelId ? { "aria-labelledby": labelId } : { "aria-label": label })} className={small ? "flex shrink-0 rounded-lg bg-secondary p-0.5" : "grid gap-1.5"} style={small ? undefined : { gridTemplateColumns: `repeat(${choices.length}, minmax(0, 1fr))` }}>
      {choices.map((choice) => {
        const { value: own, label: text, caption, say } = choice, on = own === value;
        return (
          <button key={own} type="button" aria-pressed={on} aria-label={say ? `${text} ${caption ?? ""} ${say}`.replace(/\s+/g, " ") : undefined} onClick={() => onChange(choice)}
            style={{ minHeight: small ? "2rem" : "3.25rem" }}
            className={small
              ? `relative whitespace-nowrap rounded-md px-2 text-[13px] font-bold before:absolute before:-inset-y-1.5 before:inset-x-0 ${on ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`
              : `rounded-lg border px-0.5 text-center transition-colors ${on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground hover:border-primary/40"}`}>
            {small ? text : <>
              <b className="block text-base leading-5 tabular-nums">{text}</b>
              {caption && <span className={`block whitespace-nowrap text-xs leading-4 ${on ? "" : "text-muted-foreground"}`}>{caption}</span>}
            </>}
          </button>
        );
      })}
    </div>
  );
}
