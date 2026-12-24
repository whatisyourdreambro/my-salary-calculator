"use client";

import { useId, useState } from "react";
import { Calendar, Clock, Briefcase } from "lucide-react";
import { countWorkdays, workdayResultLabel, type WorkdayCount } from "@/lib/koreanHolidays";

// "YYYY-MM-DD"(date input 값)를 로컬 자정으로 파싱.
// new Date("YYYY-MM-DD")는 UTC 자정으로 해석되어 UTC- 시간대에서 하루 밀리는
// off-by-one을 만든다 — split 후 로컬 생성자로 통일.
function parseLocalDate(ymd: string): Date {
 const [y, m, d] = ymd.split("-").map(Number);
 return new Date(y, m - 1, d);
}

// --- D-Day Calculator ---
export function DDayCalculator() {
 const inputId = useId();
 const [targetDate, setTargetDate] = useState("");
 const [result, setResult] = useState<string | null>(null);

 const calculate = () => {
 if (!targetDate) { setResult(null); return; }
 const today = new Date();
 today.setHours(0, 0, 0, 0);
 const target = parseLocalDate(targetDate);
 target.setHours(0, 0, 0, 0);

 const diffTime = target.getTime() - today.getTime();
 // 서머타임을 쓰는 지역은 하루가 23·25시간인 날이 있어 올림 대신 반올림한다
 const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

 if (diffDays === 0) setResult("D-Day");
 else if (diffDays > 0) setResult(`D-${diffDays}`);
 else setResult(`D+${Math.abs(diffDays)}`);
 };

 return (
 <div className="bg-white rounded-3xl p-8 border border-canvas shadow-xl">
 <h2 className="text-2xl font-bold text-navy mb-6 flex items-center gap-2">
 <Calendar className="text-primary" /> D-Day 계산기
 </h2>
 <div className="space-y-6">
 <div>
 <label htmlFor={inputId} className="block text-sm font-bold text-muted-blue mb-2">목표 날짜</label>
 <input
 id={inputId}
 type="date"
 value={targetDate}
 onChange={(e) => setTargetDate(e.target.value)}
 className="w-full p-4 bg-electric border border-canvas rounded-xl text-white focus:border-primary outline-none"
 />
 </div>
 <button
 onClick={calculate}
 className="w-full py-4 bg-primary text-white font-bold rounded-xl hover:bg-slate-500 transition-colors"
 >
 계산하기
 </button>
 {result && (
 <div className="mt-6 p-6 bg-electric rounded-xl border border-canvas text-center">
 <p className="text-muted-blue mb-2">결과</p>
 <p className="text-5xl font-black text-white">{result}</p>
 </div>
 )}
 </div>
 <div className="mt-8">
 <p role="status" className="sr-only">{result ? `결과 ${result}` : ""}</p>
 </div>
 </div>
 );
}

// --- Age Calculator ---
export function AgeCalculator() {
 const inputId = useId();
 const [birthDate, setBirthDate] = useState("");
 const [result, setResult] = useState<{ age: number; yearAge: number } | null>(null);

 const calculate = () => {
 if (!birthDate) { setResult(null); return; }
 const today = new Date();
 const birth = parseLocalDate(birthDate);

 if (birth > today) {
 setResult(null);
 alert("생년월일은 오늘이거나 오늘보다 앞선 날짜여야 합니다.");
 return;
 }

 let age = today.getFullYear() - birth.getFullYear();
 const m = today.getMonth() - birth.getMonth();
 if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
 age--;
 }

 // 연 나이 = 올해 연도 − 출생 연도 (생일이 지났는지는 따지지 않는다)
 const yearAge = today.getFullYear() - birth.getFullYear();

 setResult({ age, yearAge });
 };

 return (
 <div className="bg-white rounded-3xl p-8 border border-canvas shadow-xl">
 <h2 className="text-2xl font-bold text-navy mb-6 flex items-center gap-2">
 <Clock className="text-electric" /> 만 나이 계산기
 </h2>
 <div className="space-y-6">
 <div>
 <label htmlFor={inputId} className="block text-sm font-bold text-muted-blue mb-2">생년월일</label>
 <input
 id={inputId}
 type="date"
 value={birthDate}
 onChange={(e) => setBirthDate(e.target.value)}
 className="w-full p-4 bg-electric border border-canvas rounded-xl text-white focus:border-electric outline-none"
 />
 </div>
 <button
 onClick={calculate}
 className="w-full py-4 bg-primary text-white font-bold rounded-xl hover:bg-primary transition-colors"
 >
 계산하기
 </button>
 {result && (
 <div className="mt-6 grid grid-cols-2 gap-4">
 <div className="p-6 bg-electric rounded-xl border border-canvas text-center">
 <p className="text-muted-blue mb-2">만 나이</p>
 <p className="text-4xl font-black text-electric">{result.age}세</p>
 </div>
 <div className="p-6 bg-electric rounded-xl border border-canvas text-center">
 <p className="text-muted-blue mb-2">연 나이</p>
 <p className="text-4xl font-black text-muted-blue">{result.yearAge}세</p>
 </div>
 </div>
 )}
 </div>
 <div className="mt-8">
 <p role="status" className="sr-only">{result ? `만 나이 ${result.age}세, 연 나이 ${result.yearAge}세` : ""}</p>
 </div>
 </div>
 );
}

