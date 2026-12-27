"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "@/components/AppLink";
import { Sparkles, RefreshCw, Scroll, Calendar, Clock, User, Star } from "lucide-react";
import Cheer from "@/components/play/Cheer";
import KeepPlace from "@/components/play/KeepPlace";
import styles from "@/components/play/play.module.css";
import ResultSharePanel from "@/components/ResultSharePanel";
import { InArticleAd } from "@/components/AdPlacement";
// --- Constants & Data ---

const YEARS = Array.from({ length: 81 }, (_, i) => 2026 - i); // 2026 down to 1946
const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);
// 음력 한 달은 길어야 30일
const daysInMonth = (year: number, month: number, calendar: "solar" | "lunar") =>
 calendar === "lunar" ? 30 : new Date(year, month, 0).getDate();
const TIMES = [
 { label: "자시 (23:30 ~ 01:29)", value: "ja" },
 { label: "축시 (01:30 ~ 03:29)", value: "chuk" },
 { label: "인시 (03:30 ~ 05:29)", value: "in" },
 { label: "묘시 (05:30 ~ 07:29)", value: "myo" },
 { label: "진시 (07:30 ~ 09:29)", value: "jin" },
 { label: "사시 (09:30 ~ 11:29)", value: "sa" },
 { label: "오시 (11:30 ~ 13:29)", value: "o" },
 { label: "미시 (13:30 ~ 15:29)", value: "mi" },
 { label: "신시 (15:30 ~ 17:29)", value: "shin" },
 { label: "유시 (17:30 ~ 19:29)", value: "yu" },
 { label: "술시 (19:30 ~ 21:29)", value: "sul" },
 { label: "해시 (21:30 ~ 23:29)", value: "hae" },
 { label: "모름", value: "unknown" },
];

// Mock Data for Deterministic Generation
const SAJU_TITLES = [
 "온화한 붉은 양", "고요한 숲의 현자", "거침없는 개척자", "지혜로운 전략가",
 "황금 들판의 수확자", "새벽을 여는 선구자", "깊은 바다의 잠룡", "태양을 품은 해바라기"
];

const TOTAL_LUCK_TEXTS = [
 "2027년 정미년은 당신에게 있어 '도약'의 해입니다. 그동안 준비해온 것들이 빛을 발하며, 주변의 인정을 받게 됩니다. 특히 상반기보다는 하반기에 운의 흐름이 더욱 강력해지니, 조급해하지 말고 꾸준히 정진하세요.",
 "'변화'의 바람이 강하게 부는 시기입니다. 익숙한 곳을 떠나 새로운 도전을 하게 될 수도 있습니다. 두려워하지 마세요. 이 변화는 당신을 더 높은 곳으로 이끌어줄 발판이 될 것입니다.",
 "안정과 평화가 깃드는 한 해입니다. 큰 굴곡 없이 평온한 나날이 이어지며, 내실을 다지기에 최적의 시기입니다. 새로운 일을 벌이기보다는 기존의 것을 지키고 가꾸는 데 집중하는 것이 좋습니다.",
 "귀인의 도움으로 어려움을 극복하는 형국입니다. 혼자 해결하려 끙끙대지 말고 주변에 손을 내미세요. 뜻밖의 인연이 당신에게 큰 행운을 가져다줄 것입니다.",
 "재물운이 폭발하는 시기입니다. 투자나 사업에서 좋은 성과를 거둘 수 있으며, 생각지 못한 횡재수도 있습니다. 다만, 들어오는 만큼 나가는 돈도 많을 수 있으니 지출 관리에 유의하세요."
];

const WEALTH_TEXTS = [
 "재물운이 상승 곡선을 그립니다. 작은 투자로 큰 이익을 얻을 수 있는 기회가 찾아옵니다. 다만, 과도한 욕심은 화를 부를 수 있으니 적절한 선에서 만족하는 지혜가 필요합니다.",
 "성실함이 곧 돈이 되는 해입니다. 요행을 바라기보다는 땀 흘려 일한 만큼 정직한 보상이 따를 것입니다. 저축을 생활화하면 연말에는 두둑한 목돈을 쥐게 될 것입니다.",
 "돈이 들어왔다 나갔다 하는 흐름이 빠릅니다. 현금 유동성은 좋으나 실속이 없을 수 있습니다. 충동구매를 자제하고, 장기적인 관점에서 자산 관리를 해야 합니다.",
 "문서운이 좋습니다. 부동산이나 주식 등 문서와 관련된 투자에서 이익을 볼 수 있습니다. 계약을 할 때는 꼼꼼히 따져보고 신중하게 결정하세요.",
 "주변 사람으로 인해 돈이 나갈 수 있습니다. 보증이나 돈 거래는 절대 금물입니다. 지갑을 닫고 내 것을 지키는 데 주력해야 합니다."
];

