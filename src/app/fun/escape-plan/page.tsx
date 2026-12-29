"use client";

import { useState, useMemo, useRef, type CSSProperties } from "react";
import Link from "@/components/AppLink";
import SlideField from "@/components/calc/SlideField";
import WonField from "@/components/calc/WonField";
import Toast from "@/components/play/Toast";
import styles from "@/components/play/play.module.css";
import Figure from "@/components/stats/Figure";
import {
  Coffee, Beer, Plane, Rocket, BedDouble, DoorOpen, Palmtree,
  Download, BookOpen,
} from "lucide-react";
import ResultSharePanel from "@/components/ResultSharePanel";
import { InArticleAd } from "@/components/AdPlacement";
import "./escape-plan.css";

const fmt = (n: number) => n.toLocaleString("ko-KR");
const parse = (s: string) => Number(s.replace(/[^0-9]/g, "")) || 0;

const calcTarget = (monthlyCost: number) => (monthlyCost * 12) / 0.04;

const calcYears = (
  currentAssets: number,
  monthlySaving: number,
  returnRate: number,
  targetAmount: number,
) => {
  if (currentAssets >= targetAmount) return 0;
  if (returnRate === 0) {
    const flatYears = (targetAmount - currentAssets) / (monthlySaving * 12);
    return flatYears >= 100 ? Infinity : flatYears; // 아래 복리 계산과 같은 100년 한도
  }
  const r = returnRate / 100;
  const annual = monthlySaving * 12;
  let fv = currentAssets;
  let y = 0;
  while (fv < targetAmount && y < 100) { fv = fv * (1 + r) + annual; y++; }
  return y >= 100 ? Infinity : y;
};

/** 회사에서 섬까지의 길 — 모은 만큼 사람이 걸어가 있다. 값이 바뀌면 이어서 걷는다 */
const Road = ({ percentage }: { percentage: number }) => (
  <div className="flex items-end gap-2">
    <span aria-hidden="true" className="text-2xl leading-8">🏢</span>
    <div className={styles.road} style={{ "--v": Math.min(percentage, 100) / 100 } as CSSProperties}>
      <i />
      <span><b>{percentage.toFixed(1)}%</b><Figure /></span>
    </div>
    <span aria-hidden="true" className="text-2xl leading-8">🏝️</span>
  </div>
);

