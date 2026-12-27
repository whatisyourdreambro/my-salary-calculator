"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "@/components/AppLink";
import { Dog, Cat, Ghost, RefreshCw, Download, AlertTriangle, Flame } from "lucide-react";
import Slider from "@/components/calc/Slider";
import MemeCoinChart from "@/components/charts/MemeCoinChart";
import Cheer from "@/components/play/Cheer";
import KeepPlace from "@/components/play/KeepPlace";
import Toast from "@/components/play/Toast";
import styles from "@/components/play/play.module.css";
import ResultSharePanel from "@/components/ResultSharePanel";
import { InArticleAd } from "@/components/AdPlacement";

const INITIAL_CAPITAL = 1_000_000;
const STEP = 100_000;
const fmt = (n: number) => n.toLocaleString("ko-KR");

type CoinId = "doge" | "cat" | "ghost";

const coins = [
  {
    id: "doge" as CoinId,
    name: "DOGE",
    fullName: "댕댕코인",
    icon: Dog,
    color: "#F59E0B",
    badge: "고위험",
    badgeColor: "bg-amber-500/20 text-amber-400 border-amber-500/30",
    desc: "일론 트윗 하나에 화성 가거나 지옥 감. 예측 불가 그 자체.",
    volatility: "★★★☆☆",
  },
  {
    id: "cat" as CoinId,
    name: "CAT",
    fullName: "냥냥코인",
    icon: Cat,
    color: "#EC4899",
    badge: "극위험",
    badgeColor: "bg-pink-500/20 text-pink-400 border-pink-500/30",
    desc: "9개의 목숨을 가진 코인. 지금 몇 번째 목숨인지 개발자도 모름.",
    volatility: "★★★★☆",
  },
  {
    id: "ghost" as CoinId,
    name: "GHOST",
    fullName: "유령코인",
    icon: Ghost,
    color: "#8B5CF6",
    badge: "사기의심",
    badgeColor: "bg-purple-500/20 text-purple-400 border-purple-500/30",
    desc: "실체 없음. 근데 다들 삼. 이게 바로 코인의 본질.",
    volatility: "★★★★★",
  },
] as const;

const EVENTS = [
  { desc: "🚀 일론 머스크: 'DOGE to the Moon!' 트윗 폭발", effect: { doge: 5.2, cat: 0.6, ghost: 0.9 }, type: "pump" as const },
  { desc: "📉 SEC '모든 밈코인 상장폐지 검토' 긴급 성명", effect: { doge: 0.12, cat: 0.08, ghost: 0.05 }, type: "dump" as const },
  { desc: "💀 냥냥코인 개발팀 잠적... 러그풀 강력 의심", effect: { doge: 1.1, cat: 0.01, ghost: 1.3 }, type: "scam" as const },
  { desc: "🔥 유령코인, 글로벌 빅테크 인수설 (찌라시 폭발)", effect: { doge: 0.7, cat: 0.8, ghost: 11.0 }, type: "pump" as const },
  { desc: "🐳 글로벌 고래 전 종목 매집! 시장 전체 폭등!", effect: { doge: 2.1, cat: 2.8, ghost: 1.9 }, type: "pump" as const },
  { desc: "🏛️ 한국 금감원: '밈코인 전면 거래 제한' 경고", effect: { doge: 0.3, cat: 0.25, ghost: 0.2 }, type: "dump" as const },
  { desc: "🌊 비트코인 40% 폭락! 알트코인 전멸 직전", effect: { doge: 0.15, cat: 0.1, ghost: 0.08 }, type: "dump" as const },
  { desc: "🎰 거래소 해킹 발생! 냥냥코인 자산 95% 증발", effect: { doge: 0.9, cat: 0.05, ghost: 0.85 }, type: "scam" as const },
  { desc: "📺 BBC: '댕댕코인, 국가 공식 통화 채택 논의'", effect: { doge: 7.3, cat: 1.2, ghost: 0.7 }, type: "pump" as const },
  { desc: "🌍 G20 공동성명: '밈코인 국제 규제 착수'", effect: { doge: 0.2, cat: 0.3, ghost: 0.15 }, type: "dump" as const },
];