const CAREER_TEXTS = [
 "승진이나 이직 등 직장에서 좋은 소식이 들려옵니다. 당신의 능력을 인정받고 더 큰 책임을 맡게 될 것입니다. 리더십을 발휘하여 팀을 이끌어보세요.",
 "새로운 프로젝트나 업무를 맡게 되어 바쁜 나날을 보내게 됩니다. 몸은 고되지만 그만큼 배우는 것도 많고 성취감도 클 것입니다. 동료들과의 협업이 중요합니다.",
 "현재의 위치에서 묵묵히 최선을 다하는 것이 좋습니다. 섣불리 움직이면 오히려 손해를 볼 수 있습니다. 때를 기다리며 실력을 갈고닦으세요.",
 "창업이나 부업을 시작하기에 좋은 시기입니다. 평소 생각만 했던 아이디어가 있다면 과감하게 실행에 옮겨보세요. 철저한 준비가 성공의 열쇠입니다.",
 "직장 내 인간관계로 인해 스트레스를 받을 수 있습니다. 감정적으로 대응하기보다는 유연하게 대처하는 것이 현명합니다. 구설수에 오르지 않도록 언행을 조심하세요."
];

// --- Helper Functions ---

const getHash = (str: string) => {
 let hash = 0;
 for (let i = 0; i < str.length; i++) {
 const char = str.charCodeAt(i);
 hash = (hash << 5) - hash + char;
 hash = hash & hash; // Convert to 32bit integer
 }
 return Math.abs(hash);
};

/** 고리가 한 바퀴 그려지는 시간 */
const READING_MS = 1500;
const COLOR_DOTS: Record<string, string> = { 빨강: "#d32f2f", 파랑: "#1a66d6", 초록: "#2e7d32", 금색: "#d4a017", 하양: "#ffffff" };

// --- Component ---