export default function EscapePlanPage() {
  const [currentAssets, setCurrentAssets] = useState("50,000,000");
  const [monthlySaving, setMonthlySaving] = useState("1,500,000");
  const [monthlyCost, setMonthlyCost] = useState("3,000,000");
  const [returnRate, setReturnRate] = useState(8);
  const [toast, setToast] = useState<string | null>(null);
  const shareRef = useRef<HTMLDivElement>(null);

  const vals = useMemo(() => ({
    currentAssets: parse(currentAssets),
    monthlySaving: parse(monthlySaving),
    monthlyCost: parse(monthlyCost),
  }), [currentAssets, monthlySaving, monthlyCost]);

  const targetAmount = useMemo(() => calcTarget(vals.monthlyCost), [vals.monthlyCost]);
  // 생활비를 비우면 목표액이 0원이라 '목표액 달성'으로 나왔다 — 계산하지 않은 상태로 둔다.
  const hasTarget = targetAmount > 0;
  const yearsToTarget = useMemo(
    () => targetAmount > 0
      ? calcYears(vals.currentAssets, vals.monthlySaving, returnRate, targetAmount)
      : Infinity,
    [vals, returnRate, targetAmount],
  );
  // 월 생활비를 비우면 targetAmount 가 0 이 되어 진행률이 Infinity/NaN 으로 렌더됐다.
  const progress =
    hasTarget ? (vals.currentAssets / targetAmount) * 100 : 0;
  const escapeYear = new Date().getFullYear() + Math.floor(yearsToTarget);

  const funMetrics = [
    { name: "월요병",    value: Math.floor(yearsToTarget * 52),      icon: BedDouble, unit: "번" },
    { name: "아메리카노", value: Math.floor(yearsToTarget * 250 * 2), icon: Coffee,    unit: "잔" },
    { name: "야근 식대", value: Math.floor(yearsToTarget * 100),      icon: Beer,      unit: "번" },
    { name: "여름 휴가", value: Math.floor(yearsToTarget),            icon: Plane,     unit: "번" },
  ];

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const shareTitle = () =>
    yearsToTarget === 0
      ? "🔥 나의 회사 탈출 계획: 계산상 목표액 달성!"
      : isFinite(yearsToTarget)
        ? `🔥 나의 회사 탈출 계획: ${yearsToTarget.toFixed(1)}년 후 (${escapeYear}년) 탈출!`
        : "🔥 나의 회사 탈출 계획 세우기";

  const captureResultImage = async (): Promise<Blob | null> => {
    if (!shareRef.current) return null;
    const { default: html2canvas } = await import("@/lib/captureElement");
    const canvas = await html2canvas(shareRef.current, { scale: 2, useCORS: true });
    return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  };

  const handleSaveImage = async () => {
    if (!shareRef.current) return;
    try {
      const { default: html2canvas } = await import("@/lib/captureElement");
      const canvas = await html2canvas(shareRef.current, { scale: 2, useCORS: true });
      const a = document.createElement("a");
      a.download = "my-fire-plan.png";
      a.href = canvas.toDataURL("image/png");
      a.click();
      showToast("이미지를 저장했어요!");
    } catch {
      showToast("이미지 저장에 실패했습니다.");
    }
  };

  return (
    <main className="w-full min-h-screen bg-canvas text-navy font-sans pb-20">
      {/* Hero */}
      <section className="relative pt-24 pb-9 overflow-hidden text-center">
        <div className="absolute inset-0 bg-gradient-to-br from-canvas via-white to-primary/80 -z-10" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-primary/15 rounded-full blur-[120px] -z-10" />
        <div className="max-w-4xl mx-auto px-4">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-[20px] bg-gradient-to-br from-blue-500 to-primary/80 text-white mb-6 shadow-lg">
            <DoorOpen size={32} />
          </div>
          <h1 className="text-4xl escape-text-6xl font-black tracking-tight mb-4 text-navy">
            노비 탈출 <span className="text-electric">계산기</span>
          </h1>
          <p className="text-lg text-faint-blue max-w-2xl mx-auto font-medium">
            월 희망 생활비의 12배를 4%로 나눈 목표액과 연 단위 저축·수익률 가정으로 기간을 계산합니다. 세금·수수료·물가·수익률 변동은 반영하지 않으며, 은퇴나 퇴사 가능 여부를 보장하지 않습니다.
          </p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* Left: 입력 */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white p-5 rounded-3xl shadow-xl border border-canvas sm:p-6">
              <h2 className="text-xl font-bold mb-5 flex items-center gap-2">
                <span className="w-1 h-6 bg-primary rounded-full" />
                현재 자산 현황
              </h2>
              <div className="space-y-6">
                <WonField id="escape-assets" label="현재 모은 돈 (총 자산)" value={currentAssets} onChange={setCurrentAssets} max={1_000_000_000} step={5_000_000} />
                <WonField id="escape-saving" label="월 저축/투자 가능액" value={monthlySaving} onChange={setMonthlySaving} max={10_000_000} step={100_000} strong />
                <WonField id="escape-cost" label="은퇴 후 월 희망 생활비" value={monthlyCost} onChange={setMonthlyCost} max={10_000_000} step={100_000} />
                <SlideField id="escape-return" label="예상 연평균 수익률" value={returnRate} min={0} max={15} step={0.5} text={`${returnRate}%`} onChange={setReturnRate} />
              </div>
            </div>
          </div>

          {/* Right: 결과 */}
          <div className="lg:col-span-7 space-y-6">

            {/* 캡처 영역 */}
            <div ref={shareRef} className="space-y-4">

              {/* Main Result Card */}
              <div
                data-share-color-scope className="text-white bg-gradient-to-br from-[#0145F2] to-[#0D5BFF] p-6 rounded-3xl shadow-2xl relative overflow-hidden sm:p-8"
              >
                <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-white/10 rounded-full blur-3xl pointer-events-none" />

                <div className="relative z-10">
                  <h3 className="mb-1 text-sm font-bold text-white/85">
                    예상 탈출 시점
                  </h3>
                  {yearsToTarget === 0 ? (
                    <div className="flex items-center gap-3 text-white">
                      <Rocket className="w-8 h-8" />
                      <span className="text-3xl font-bold">계산상 목표액 달성 🎉</span>
                    </div>
                  ) : isFinite(yearsToTarget) ? (
                    <div className="flex items-baseline gap-1.5 whitespace-nowrap min-[360px]:gap-2">
                      <span key={yearsToTarget.toFixed(1)} className={`text-5xl font-black escape-min-360px-text-6xl leading-none tracking-tight text-white ${styles.shout}`}>{yearsToTarget.toFixed(1)}</span>
                      <span className="text-xl font-bold text-white">년 후</span>
                      {/* 빌드한 해와 방문한 해가 다르면(해가 바뀐 직후) 서버 HTML 과 어긋난다 */}
                      <span suppressHydrationWarning className="text-lg font-bold text-white/85 min-[360px]:ml-1">({escapeYear}년)</span>
                    </div>
                  ) : (
                    <span className="text-2xl font-bold text-white">{hasTarget ? "계획 수정이 필요합니다... 🥲" : "생활비를 입력해 주세요"}</span>
                  )}

                  <div className="mt-4"><Road percentage={progress} /></div>

                  <div className="mt-4 flex items-baseline justify-between gap-3 border-t border-white/25 pt-4">
                    <h2 className="text-sm font-bold text-white/85">
                      경제적 자유 목표액 (FIRE)
                    </h2>
                    <p className="whitespace-nowrap text-xl font-black tracking-tight text-white sm:text-2xl">{fmt(targetAmount)}<span className="ml-1 text-sm font-medium">원</span></p>
                  </div>
                </div>
              </div>

              {/* Fun Metrics */}
              {isFinite(yearsToTarget) && yearsToTarget > 0 && (
                <div className="grid grid-cols-4 gap-2 sm:gap-3">
                  {funMetrics.map((metric) => (
                    <div
                      key={metric.name}
                      className="rounded-2xl border border-canvas bg-white px-1 py-3 text-center shadow-sm"
                    >
                      <metric.icon aria-hidden size={20} className="mx-auto mb-1 text-electric" />
                      <p className="whitespace-nowrap text-xs font-medium text-muted-blue max-[359px]:text-[11px] escape-max-359px-tracking-tig">남은 {metric.name.replace("아메리카노", "커피").replace(" ", "")}</p>
                      <p className="whitespace-nowrap text-base font-bold text-navy sm:text-xl">
                        {fmt(metric.value)}
                        <span className="text-xs font-normal text-faint-blue">{metric.unit}</span>
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
            {/* /캡처 영역 끝 */}

            {/* 결과 인접 광고 */}
            <InArticleAd />

            {/* 공유 섹션 */}
            {isFinite(yearsToTarget) && (
              <div className="bg-white border border-canvas rounded-3xl p-6 shadow-sm">
                <p className="text-sm font-bold text-navy mb-1 text-center">🚀 친구에게 공유하기</p>
                <p className="text-xs text-faint-blue text-center mb-4">
                  당신의 탈출 계획을 자랑해보세요!
                </p>
                <button
                  onClick={handleSaveImage}
                  className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl bg-canvas-dark hover:bg-primary/10 hover:text-primary text-muted-blue transition-all text-sm font-bold"
                >
                  <Download className="w-5 h-5" />
                  이미지 저장
                </button>
                <ResultSharePanel resultKey={JSON.stringify([currentAssets, monthlySaving, monthlyCost, returnRate, yearsToTarget, escapeYear])}
                  title={shareTitle()}
                  description="회사 탈출까지 남은 시간을 계산하는 노비 탈출 계산기"
                  getShareImage={captureResultImage}
                  className="justify-center mt-4"
                />
              </div>
            )}
          </div>
        </div>

        {/* 동기부여 섹션 */}
        <div className="mt-12 bg-white rounded-3xl p-8 text-center border escape-canvas-60 shadow-sm">
          <Palmtree className="w-12 h-12 text-electric mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-navy mb-2">자유를 향한 여정</h3>
          <p className="text-faint-blue max-w-2xl mx-auto mb-6">
            &quot;가장 큰 부자는 자신의 시간을 마음대로 쓸 수 있는 사람이다.&quot; <br />
            오늘의 절약과 투자가 당신의 내일을 자유롭게 만듭니다.
          </p>
          {/* 다음 행동 유도: 탈출 시기를 앞당기는 연봉협상 가이드 */}
          <Link
            href="/guides"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-electric text-white font-bold hover:opacity-90 transition-opacity"
          >
            <BookOpen size={18} /> 탈출을 앞당기는 연봉 협상·재테크 가이드 보기
          </Link>
        </div>
      </div>

      <Toast text={toast} />
    </main>
  );
}
