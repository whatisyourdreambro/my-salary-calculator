"use client";

import { useEffect, useState, useRef, type CSSProperties } from "react";
import {
  Calendar, Users, Play, RotateCcw, Settings,
  X, Heart, Frown, Meh, Download, Zap, Minus, Plus,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Cheer from "@/components/play/Cheer";
import KeepPlace from "@/components/play/KeepPlace";
import Toast from "@/components/play/Toast";
import styles from "@/components/play/play.module.css";
import ResultSharePanel from "@/components/ResultSharePanel";
import { InArticleAd } from "@/components/AdPlacement";
import { isImageDownloadRestricted } from "@/lib/inAppBrowser";

type Preference = "HOPE" | "NEUTRAL" | "NON_HOPE" | "UNAVAILABLE";

interface Person {
  id: string;
  name: string;
  maxShifts: number;
  preferences: Record<string, Preference>;
  assignedShifts: string[];
}

interface GameState {
  step: "setup" | "matrix" | "gaming" | "result";
  dates: string[];
  people: Person[];
  shiftsPerDay: number;
  currentDateIndex: number;
  isSpinning: boolean;
  logs: string[];
}

const PREF_CONFIG: Record<Preference, { icon: LucideIcon; color: string; bg: string; label: string; weight: number }> = {
  HOPE:       { icon: Heart,  color: "text-emerald-400", bg: "bg-emerald-500/20 border-emerald-500/40", label: "희망",   weight: 100 },
  NEUTRAL:    { icon: Meh,    color: "text-sky-400",     bg: "bg-sky-500/20 border-sky-500/40",         label: "가능",   weight: 10 },
  NON_HOPE:   { icon: Frown,  color: "text-amber-400",   bg: "bg-amber-500/20 border-amber-500/40",     label: "비희망", weight: 1 },
  UNAVAILABLE:{ icon: X,      color: "text-red-400",     bg: "bg-red-500/20 border-red-500/40",         label: "불가",   weight: 0 },
};

/** 그 달의 토요일·일요일 — "1/9 토" */
const weekendsOf = (monthsAhead: number) => {
  const now = new Date();
  const first = new Date(now.getFullYear(), now.getMonth() + monthsAhead, 1);
  const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  return Array.from({ length: days }, (_, i) => new Date(first.getFullYear(), first.getMonth(), i + 1))
    .filter((day) => day.getDay() % 6 === 0 && (monthsAhead > 0 || day.getDate() >= now.getDate()))
    .map((day) => `${day.getMonth() + 1}/${day.getDate()} ${day.getDay() ? "토" : "일"}`);
};

/** 수를 하나씩 줄이고 늘리는 칸 — 단추는 44px */
function Counter({ name, value, onChange, color }: { name: string; value: number; onChange: (value: number) => void; color: string }) {
  const button = "grid h-11 w-11 place-items-center rounded-lg text-gray-300 transition hover:bg-white/10 hover:text-white active:scale-90";
  return (
    <div className="text-center">
      <span className="mb-2 block text-sm font-bold text-gray-300">{name}</span>
      <div className="flex items-center rounded-xl border border-white/15 bg-black/30 p-0.5">
        <button type="button" aria-label={`${name} 줄이기`} onClick={() => onChange(Math.max(1, value - 1))} className={button}><Minus aria-hidden size={18} /></button>
        <span aria-live="polite" className={`w-9 text-2xl font-black tabular-nums ${color}`}>{value}</span>
        <button type="button" aria-label={`${name} 늘리기`} onClick={() => onChange(value + 1)} className={button}><Plus aria-hidden size={18} /></button>
      </div>
    </div>
  );
}

export default function WeekendDutyGame() {
  const [datesInput,      setDatesInput]      = useState("");
  const [peopleInput,     setPeopleInput]     = useState("");
  const [shiftsPerDay,    setShiftsPerDay]    = useState(2);
  const [defaultMaxShifts,setDefaultMaxShifts]= useState(2);
  const [toast,           setToast]           = useState<string | null>(null);

  const [gameState, setGameState] = useState<GameState>({
    step: "setup",
    dates: [],
    people: [],
    shiftsPerDay: 2,
    currentDateIndex: 0,
    isSpinning: false,
    logs: [],
  });

  const resultRef = useRef<HTMLDivElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const [previewRequest, setPreviewRequest] = useState(0);

  // 타이머는 하나만 — 앞 안내의 타이머가 뒤 안내("저장됐어요")를 일찍 지우지 않게 한다
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(toastTimer.current), []);
  const showToast = (msg: string) => {
    clearTimeout(toastTimer.current);
    setToast(msg);
    toastTimer.current = setTimeout(() => setToast(null), 2800);
  };

  // 같은 날짜를 두 번 넣으면 한 칸·한 key 를 나눠 같은 사람이 그날 두 번 뽑혔다 — 날짜만 중복 제거(동명이인은 id 가 달라 그대로)
  const parseDates  = (s: string) => [...new Set(s.split(/[\n,]/).map(d => d.trim()).filter(Boolean))];
  const parsePeople = (s: string) => s.split(/[\n,]/).map(p => p.trim()).filter(Boolean);

  const initializeMatrix = () => {
    const dates = parseDates(datesInput);
    const names = parsePeople(peopleInput);
    if (dates.length === 0 || names.length === 0) {
      showToast("⚠️ 날짜와 인원을 입력해주세요!");
      return;
    }
    const people: Person[] = names.map(name => ({
      id: Math.random().toString(36).substr(2, 9),
      name,
      maxShifts: defaultMaxShifts,
      preferences: dates.reduce((acc, date) => ({ ...acc, [date]: "NEUTRAL" }), {}),
      assignedShifts: [],
    }));
    setGameState(prev => ({ ...prev, step: "matrix", dates, people, shiftsPerDay }));
  };

  const updatePreference = (personId: string, date: string) => {
    setGameState(prev => ({
      ...prev,
      people: prev.people.map(p => {
        if (p.id !== personId) return p;
        const order: Preference[] = ["HOPE", "NEUTRAL", "NON_HOPE", "UNAVAILABLE"];
        const next = order[(order.indexOf(p.preferences[date]) + 1) % 4];
        return { ...p, preferences: { ...p.preferences, [date]: next } };
      }),
    }));
  };

  const updateMaxShifts = (personId: string, delta: number) => {
    setGameState(prev => ({
      ...prev,
      people: prev.people.map(p =>
        p.id === personId ? { ...p, maxShifts: Math.max(0, p.maxShifts + delta) } : p
      ),
    }));
  };

  const startGame = () => {
    setGameState(prev => ({ ...prev, step: "gaming", currentDateIndex: 0, logs: [] }));
  };

  const spinForDate = async () => {
    if (gameState.isSpinning) return;
    const date = gameState.dates[gameState.currentDateIndex];
    setGameState(prev => ({ ...prev, isSpinning: true }));
    await new Promise(r => setTimeout(r, 2000));

    const candidates = gameState.people.filter(p =>
      p.preferences[date] !== "UNAVAILABLE" && p.assignedShifts.length < p.maxShifts
    );

    const weighted = candidates.map(p => ({
      person: p,
      rand: Math.random() * (PREF_CONFIG[p.preferences[date]].weight + (p.maxShifts - p.assignedShifts.length) * 5),
    })).sort((a, b) => b.rand - a.rand);

    const selected = weighted.slice(0, gameState.shiftsPerDay).map(w => w.person);

    setGameState(prev => {
      const newPeople = prev.people.map(p =>
        selected.find(s => s.id === p.id)
          ? { ...p, assignedShifts: [...p.assignedShifts, date] }
          : p
      );
      const log = `${date}: ${selected.length > 0 ? selected.map(s => s.name).join(", ") : "미배정"} 선정`;
      const nextIndex = prev.currentDateIndex + 1;
      const isFinished = nextIndex >= prev.dates.length;
      return {
        ...prev,
        people: newPeople,
        currentDateIndex: isFinished ? prev.currentDateIndex : nextIndex,
        step: isFinished ? "result" : "gaming",
        isSpinning: false,
        logs: [...prev.logs, log],
      };
    });
  };

  const captureResultImage = async (): Promise<Blob | null> => {
    if (!resultRef.current) return null;
    const { default: html2canvas } = await import("@/lib/captureElement");
    const canvas = await html2canvas(resultRef.current, {
      backgroundColor: "#0D1117",
      scale: 2,
    });
    return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  };

  const handleDownload = async () => {
    if (!resultRef.current) return;
    // 네이버 앱·카카오톡 안에서는 파일 저장이 조용히 실패한다 — 아래 공유 패널의 미리보기를 열어 길게 눌러 저장하게 한다(SalaryTierCard 와 같은 방식)
    if (isImageDownloadRestricted(navigator.userAgent) && actionsRef.current?.querySelector("[data-result-share-panel]")) {
      setPreviewRequest((n) => n + 1);
      return;
    }
    showToast("📸 이미지 저장 중...");
    try {
      const { default: html2canvas } = await import("@/lib/captureElement");
      const canvas = await html2canvas(resultRef.current, {
        backgroundColor: "#0D1117",
        scale: 2,
      });
      const link = document.createElement("a");
      link.download = "당직근무표.png";
      link.href = canvas.toDataURL("image/png");
      link.click();
      showToast("✅ 이미지가 저장됐어요!");
    } catch {
      showToast("이미지를 저장하지 못했어요. 다시 시도해 주세요.");
    }
  };

  const resetAll = () => {
    setGameState({ step: "setup", dates: [], people: [], shiftsPerDay: 2, currentDateIndex: 0, isSpinning: false, logs: [] });
    setDatesInput("");
    setPeopleInput("");
    // 0 으로 되돌리지 않으면 다음 추첨 결과에서 저장을 누르지 않아도 미리보기가 저절로 열린다
    setPreviewRequest(0);
  };

  return (
    <div className="w-full max-w-6xl mx-auto min-h-screen bg-[#0D1117] text-white p-4 md:p-8 font-sans relative">
      {/* Grid background */}
      <div className="fixed inset-0 pointer-events-none opacity-5"
        style={{ backgroundImage: "linear-gradient(#4ade80 1px, transparent 1px), linear-gradient(90deg, #4ade80 1px, transparent 1px)", backgroundSize: "50px 50px" }}
      />

      {/* Header */}
      <div className="text-center mb-10 relative">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold mb-4">
          <Zap size={12} /> 공정한 당직 배정 시스템
        </div>
        <h1 className="text-4xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-sky-400 mb-3 tracking-tighter">
          주말 당직 추첨기
        </h1>
        <p className="text-gray-400 text-lg">운명의 룰렛으로 공정하게 당직을 배정하세요!</p>
      </div>

      {/* Step 1: Setup */}
      {gameState.step === "setup" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
          <div className="bg-[#191d23] border border-white/10 p-6 rounded-3xl md:p-8">
            <label htmlFor="weekend-duty-dates" className="flex items-center gap-2 text-lg font-bold text-white mb-4">
              <Calendar className="text-emerald-400" size={20} /> 대상 날짜
            </label>
            <textarea
              id="weekend-duty-dates"
              aria-describedby="weekend-duty-dates-help"
              value={datesInput}
              onChange={e => setDatesInput(e.target.value)}
              placeholder={"1/9 토\n1/10 일\n1/16 토\n1/17 일"}
              className="w-full h-28 md:h-32 bg-black/30 border border-white/10 rounded-xl p-4 text-white placeholder:text-gray-400 focus:border-emerald-500/50 outline-none resize-none font-sans tabular-nums text-sm"
            />
            <p id="weekend-duty-dates-help" className="text-xs text-gray-400 mt-2">쉼표(,)나 엔터로 구분</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {["이번 달 주말 넣기", "다음 달 주말 넣기"].map((name, monthsAhead) => (
                <button key={name} type="button" onClick={() => setDatesInput([...new Set([...parseDates(datesInput), ...weekendsOf(monthsAhead)])].join("\n"))}
                  className="min-h-11 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-sm font-bold text-emerald-300 transition hover:bg-emerald-500/20 active:scale-95">{name}</button>
              ))}
            </div>
          </div>

          <div className="bg-[#191d23] border border-white/10 p-6 rounded-3xl md:p-8">
            <label htmlFor="weekend-duty-people" className="flex items-center gap-2 text-lg font-bold text-white mb-4">
              <Users className="text-sky-400" size={20} /> 대상 인원
            </label>
            <textarea
              id="weekend-duty-people"
              aria-describedby="weekend-duty-people-help"
              value={peopleInput}
              onChange={e => setPeopleInput(e.target.value)}
              placeholder={"김철수\n이영희\n박지성\n최민준"}
              className="w-full h-28 md:h-32 bg-black/30 border border-white/10 rounded-xl p-4 text-white placeholder:text-gray-400 focus:border-sky-500/50 outline-none resize-none font-sans tabular-nums text-sm"
            />
            <p id="weekend-duty-people-help" className="text-xs text-gray-400 mt-2">쉼표(,)나 엔터로 구분</p>
          </div>

          <div className="md:col-span-2 bg-[#191d23] border border-white/10 p-6 rounded-3xl flex flex-col gap-5 items-center justify-between md:flex-row md:p-8">
            <div className="flex gap-4 md:gap-8">
              <Counter name="일일 근무 인원" value={shiftsPerDay} onChange={setShiftsPerDay} color="text-emerald-400" />
              <Counter name="기본 근무 제한" value={defaultMaxShifts} onChange={setDefaultMaxShifts} color="text-sky-400" />
            </div>
            <button
              type="button"
              onClick={initializeMatrix}
              className="min-h-14 w-full rounded-2xl bg-gradient-to-r from-emerald-500 to-sky-500 px-12 text-xl font-black text-black shadow-lg shadow-emerald-500/20 transition active:scale-[0.97] md:w-auto"
            >
              다음 단계 →
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Preference Matrix */}
      {gameState.step === "matrix" && (
        <div className={styles.next}>
          <KeepPlace on />
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl overflow-hidden mb-6">
            <div className="p-5 border-b border-white/10 flex flex-wrap justify-between items-center gap-4 bg-white/5">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <Settings className="text-gray-400" size={18} /> 근무 선호도 설정
              </h2>
              <div className="flex gap-3 text-xs font-bold flex-wrap">
                {(Object.entries(PREF_CONFIG) as [Preference, typeof PREF_CONFIG[Preference]][]).map(([key, c]) => (
                  <div key={key} className={`flex items-center gap-1.5 px-2 py-1 rounded-full border ${c.bg} ${c.color}`}>
                    <c.icon size={12} /> {c.label}
                  </div>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left [&_td]:!border-white/10 [&_th]:!border-white/10 [&_th]:!bg-[#161b22]">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="px-5 py-3 font-bold text-gray-400 text-xs uppercase sticky left-0 bg-[#0D1117] z-10">이름 / 제한</th>
                    {gameState.dates.map(date => (
                      <th key={date} className="px-4 py-3 font-bold text-center text-xs text-gray-400 uppercase min-w-[100px]">{date}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {gameState.people.map(person => (
                    <tr key={person.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                      <td className="px-3 py-2 sticky left-0 bg-[#0D1117] z-10 sm:px-5 sm:py-3">
                        <div className="flex flex-col items-start justify-between gap-1 sm:flex-row sm:items-center sm:gap-3">
                          <span className="whitespace-nowrap font-bold text-white">{person.name}</span>
                          <div className="flex items-center gap-1.5 bg-black/30 border border-white/10 rounded-lg px-2 py-1">
                            <button aria-label={`${person.name} 근무 제한 줄이기`} onClick={() => updateMaxShifts(person.id, -1)} className="h-8 w-8 rounded-md text-center text-lg text-gray-300 hover:bg-white/10 hover:text-white">-</button>
                            <span className="tabular-nums text-emerald-400 font-bold text-sm w-4 text-center">{person.maxShifts}</span>
                            <button aria-label={`${person.name} 근무 제한 늘리기`} onClick={() => updateMaxShifts(person.id, 1)} className="h-8 w-8 rounded-md text-center text-lg text-gray-300 hover:bg-white/10 hover:text-white">+</button>
                          </div>
                        </div>
                      </td>
                      {gameState.dates.map(date => {
                        const pref = person.preferences[date];
                        const cfg = PREF_CONFIG[pref];
                        const Icon = cfg.icon;
                        return (
                          <td key={date} className="px-2 py-2 text-center">
                            <button
                              aria-label={`${person.name}, ${date}: ${cfg.label}. 다음 선호도로 변경`}
                              onClick={() => updatePreference(person.id, date)}
                              className={`w-full py-2.5 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all active:scale-95 ${cfg.bg} ${cfg.color}`}
                            >
                              <Icon size={16} />
                              <span key={pref} className={`text-xs font-bold ${styles.shout}`}>{cfg.label}</span>
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex justify-between items-center">
            <button
              onClick={() => setGameState(prev => ({ ...prev, step: "setup" }))}
              className="px-6 py-3 bg-white/5 border border-white/10 rounded-xl text-gray-400 hover:text-white transition-colors font-bold text-sm"
            >
              ← 뒤로
            </button>
            <button
              type="button"
              onClick={startGame}
              className="flex min-h-14 items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-sky-500 px-8 text-xl font-black text-black shadow-lg shadow-emerald-500/20 transition active:scale-[0.97]"
            >
              <Play aria-hidden className="fill-current" size={20} /> 추첨 시작!
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Gaming */}
      {gameState.step === "gaming" && (
        <div className={`max-w-2xl mx-auto text-center ${styles.next}`}>
          <KeepPlace on />
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-[2rem] p-6 md:p-12 relative overflow-hidden">
            {/* 몇째 날인지 */}
            <div aria-hidden="true" className="absolute top-0 left-0 w-full h-1.5 bg-white/10">
              <div className="h-full bg-gradient-to-r from-emerald-500 to-sky-500 transition-[width] duration-500" style={{ width: `${(gameState.currentDateIndex / gameState.dates.length) * 100}%` }} />
            </div>

            <div className="mb-1 mt-2 flex justify-center gap-1.5 text-base font-bold text-gray-300"><h3 className="text-base font-bold">대상 날짜</h3><span className="tabular-nums">{gameState.currentDateIndex + 1} / {gameState.dates.length}</span></div>
            <div key={gameState.currentDateIndex} className={`mb-6 text-5xl md:text-7xl font-black text-white tracking-tighter ${styles.shout}`}>
              {gameState.dates[gameState.currentDateIndex]}
            </div>

            {/* 뽑는 동안 이름들이 돌고, 끝나면 방금 뽑힌 사람이 선다 */}
            <div className="mb-6 flex h-28 items-center justify-center">
              {gameState.isSpinning ? (
                <div aria-hidden="true" className="flex flex-wrap items-center justify-center gap-2">
                  {Array.from({ length: Math.min(gameState.shiftsPerDay, 4) }, (_, i) => (
                    <div key={i} className={styles.reel} style={{ "--i": i } as CSSProperties}>
                      <div>{Array.from({ length: 5 }, (_, n) => <p key={n}>{gameState.people[(n * 3 + i) % gameState.people.length].name}</p>)}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <p role="status" key={gameState.logs.length} className={`text-xl font-black text-emerald-300 ${gameState.logs.length ? styles.tile : ""}`}>
                  {gameState.logs.at(-1) ?? "단추를 누르면 첫날부터 뽑습니다."}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={spinForDate}
              disabled={gameState.isSpinning}
              className="min-h-16 w-full rounded-2xl bg-gradient-to-r from-emerald-500 to-sky-500 text-2xl font-black text-black shadow-lg shadow-emerald-500/20 transition active:scale-[0.98] disabled:opacity-60"
            >
              {gameState.isSpinning ? "🎲 추첨 중..." : "🎯 추첨!"}
            </button>
          </div>

          {/* Log */}
          {gameState.logs.length > 0 && (
            <div className="mt-6 bg-black/40 border border-white/10 rounded-2xl p-5 text-left max-h-44 overflow-y-auto font-sans tabular-nums text-sm">
              {gameState.logs.map((log, i) => (
                <div key={i} className="text-emerald-400 mb-1">
                  &gt; {log}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Step 4: Result */}
      {gameState.step === "result" && (
        // 이 상자 안에 광고가 있다 — 광고를 감싼 상자에는 등장 움직임을 두지 않는다. 근무표만 움직인다
        <div>
          <KeepPlace on />
          <div ref={resultRef} data-share-color-scope className={`text-white bg-[#0D1117] rounded-3xl border border-white/10 p-5 md:p-12 max-w-4xl mx-auto ${styles.reveal}`}>
            <div className="text-center mb-7">
              <div className={`relative mx-auto mb-2 w-16 text-5xl ${styles.face}`}>🎉<Cheer after={700} reach={80} /></div>
              <h2 className="text-3xl font-black text-white mb-2">최종 근무표</h2>
              <p className="text-gray-400">공정한 추첨으로 확정된 결과입니다</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mb-6">
              {gameState.dates.map((date, i) => {
                const workers = gameState.people.filter(p => p.assignedShifts.includes(date));
                return (
                  <div key={date} className={`bg-white/5 border border-white/10 rounded-2xl p-4 ${styles.tile}`} style={{ "--i": Math.min(i, 9) } as CSSProperties}>
                    <div className="text-emerald-400 font-black text-lg mb-3 pb-2 border-b border-white/10">{date}</div>
                    <div className="space-y-2">
                      {workers.map(w => (
                        <div key={w.id} className="flex items-center justify-between bg-black/30 rounded-lg px-3 py-2">
                          <span className="font-bold text-white text-sm">{w.name}</span>
                          {w.preferences[date] === "HOPE" && <Heart size={12} className="text-emerald-400" />}
                          {w.preferences[date] === "NON_HOPE" && <Frown size={12} className="text-amber-400" />}
                        </div>
                      ))}
                      {workers.length === 0 && <span className="text-gray-400 italic text-sm">배정 없음</span>}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
              <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">근무 통계</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {gameState.people.map(p => (
                  <div key={p.id} className="bg-black/30 rounded-xl p-3 flex justify-between items-center border border-white/5">
                    <span className="font-bold text-gray-300 text-sm">{p.name}</span>
                    <span className={`font-black text-lg ${p.assignedShifts.length > p.maxShifts ? "text-red-400" : "text-emerald-400"}`}>
                      {p.assignedShifts.length}
                      <span className="text-xs text-gray-400 font-normal">/{p.maxShifts}</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 결과 인접 광고 */}
          <div className="max-w-4xl mx-auto mt-6">
            <InArticleAd />
          </div>

          {/* Share & Actions — mt-8: 위 결과 인접 광고 아래 32px(2026-10-05 운영자 승인 #5, 광고 아래만) */}
          <div ref={actionsRef} className="max-w-4xl mx-auto mt-8">
            <button
              type="button"
              onClick={handleDownload}
              className="w-full flex items-center justify-center gap-2 py-4 bg-emerald-500 hover:bg-emerald-400 rounded-2xl font-bold text-black transition active:scale-[0.98]"
            >
              <Download aria-hidden size={18} /> 이미지 저장
            </button>
            <ResultSharePanel previewDescription="이미지에 근무 날짜, 참여자 이름과 배정 내역이 포함됩니다. 이 명단을 공유해도 되는지 확인한 뒤 진행하세요." resultKey={JSON.stringify([gameState])}
              title="주말 당직 추첨 완료! 머니샐러리 당직 추첨기로 공정하게 뽑았어요 🎲"
              description="운명의 룰렛으로 공정하게 당직을 배정하는 주말 당직 추첨기"
              getShareImage={captureResultImage}
              openPreviewRequest={previewRequest}
              className="justify-center mt-4"
            />
          </div>

          <div className="max-w-4xl mx-auto mt-4 flex justify-center">
            <button
              type="button"
              onClick={resetAll}
              className="flex min-h-12 items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-8 font-bold text-gray-200 transition-colors hover:bg-white/15"
            >
              <RotateCcw aria-hidden size={16} /> 다시 시작
            </button>
          </div>
        </div>
      )}

      <Toast text={toast} />
    </div>
  );
}