export default function FortunePage() {
 const [step, setStep] = useState<"input" | "loading" | "result">("input");

 // Input State
 const [name, setName] = useState("");
 const [gender, setGender] = useState<"male" | "female">("male");
 const [year, setYear] = useState(1990);
 const [month, setMonth] = useState(1);
 const [selectedDay, setDay] = useState(1);
 const [time, setTime] = useState("unknown");
 const [calendar, setCalendar] = useState<"solar" | "lunar">("solar");
 // 31일을 고른 뒤 2월로 바꾸면 그 달의 마지막 날로 맞춘다
 const maxDay = daysInMonth(year, month, calendar);
 const day = Math.min(selectedDay, maxDay);

 // Result State
 const [resultData, setResultData] = useState<{
 title: string;
 totalLuck: string;
 wealthLuck: string;
 careerLuck: string;
 score: number;
 luckyColor: string;
 luckyNumber: number;
 } | null>(null);

 const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
 useEffect(() => () => clearTimeout(timer.current), []);

 const handleAnalyze = () => {
 if (!name.trim()) return;
 // 내용이 짧아지며 아래 광고가 손가락 밑으로 올라오지 않게, 바꾸기 전에 맨 위로 간다
 window.scrollTo({ top: 0, behavior: "instant" });
 setStep("loading");

 // Generate Deterministic Result
 const inputString = `${name}-${gender}-${year}-${month}-${day}-${time}-${calendar}`;
 const hash = getHash(inputString);

 timer.current = setTimeout(() => {
 setResultData({
 title: SAJU_TITLES[hash % SAJU_TITLES.length],
 totalLuck: TOTAL_LUCK_TEXTS[hash % TOTAL_LUCK_TEXTS.length],
 wealthLuck: WEALTH_TEXTS[(hash + 1) % WEALTH_TEXTS.length],
 careerLuck: CAREER_TEXTS[(hash + 2) % CAREER_TEXTS.length],
 score: 70 + (hash % 30), // 70 ~ 99
 luckyColor: ["빨강", "파랑", "초록", "금색", "하양"][hash % 5],
 luckyNumber: (hash % 9) + 1,
 });
 setStep("result");
 }, READING_MS);
 };

 return (
 <main className="w-full min-h-screen bg-[#1a1a1a] text-[#e5e5e5] pb-20 overflow-hidden relative font-sans pt-28">
 {/* 은은한 배경 그라데이션 (외부 텍스처 제거 — CSS 대체) */}
 <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_50%_0%,rgba(220,38,38,0.08)_0%,transparent_60%)]" />

 <div className="max-w-xl mx-auto px-4 py-12 relative z-10">
 {step === "input" && (
 <div key="input" className="space-y-8">
 <div className="text-center space-y-4 mb-12">
 <div className="inline-block p-4 rounded-full bg-primary/20 border border-canvas/50 mb-4">
 <Scroll className="w-10 h-10 text-primary" />
 </div>
 <h1 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-b from-red-400 to-red-700 tracking-tight">
 2027 정미년<br />신년운세
 </h1>
 <p className="text-gray-400 text-lg">
 붉은 양의 해, 재미로 보는 한 해 운세를 미리 확인하세요.
 </p>
 </div>

 <div className="bg-white backdrop-blur-md border border-canvas rounded-3xl p-8 shadow-2xl space-y-5">
 {/* Name Input */}
 <div className="space-y-2">
 <label htmlFor="fortune-name" className="flex items-center gap-2 text-sm font-medium text-faint-blue">
 <User size={16} /> 이름
 </label>
 <input
 id="fortune-name"
 type="text"
 value={name}
 onChange={(e) => setName(e.target.value)}
 placeholder="이름을 입력하세요"
 className="w-full bg-secondary/60 border border-canvas rounded-xl px-4 py-3 text-lg focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
 />
 </div>

 {/* Gender & Calendar Type */}
 <div className="grid grid-cols-2 gap-4">
 <div className="space-y-2">
 <label className="text-sm font-medium text-faint-blue">성별</label>
 <div role="group" aria-label="성별" className="flex bg-secondary/60 rounded-xl p-1 border border-canvas">
 {(["male", "female"] as const).map((g) => (
 <button
 key={g}
 onClick={() => setGender(g)}
 aria-pressed={gender === g}
 className={`flex-1 min-h-11 rounded-lg text-sm font-medium transition-all ${gender === g ? "bg-red-700 text-white shadow-md" : "text-faint-blue hover:text-muted-blue"
 }`}
 >
 {g === "male" ? "남성" : "여성"}
 </button>
 ))}
 </div>
 </div>
 <div className="space-y-2">
 <label className="text-sm font-medium text-faint-blue">양력/음력</label>
 <div role="group" aria-label="양력/음력" className="flex bg-secondary/60 rounded-xl p-1 border border-canvas">
 {(["solar", "lunar"] as const).map((c) => (
 <button
 key={c}
 onClick={() => setCalendar(c)}
 aria-pressed={calendar === c}
 className={`flex-1 min-h-11 rounded-lg text-sm font-medium transition-all ${calendar === c ? "bg-red-700 text-white shadow-md" : "text-faint-blue hover:text-muted-blue"
 }`}
 >
 {c === "solar" ? "양력" : "음력"}
 </button>
 ))}
 </div>
 </div>
 </div>

 {/* Date of Birth */}
 <div className="space-y-2">
 <label className="flex items-center gap-2 text-sm font-medium text-faint-blue">
 <Calendar size={16} /> 생년월일
 </label>
 <div className="grid grid-cols-[1.35fr_1fr_1fr] gap-2">
 <select
 aria-label="생년"
 value={year}
 onChange={(e) => setYear(Number(e.target.value))}
 className="min-w-0 rounded-xl border border-canvas bg-secondary/60 px-1 py-3 text-center text-base outline-none focus:border-primary min-[360px]:px-3"
 >
 {YEARS.map(y => <option key={y} value={y}>{y}년</option>)}
 </select>
 <select
 aria-label="생월"
 value={month}
 onChange={(e) => setMonth(Number(e.target.value))}
 className="min-w-0 rounded-xl border border-canvas bg-secondary/60 px-1 py-3 text-center text-base outline-none focus:border-primary min-[360px]:px-3"
 >
 {MONTHS.map(m => <option key={m} value={m}>{m}월</option>)}
 </select>
 <select
 aria-label="생일"
 value={day}
 onChange={(e) => setDay(Number(e.target.value))}
 className="min-w-0 rounded-xl border border-canvas bg-secondary/60 px-1 py-3 text-center text-base outline-none focus:border-primary min-[360px]:px-3"
 >
 {Array.from({ length: maxDay }, (_, i) => i + 1).map(d => <option key={d} value={d}>{d}일</option>)}
 </select>
 </div>
 </div>

 {/* Time of Birth */}
 <div className="space-y-2">
 <label htmlFor="fortune-birth-time" className="flex items-center gap-2 text-sm font-medium text-faint-blue">
 <Clock size={16} /> 태어난 시간
 </label>
 <select
 id="fortune-birth-time"
 value={time}
 onChange={(e) => setTime(e.target.value)}
 className="w-full bg-secondary/60 border border-canvas rounded-xl px-4 py-3 outline-none focus:border-primary"
 >
 {TIMES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
 </select>
 </div>

 <button
 onClick={handleAnalyze}
 disabled={!name.trim()}
 className="mt-4 w-full rounded-xl bg-red-700 py-4 text-xl font-bold text-white shadow-lg shadow-red-900/30 transition hover:bg-red-600 active:scale-[0.98] disabled:opacity-60"
 >
 {name.trim() ? "운세 확인하기" : "이름을 적으면 볼 수 있어요"}
 </button>
 </div>

 </div>
 )}

 {step === "loading" && (
 <div key="loading" role="status" className="flex flex-col items-center justify-center py-20 text-center">
 <div className="relative w-40 h-40 mb-12">
 <svg aria-hidden="true" viewBox="0 0 100 100" className={styles.ring} style={{ "--v": 1, "--border": "0 0% 32%", "--link": "0 84% 60%" } as CSSProperties}><circle cx="50" cy="50" r="46" pathLength="100" /><circle cx="50" cy="50" r="46" pathLength="100" /></svg>
 <span className={`absolute inset-0 flex items-center justify-center text-5xl ${styles.face}`}>🔮</span>
 </div>
 <h2 className="text-2xl font-bold mb-4 text-[#e5e5e5]">재미용 운세 문구를 준비하고 있습니다...</h2>
 <p className="text-gray-400 animate-pulse">
 {year}년 {month}월 {day}일의 기운을 읽는 중
 </p>
 </div>
 )}

 {step === "result" && resultData && (
 // 안에 광고가 있어 이 상자에는 등장 움직임을 두지 않는다 (BRAND-15) — 종이만 펼쳐진다
 <div key="result" className="space-y-8">
 <KeepPlace on />
 {/* Result Paper */}
 <div data-share-color-scope className={`bg-[#f5f5f0] text-primary rounded-sm p-6 sm:p-8 shadow-2xl relative overflow-hidden min-h-[600px] border-l-8 border-canvas ${styles.unroll}`}>
 {/* 한지 느낌 오버레이 (외부 텍스처 제거 — CSS 그라데이션 대체) */}
 <div className="absolute inset-0 opacity-40 pointer-events-none bg-[linear-gradient(135deg,rgba(0,0,0,0.03)_0%,transparent_40%,rgba(0,0,0,0.04)_100%)]" />

 {/* Stamp */}
 <div className={`absolute top-3 right-3 w-14 h-14 border-[3px] border-primary rounded-lg sm:top-6 sm:right-6 sm:w-20 sm:h-20 sm:border-4 flex items-center justify-center opacity-80 rotate-[-10deg] mix-blend-multiply pointer-events-none ${styles.stamp}`}>
 <span className="text-primary font-sans font-black text-lg sm:text-2xl">大吉</span>
 <Cheer after={1100} reach={70} />
 </div>

 <div className="relative z-10">
 <div className="text-center border-b-2 border-canvas pb-8 mb-8">
 {/* 연도 머리글: 한자(丁未年)는 사이트 서브셋 글꼴에 없어 싣지 않는다 — 검색 설명(layout)에만 (2026-11-15) */}
 <p className="text-stone-600 font-sans mb-2">2027 정미년</p>
 <h2 className="text-3xl md:text-4xl font-black mb-4 font-sans text-primary">
 {resultData.title}
 </h2>
 <div className="inline-flex items-center gap-2 px-4 py-1
 rounded-full text-sm text-stone-600">
 <span>{name}님 ({gender === 'male' ? '남' : '여'})</span>
 <span>|</span>
 <span>{year}.{month}.{day} ({calendar === 'solar' ? '양' : '음'})</span>
 </div>
 </div>

 <div className="space-y-8">
 <section>
 <h3 className="flex items-center gap-2 text-xl font-bold text-primary mb-3 font-sans">
 <Sparkles size={20} /> 총운
 </h3>
 <p className="text-lg leading-relaxed text-primary break-keep">
 {resultData.totalLuck}
 </p>
 </section>

 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
 <section>
 <h3 className="flex items-center gap-2 text-lg font-bold text-primary mb-3 font-sans">
 💰 재물운
 </h3>
 <p className="text-stone-600 break-keep text-base leading-7">
 {resultData.wealthLuck}
 </p>
 </section>
 <section>
 <h3 className="flex items-center gap-2 text-lg font-bold text-primary mb-3 font-sans">
 💼 직장/사업운
 </h3>
 <p className="text-stone-600 break-keep text-base leading-7">
 {resultData.careerLuck}
 </p>
 </section>
 </div>

 <div className="
 p-6 rounded-xl border border-canvas">
 <h4 className="font-bold text-center text-primary mb-4">행운의 아이템</h4>
 <div className="flex justify-around text-center">
 <div>
 <p className="text-xs text-stone-600 mb-1">행운의 색</p>
 <p className="inline-flex items-center gap-1.5 font-bold text-primary"><i aria-hidden="true" className="h-4 w-4 rounded-full border border-stone-400" style={{ background: COLOR_DOTS[resultData.luckyColor] }} />{resultData.luckyColor}</p>
 </div>
 <div>
 <p className="text-xs text-stone-600 mb-1">행운의 숫자</p>
 <p className="font-bold text-electric">{resultData.luckyNumber}</p>
 </div>
 <div>
 <p className="text-xs text-stone-600 mb-1">총점</p>
 <p className="font-bold text-primary text-xl">{resultData.score}점</p>
 </div>
 </div>
 </div>
 </div>
 </div>
 </div>

 {/* 결과 인접 광고 */}
 <InArticleAd />

 <div className="space-y-4">
 <button
 onClick={() => {
 setStep("input");
 setName("");
 }}
 className="w-full py-4 bg-canvas-dark hover:bg-canvas-deeper text-navy rounded-xl font-bold transition-colors flex items-center justify-center gap-2"
 >
 <RefreshCw size={20} /> 다시 하기
 </button>

 <div className="flex flex-col items-center gap-2">
 <p className="text-sm font-bold text-gray-400">결과 공유하기</p>
 <ResultSharePanel resultKey={JSON.stringify([name, gender, year, month, day, time, calendar, resultData])} title={`[2027 정미년 신년운세] ${name}님의 운세: ${resultData.title} (${resultData.score}점)`} />
 </div>

 {/* 자매 콘텐츠 상호 링크 */}
 <Link
 href="/fortune-2026"
 className="w-full py-4 bg-red-900/30 hover:bg-red-900/50 border border-red-700/40 text-red-300 rounded-xl font-bold transition-colors flex items-center justify-center gap-2"
 >
 <Star size={18} /> 직장인 재물운·연봉운도 보러가기
 </Link>

 {/* 재미 목적 면책 문구 (fortune-2026과 동일 기준) */}
 <p className="text-center text-xs text-gray-400 leading-relaxed">
 입력값을 일정한 규칙으로 조합해 미리 정한 문구와 점수를 고르는 재미용 콘텐츠입니다. 사주 명식 계산·음양력 날짜 변환이나 실제 미래 예측은 제공하지 않으며, 투자·금융 결정에 활용하지 마세요.
 </p>
 </div>
 </div>
 )}
 </div>
 </main>
 );
}