export default function MemeCoinPage() {
  const [step, setStep] = useState<"invest" | "analyzing" | "result">("invest");
  const [investments, setInvestments] = useState<Record<CoinId, number>>({ doge: 0, cat: 0, ghost: 0 });
  const [result, setResult] = useState<{
    event: typeof EVENTS[0];
    portfolio: Record<CoinId, number>;
    finalValue: number;
    profit: number;
    profitRate: number;
    chartData: { time: string; value: number }[];
  } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const shareRef = useRef<HTMLDivElement>(null);
  // 사라지는 중인 매수 버튼을 한 번 더 눌러도 결과가 두 번 나오지 않게 한다
  const simulationTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (simulationTimer.current !== null) clearTimeout(simulationTimer.current);
  }, []);

  const totalInvested = (Object.values(investments) as number[]).reduce((a, b) => a + b, 0);
  const remaining = INITIAL_CAPITAL - totalInvested;

  /** 한 코인에 넣는 돈 — 남은 돈보다 많이는 못 넣는다 */
  const put = (id: CoinId, amount: number) =>
    setInvestments(prev => {
      const others = (Object.entries(prev) as [CoinId, number][]).reduce((sum, [key, value]) => (key === id ? sum : sum + value), 0);
      return { ...prev, [id]: Math.max(0, Math.min(amount, INITIAL_CAPITAL - others)) };
    });

  const runSimulation = () => {
    if (totalInvested === 0 || simulationTimer.current !== null) return;
    // 내용이 짧아지며 아래 광고가 손가락 밑으로 올라오지 않게, 바꾸기 전에 맨 위로 간다
    window.scrollTo({ top: 0, behavior: "instant" });
    setStep("analyzing");
    simulationTimer.current = setTimeout(() => {
      simulationTimer.current = null;
      const event = EVENTS[Math.floor(Math.random() * EVENTS.length)];
      const portfolio = {} as Record<CoinId, number>;
      coins.forEach(c => {
        portfolio[c.id] = Math.floor(investments[c.id] * event.effect[c.id]);
      });
      const finalValue = (Object.values(portfolio) as number[]).reduce((a, b) => a + b, 0);
      const profit = finalValue - totalInvested;
      const profitRate = totalInvested > 0 ? (profit / totalInvested) * 100 : 0;
      const base = totalInvested;
      const chartData = [
        { time: "09:00", value: base },
        { time: "10:30", value: Math.round(base * (0.88 + Math.random() * 0.24)) },
        { time: "12:00", value: Math.round(base * (0.75 + Math.random() * 0.5)) },
        { time: "14:00", value: Math.round(base * (0.6 + Math.random() * 0.8)) },
        { time: "15:30", value: Math.round(finalValue * (0.85 + Math.random() * 0.1)) },
        { time: "17:00", value: finalValue },
      ];
      setResult({ event, portfolio, finalValue, profit, profitRate, chartData });
      setStep("result");
    }, 1700);
  };

  const reset = () => {
    setStep("invest");
    setInvestments({ doge: 0, cat: 0, ghost: 0 });
    setResult(null);
  };

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const captureResultImage = async (): Promise<Blob | null> => {
    if (!shareRef.current) return null;
    const { default: html2canvas } = await import("@/lib/captureElement");
    const canvas = await html2canvas(shareRef.current, { scale: 2, useCORS: true, backgroundColor: "#0D1117" });
    return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  };

  const handleSaveImage = async () => {
    if (!shareRef.current) return;
    try {
      const { default: html2canvas } = await import("@/lib/captureElement");
      const canvas = await html2canvas(shareRef.current, { scale: 2, useCORS: true, backgroundColor: "#0D1117" });
      const a = document.createElement("a");
      a.download = "meme-coin-result.png";
      a.href = canvas.toDataURL("image/png");
      a.click();
      showToast("이미지 저장 완료!");
    } catch {
      showToast("이미지 저장에 실패했습니다.");
    }
  };

  const isProfit = result ? result.profit >= 0 : true;

  return (
    <main className="w-full min-h-screen bg-[#0D1117] text-white font-sans tabular-nums overflow-hidden relative">
      {/* Matrix grid background */}
      <div className="fixed inset-0 opacity-[0.04] pointer-events-none bg-[linear-gradient(rgba(0,255,65,.5)_1px,transparent_1px),linear-gradient(90deg,rgba(0,255,65,.5)_1px,transparent_1px)] bg-[size:40px_40px]" />

      {/* Top accent */}
      <div className="fixed top-0 left-0 w-full h-0.5 bg-gradient-to-r from-transparent via-green-400 to-transparent z-50" />

      <div className="relative z-10 max-w-4xl mx-auto px-4 pt-28 pb-20">

        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-green-500/30 bg-green-500/10 text-green-400 text-xs font-bold mb-5">
            <span className="w-1.5 h-1.5 bg-green-400 rounded-full" />
            가상 시장 시나리오: 극도의 탐욕 🔥
          </div>
          <h1 className="text-5xl md:text-7xl font-black tracking-tighter mb-3">
            <span className="text-white">밈코인</span>{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-300">모의투자</span>
          </h1>
          <p className="text-gray-400 text-lg">100만원으로 인생역전? 가즈아! 🚀</p>
        </div>

          {/* ─── STEP: INVEST ─── */}
          {step === "invest" && (
            <div key="invest" className="space-y-4">
              {/* 지갑 — 남은 돈과, 코인마다 얼마를 넣었는지 한 줄로 */}
              <div className="bg-[#161B22] border border-[#30363D] rounded-2xl px-5 py-4">
                <p className="flex items-baseline justify-between gap-3">
                  <span className="text-sm font-bold text-gray-300">남은 돈</span>
                  <span className="whitespace-nowrap text-3xl font-black tracking-tight text-white">{fmt(remaining)}<span className="ml-1 text-lg text-gray-400">원</span></span>
                </p>
                <div aria-hidden="true" className="mt-3 flex h-4 overflow-hidden rounded-full bg-[#30363D]">
                  {coins.map(c => <i key={c.id} className="block h-full transition-[width] duration-200" style={{ width: `${(investments[c.id] / INITIAL_CAPITAL) * 100}%`, backgroundColor: c.color }} />)}
                </div>
                <p className="mt-2 text-sm text-gray-400">{totalInvested ? `코인에 ${fmt(totalInvested)}원을 넣었습니다.` : "아래에서 막대를 밀어 코인에 돈을 넣어 보세요."}</p>
              </div>

              {/* Coins Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {coins.map(coin => {
                  const invested = investments[coin.id];
                  const Icon = coin.icon;
                  return (
                    <div
                      key={coin.id}
                      className="relative rounded-2xl border border-[#30363D] bg-[#161B22] p-4"
                      style={{ "--foreground": "0 0% 100%", "--border": "215 12% 26%", "--card": "215 21% 11%" } as CSSProperties}
                    >
                      <div className="flex items-center gap-3">
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full" style={{ backgroundColor: `${coin.color}22` }}>
                          <Icon aria-hidden className="w-5 h-5" style={{ color: coin.color }} />
                        </span>
                        <p className="min-w-0 flex-1 whitespace-nowrap">
                          <span className="block text-lg font-black leading-6 text-white">{coin.fullName}</span>
                          <span className="block text-xs text-gray-400">변동성 <span className="tracking-widest text-yellow-400">{coin.volatility}</span></span>
                        </p>
                        {/* 640~767px 세 칸에서는 이름 옆에 자리가 없다 — 카드 위 모서리에 걸친다 */}
                        <span className="shrink-0 rounded-full bg-[#161B22] sm:max-lg:absolute sm:max-lg:-top-2.5 sm:max-lg:right-3">
                          <span className={`block rounded-full border px-2 py-0.5 text-xs font-bold ${coin.badgeColor}`}>{coin.badge}</span>
                        </span>
                      </div>
                      <p className="mt-2 break-keep text-sm leading-5 text-gray-300 sm:min-h-[3.75rem]">{coin.desc}</p>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <p className="text-xl font-black text-white">{fmt(invested)}<span className="ml-1 text-sm font-normal text-gray-400">원</span></p>
                        <button
                          type="button"
                          aria-label={`${coin.fullName}에 남은 돈 모두 넣기`}
                          onClick={() => { if (remaining) put(coin.id, invested + remaining); }}
                          aria-disabled={remaining === 0}
                          className="min-h-11 rounded-xl border px-3 text-sm font-bold transition aria-disabled:opacity-40"
                          style={{ borderColor: `${coin.color}80`, color: "#fff", background: `${coin.color}26` }}
                        >
                          모두 넣기
                        </button>
                      </div>
                      <Slider label={`${coin.fullName}에 넣는 돈`} min={0} max={INITIAL_CAPITAL} step={STEP} value={invested} text={`${fmt(invested)}원`} onChange={(amount) => put(coin.id, amount)} />
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={runSimulation}
                disabled={totalInvested === 0}
                className="flex min-h-16 w-full items-center justify-center rounded-2xl bg-gradient-to-r from-green-500 to-emerald-400 text-xl font-black text-black shadow-[0_0_30px_rgba(34,197,94,0.25)] transition active:scale-[0.98] disabled:from-[#30363D] disabled:to-[#30363D] disabled:text-gray-200 disabled:shadow-none"
              >
                {totalInvested ? "사고 하루 뒤 보기 🚀" : "먼저 코인에 돈을 넣어 주세요"}
              </button>

              {/* Risk Warning */}
              <div className="flex items-start gap-3 p-4 bg-yellow-500/5 border border-yellow-500/20 rounded-xl">
                <AlertTriangle className="w-4 h-4 text-yellow-500 mt-0.5 shrink-0" />
                <p className="text-yellow-500/80 text-xs leading-relaxed">
                  이것은 재미용 모의투자입니다. 실제 코인 투자는 원금 손실 위험이 있으므로 신중하게 결정하세요.
                </p>
              </div>
            </div>
          )}

          {/* ─── STEP: ANALYZING ─── 하루가 지나가는 동안 선 하나가 그어진다 */}
          {step === "analyzing" && (
            <div key="analyzing" role="status" className="flex flex-col items-center justify-center py-24 text-center">
              <svg aria-hidden="true" viewBox="0 0 240 110" className={`mb-6 w-64 text-green-400 ${styles.line} ${styles.long}`}>
                <path d="M6 104h228" style={{ stroke: "#30363D" }} /><path pathLength="100" d="M8 70 34 52 52 78 80 30 104 60 126 22 150 84 176 40 204 66 232 18" />
              </svg>
              <h2 className="text-2xl font-black text-white mb-2">시장 분석 중...</h2>
              <p className="text-green-400 text-sm">하루가 지나는 동안 고래들의 움직임을 포착하고 있습니다</p>
            </div>
          )}

          {/* ─── STEP: RESULT ─── */}
          {step === "result" && result && (
            // 안에 광고가 있어 이 상자에는 등장 움직임을 두지 않는다 (BRAND-15) — 소식 카드만 튀어나온다
            <div key="result" className="space-y-5">
              <KeepPlace on />
              {/* Capture zone */}
              <div ref={shareRef} data-share-color-scope className="text-white space-y-5 bg-[#0D1117] p-4 rounded-2xl">
                {/* Event Banner */}
                <div className={`relative p-5 rounded-2xl border text-center ${styles.reveal} ${
                  result.event.type === "pump"
                    ? "bg-green-500/10 border-green-500/30"
                    : result.event.type === "scam"
                    ? "bg-orange-500/10 border-orange-500/30"
                    : "bg-red-500/10 border-red-500/30"
                }`}>
                  <h2 className={`text-2xl sm:text-3xl font-black mb-2 ${
                    result.event.type === "pump" ? "text-green-400" :
                    result.event.type === "scam" ? "text-orange-400" : "text-red-400"
                  }`}>
                    {result.event.type === "pump" ? "🚀 달까지 갑니다!" :
                     result.event.type === "scam" ? "⚠️ 먹튀 의심!" : "📉 시장 폭락!"}
                  </h2>
                  <p className="text-gray-300 font-bold">{result.event.desc}</p>
                  {isProfit && <Cheer after={700} reach={90} />}
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-2 sm:gap-4">
                  {[
                    { label: "최종 평가액", value: `${fmt(result.finalValue)}원`, color: isProfit ? "text-green-400" : "text-red-400" },
                    { label: "수익/손실", value: `${result.profit >= 0 ? "+" : ""}${fmt(result.profit)}원`, color: isProfit ? "text-green-400" : "text-red-400" },
                    { label: "수익률", value: `${result.profitRate >= 0 ? "+" : ""}${result.profitRate.toFixed(1)}%`, color: isProfit ? "text-green-400" : "text-red-400" },
                  ].map(s => (
                    <div key={s.label} className="bg-[#161B22] border border-[#30363D] rounded-xl px-1 py-4 text-center">
                      <p className="text-gray-400 text-xs mb-1">{s.label}</p>
                      <p className={`whitespace-nowrap text-sm min-[390px]:text-base sm:text-xl font-black ${s.color}`}>{s.value}</p>
                    </div>
                  ))}
                </div>

                {/* Chart */}
                <div className="bg-[#161B22] border border-[#30363D] rounded-xl p-4 h-52">
                  <MemeCoinChart data={result.chartData} totalInvested={totalInvested} isProfit={isProfit} />
                </div>

                {/* Coin breakdown */}
                <div className="grid grid-cols-3 gap-3">
                  {coins.map(coin => {
                    const Icon = coin.icon;
                    const orig = investments[coin.id];
                    const final = result.portfolio[coin.id];
                    const diff = final - orig;
                    const diffPct = orig > 0 ? ((diff / orig) * 100).toFixed(0) : "—";
                    return (
                      <div key={coin.id} className="bg-[#161B22] border border-[#30363D] rounded-xl p-3 text-center">
                        <Icon className="w-5 h-5 mx-auto mb-1.5" style={{ color: coin.color }} />
                        <p className="text-gray-400 text-xs font-bold">{coin.fullName}</p>
                        <p className="text-white text-sm font-black mt-1">{fmt(final)}<span className="text-gray-500 text-xs">원</span></p>
                        {orig > 0 && (
                          <p className={`text-xs font-bold mt-0.5 ${diff >= 0 ? "text-green-400" : "text-red-400"}`}>
                            {diff >= 0 ? "+" : ""}{diffPct}%
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 결과 인접 광고 */}
              <InArticleAd />

              {/* Share section */}
              <div className="bg-[#161B22] border border-[#30363D] rounded-2xl p-5">
                <p className="text-sm font-bold text-center mb-1">🚀 친구에게 자랑하기</p>
                <p className="text-xs text-gray-500 text-center mb-4">결과를 공유하고 친구들도 도전하게 해보세요!</p>
                <button
                  onClick={handleSaveImage}
                  className="w-full flex items-center justify-center gap-2 py-4 rounded-xl bg-[#21262D] hover:bg-[#30363D] text-gray-300 hover:text-white transition-all text-sm font-bold"
                >
                  <Download className="w-5 h-5" />
                  이미지 저장
                </button>
                <ResultSharePanel resultKey={JSON.stringify([investments, result])}
                  title={`밈코인 모의투자 결과: 수익률 ${result.profitRate >= 0 ? "+" : ""}${result.profitRate.toFixed(1)}% ${result.profit >= 0 ? "🚀" : "💸"}`}
                  description="100만원으로 인생역전? CRYPTO PANIC 밈코인 모의투자"
                  getShareImage={captureResultImage}
                  className="justify-center mt-4"
                />
              </div>

              <button
                onClick={reset}
                className="w-full py-4 bg-[#161B22] border border-[#30363D] hover:border-green-500/40 text-gray-300 hover:text-green-400 font-bold rounded-xl transition-all flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-4 h-4" /> 다시 투자하기
              </button>

              {/* 다음 행동 유도: 한방 대신 현실적인 경제적 자유 계산 */}
              <Link
                href="/fire-calculator"
                className="w-full py-4 bg-green-500/10 border border-green-500/30 hover:bg-green-500/20 text-green-400 font-bold rounded-xl transition-all flex items-center justify-center gap-2"
              >
                <Flame className="w-4 h-4" /> 한방 말고 현실 플랜: 경제적 자유(FIRE) 계산기
              </Link>
            </div>
          )}
      </div>

      <Toast text={toast} />
    </main>
  );
}