// --- Work Day Calculator ---
export function WorkDayCalculator() {
 const inputId = useId();
 const [startDate, setStartDate] = useState("");
 const [endDate, setEndDate] = useState("");
 const [result, setResult] = useState<WorkdayCount | null>(null);

 const calculate = () => {
 if (!startDate || !endDate) { setResult(null); return; }
 // parseLocalDate: new Date("2026-09-07") 은 UTC 자정으로 파싱돼
 // UTC- 시간대(미주 등) 방문자에게 요일이 하루 밀린다(같은 파일의 D-day·만나이는
 // 이미 parseLocalDate 를 쓴다 — 이 함수만 누락돼 있었다, 2026-09-06 전수검사).
 const start = parseLocalDate(startDate);
 const end = parseLocalDate(endDate);

 // Ensure start <= end
 if (start > end) {
 setResult(null);
 alert("종료일은 시작일과 같거나 뒤여야 합니다.");
 return;
 }

 // 월~금 중 2026~2027년 관공서 공휴일(대체공휴일 포함)을 뺀다 — src/lib/koreanHolidays.ts.
 // 범위 밖 연도가 섞이면 covered=false 로 그 연도 공휴일은 빠지지 않았음을 표시한다.
 // 결과 문구는 기존 두 줄(라벨·숫자) 안에서만 바꾼다 — 결과 직하 CalcResultAd 위치 불변.
 setResult(countWorkdays(start, end));
 };

 return (
 <div className="bg-white rounded-3xl p-8 border border-canvas shadow-xl">
 <h2 className="text-2xl font-bold text-navy mb-6 flex items-center gap-2">
 <Briefcase className="text-primary" /> 영업일(평일) 계산기
 </h2>
 <div className="space-y-6">
 <div className="grid grid-cols-2 gap-4">
 <div>
 <label htmlFor={`${inputId}-start`} className="block text-sm font-bold text-muted-blue mb-2">시작일</label>
 <input
 id={`${inputId}-start`}
 type="date"
 value={startDate}
 onChange={(e) => setStartDate(e.target.value)}
 className="w-full p-4 bg-electric border border-canvas rounded-xl text-white focus:border-primary outline-none"
 />
 </div>
 <div>
 <label htmlFor={`${inputId}-end`} className="block text-sm font-bold text-muted-blue mb-2">종료일</label>
 <input
 id={`${inputId}-end`}
 type="date"
 value={endDate}
 onChange={(e) => setEndDate(e.target.value)}
 className="w-full p-4 bg-electric border border-canvas rounded-xl text-white focus:border-primary outline-none"
 />
 </div>
 </div>
 <button
 onClick={calculate}
 className="w-full py-4 bg-primary text-white font-bold rounded-xl hover:bg-primary/50 transition-colors"
 >
 계산하기
 </button>
 {result !== null && (
 <div className="mt-6 p-6 bg-electric rounded-xl border border-canvas text-center">
 <p className="text-muted-blue mb-2">{workdayResultLabel(result)}</p>
 <p className="text-5xl font-black text-white">{result.workdays}일</p>
 </div>
 )}
 </div>
 <div className="mt-8">
 <p role="status" className="sr-only">{result ? `${workdayResultLabel(result)} ${result.workdays}일` : ""}</p>
 </div>
 </div>
 );
}
