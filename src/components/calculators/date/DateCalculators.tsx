"use client";

import { useId, useState } from "react";
import { Calendar, Clock, Briefcase } from "lucide-react";
import ToolAnswer, { TOOL_INPUT, TOOL_LABEL, ToolCard, type ToolAnswerProps } from "@/components/calculators/ToolParts";
import { countWorkdays, workdayResultLabel } from "@/lib/koreanHolidays";

// "YYYY-MM-DD"(date input 값)를 로컬 자정으로 파싱.
// new Date("YYYY-MM-DD")는 UTC 자정으로 해석되어 UTC- 시간대에서 하루 밀리는
// off-by-one을 만든다 — split 후 로컬 생성자로 통일.
function parseLocalDate(ymd: string): Date {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(y, m - 1, d);
}
const midnight = () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
};
// 서머타임을 쓰는 지역은 하루가 23·25시간인 날이 있어 올림 대신 반올림한다
const daysBetween = (from: Date, to: Date) => Math.round((to.getTime() - from.getTime()) / 86_400_000);

function DateField({ id, label, value, onChange }: { id: string; label: string; value: string; onChange: (value: string) => void }) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={TOOL_LABEL}>{label}</label>
      <input id={id} type="date" value={value} onChange={(e) => onChange(e.target.value)} className={`${TOOL_INPUT} !px-3`} />
    </div>
  );
}

// 날짜를 고르기 전에는 답이 없으므로 서버 HTML 에 오늘 날짜가 섞이지 않는다 — 아래 세 계산은 방문자의 화면에서만 돈다.

// --- D-Day Calculator ---
export function DDayCalculator() {
  const inputId = useId();
  const [targetDate, setTargetDate] = useState("");
  const answer: Pick<ToolAnswerProps, "text" | "sub"> = { text: null };
  if (targetDate) {
    const target = parseLocalDate(targetDate);
    const days = daysBetween(midnight(), target);
    answer.text = days === 0 ? "D-Day" : days > 0 ? `D-${days}` : `D+${-days}`;
    const weeks = Math.floor(Math.abs(days) / 7);
    answer.sub = `${target.toLocaleDateString("ko-KR", { weekday: "long" })}${days ? ` · ${weeks ? `${weeks}주 ` : ""}${Math.abs(days) % 7 || !weeks ? `${Math.abs(days) % 7}일 ` : ""}${days > 0 ? "남음" : "지남"}` : " · 바로 오늘"}`;
  }
  return (
    <ToolCard icon={<Calendar className="text-primary" />} title="D-Day 계산기">
      <DateField id={inputId} label="목표 날짜" value={targetDate} onChange={setTargetDate} />
      <ToolAnswer label="결과" {...answer} hint="날짜를 고르면 며칠 남았는지 나옵니다" />
    </ToolCard>
  );
}

// --- Age Calculator ---
export function AgeCalculator() {
  const inputId = useId();
  const [birthDate, setBirthDate] = useState("");
  const today = birthDate ? midnight() : null;
  const birth = birthDate ? parseLocalDate(birthDate) : null;
  const wrong = Boolean(today && birth && birth > today);
  const answer: Pick<ToolAnswerProps, "text" | "sub" | "say"> = { text: null };
  if (today && birth && !wrong) {
    // 연 나이 = 올해 연도 − 출생 연도 (생일이 지났는지는 따지지 않는다)
    const yearAge = today.getFullYear() - birth.getFullYear();
    const birthday = (year: number) => new Date(year, birth.getMonth(), birth.getDate());
    const age = yearAge - (today < birthday(today.getFullYear()) ? 1 : 0);
    const left = daysBetween(today, birthday(today.getFullYear() + (today < birthday(today.getFullYear()) ? 0 : 1)));
    answer.text = `${age}세`;
    answer.sub = `연 나이 ${yearAge}세 · 다음 생일까지 ${left}일`;
    answer.say = `만 나이 ${age}세, 연 나이 ${yearAge}세`;
  }
  return (
    <ToolCard icon={<Clock className="text-electric" />} title="만 나이 계산기">
      <DateField id={inputId} label="생년월일" value={birthDate} onChange={setBirthDate} />
      <ToolAnswer label="만 나이" {...answer} wrong={wrong} hint={wrong ? "생년월일은 오늘이거나 오늘보다 앞선 날짜여야 합니다" : "생년월일을 고르면 만 나이와 연 나이가 나옵니다"} />
    </ToolCard>
  );
}

// --- Work Day Calculator ---
export function WorkDayCalculator() {
  const inputId = useId();
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const ready = Boolean(startDate && endDate);
  const wrong = ready && parseLocalDate(startDate) > parseLocalDate(endDate);
  // 월~금 중 2026~2027년 관공서 공휴일(대체공휴일 포함)을 뺀다 — src/lib/koreanHolidays.ts.
  // 범위 밖 연도가 섞이면 covered=false 로 그 연도 공휴일은 빠지지 않았음을 라벨에 표시한다.
  const result = ready && !wrong ? countWorkdays(parseLocalDate(startDate), parseLocalDate(endDate)) : null;
  return (
    <ToolCard icon={<Briefcase className="text-primary" />} title="영업일(평일) 계산기">
      <div className="ms-dates grid grid-cols-2 gap-3">
        <DateField id={`${inputId}-start`} label="시작일" value={startDate} onChange={setStartDate} />
        <DateField id={`${inputId}-end`} label="종료일" value={endDate} onChange={setEndDate} />
      </div>
      <ToolAnswer
        label={result ? workdayResultLabel(result) : ""}
        text={result && `${result.workdays}일`}
        sub={result ? `달력으로는 ${daysBetween(parseLocalDate(startDate), parseLocalDate(endDate)) + 1}일` : undefined}
        wrong={wrong}
        hint={wrong ? "종료일은 시작일과 같거나 뒤여야 합니다" : "두 날짜를 고르면 주말과 공휴일을 뺀 날수가 나옵니다"} />
    </ToolCard>
  );
}
