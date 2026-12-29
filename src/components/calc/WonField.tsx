"use client";

// 계산기 입력 한 칸 (2026-12-27, 구역 D) — 연차수당·명절 상여·퇴직금 비교 등 여러 계산기가 저마다 갖고 있던 같은 마크업을 모았다.
//
//   <WonField id="vp-salary" label="연봉 (세전)" value={salaryFmt} onChange={setSalaryFmt} max={200_000_000} step={1_000_000} />
//   <WonField id="vp-days" label="미사용 연차 일수" value={days} onChange={setDays} unit="일" plain max={25} step={0.5} strong />
//
//  - 값은 종전처럼 글("48,000,000")로 주고받는다. plain 은 쉼표 없는 숫자(일수·%·년).
//  - 칸 오른쪽에 금액을 말로 되읽고, 아래 테두리의 손잡이를 밀 수 있다. 칸 사이는 24px(gap-y-6) 이상 — 손잡이의 아래 절반이 나온다.
//  - 높이 80px: 종전 칸(86px)보다 낮아 아래 광고가 내려가지 않는다.
import { useState, type CSSProperties } from "react";
import Slider from "@/components/calc/Slider";
import NumberInput from "@/components/NumberInput";
import { useKept } from "@/hooks/useKept";
import { readBack, room } from "@/lib/moneyWords";

interface WonFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** 막대의 양 끝과 한 눈금. 칸에는 이 밖의 숫자도 칠 수 있다 */
  min?: number;
  max: number;
  step: number;
  unit?: string;
  plain?: boolean;
  /** 이 계산기의 주인공인 칸 — 파란 테두리 */
  strong?: boolean;
  placeholder?: string;
  /** 화면 읽기 도구가 읽을 이름 — 같은 칸이 되풀이될 때 어느 묶음인지까지 */
  name?: string;
  /** 바로 위에 같은 이름이 적혀 있을 때 — 이름표를 화면에서만 숨긴다 */
  bare?: boolean;
  /** 반 폭 칸 — 되읽는 글 없이 단위만, 숫자도 조금 작게 */
  tight?: boolean;
  /** 되읽는 글을 이름 줄의 오른쪽 끝에 — 칸이 좁아(tight) 칸 안에 적을 자리가 없을 때 */
  above?: boolean;
  /** 칸 아래 설명의 id */
  describedBy?: string;
  /** 짧게 친 숫자를 만원으로 읽는 위 끝(NumberInput 의 manwonTo). 몇만 원도 적는 칸(배당금·이자)에는 1억을 준다 */
  shortTo?: number;
}

export default function WonField({ id, label, value, onChange, min = 0, max, step, unit = "원", plain, strong, placeholder = "0", tight, above, bare, name = label, describedBy, shortTo = max * 5 }: WonFieldProps) {
  const amount = Number(value.replace(/,/g, "")) || 0;
  useKept(id, value, onChange);
  // "5억"·"4천8백"을 읽는 부분은 칸에 들어갈 때 받는다 — 읽기만 하는 방문에는 실리지 않는다
  const [reader, setReader] = useState<((text: string) => string | null) | null>(null);
  const learn = () => { if (!plain && !reader) import("@/lib/parseMoney").then((m) => setReader(() => m.readAmount(max)), () => { /* 숫자는 그대로 칠 수 있다 */ }); };
  const say = above ? "" : tight ? unit : readBack(amount, unit);
  const tidy = (raw: string) => {
    if (plain) return raw.replace(/[^0-9.]/g, "");
    const digits = raw.replace(/[^0-9]/g, "");
    return digits && Number(digits).toLocaleString("ko-KR");
  };
  return (
    <div>
      <label htmlFor={id} className={bare ? "sr-only" : `mb-1.5 text-[13px] font-bold leading-5 text-muted-blue dark:text-canvas-300 ${above ? "flex justify-between gap-1 whitespace-nowrap" : "block"}`}>{above ? <><span className="truncate">{label}</span>{amount >= 10_000 && <span aria-hidden="true" className="text-link">{readBack(amount, unit)}</span>}</> : label}</label>
      <div className="relative">
        <NumberInput id={id} type="text" inputMode={plain ? "decimal" : "numeric"} allowNegative={false} enterKeyHint="done"
          readText={reader ?? undefined} manwonTo={!plain && unit === "원" && max >= 1_000_000 ? shortTo : undefined} onFocus={learn} value={value} onChange={(e) => onChange(tidy(e.target.value))} placeholder={placeholder} style={{ "--room": `${room(say)}rem` } as CSSProperties}
          aria-label={name} aria-describedby={describedBy}
          className={`w-full rounded-xl py-3 font-black leading-7 tabular-nums transition focus:outline-none focus:ring-2 focus:ring-electric/50 ${above ? "px-3 text-base" : tight ? "pl-3 pr-2 text-base min-[360px]:pr-[var(--room)]" : "pl-4 pr-[var(--room)] text-xl"} ${strong ? "border-2 border-electric bg-accent text-link" : "border border-canvas-200 bg-canvas-50 text-navy dark:border-canvas-700 dark:bg-canvas-800 dark:text-canvas-50"}`} />
        {say && <span className={`pointer-events-none absolute inset-y-0 right-3.5 items-center text-[13px] font-bold text-muted-blue dark:text-canvas-300 ${tight ? "hidden min-[360px]:flex" : "flex"}`}>{say}</span>}
        <Slider edge quiet label={label} value={amount} min={min} max={max} step={step} text="" onChange={(v) => onChange(plain ? String(v) : v.toLocaleString("ko-KR"))} />
      </div>
    </div>
  );
}
