"use client";

// SK하이닉스 자사주 성과급 — 주가 시나리오 시뮬레이터 (독립 입력 위젯).
// 위 메인 계산기와 상태를 공유하지 않는다 (삼성 TaiCalculator 패턴).
// 신 체계(현금 50% + 자사주 50%: 당해 30%p + 1·2년 이연 10%p씩, 2026-09-16 가결) 기준.
// 하방 보전은 "각 트랜치의 지급 첫날 종가 기준 1회" 가정 (보도 공백 — 가정 명시).

import { useMemo, useState } from "react";
import { fmtEok } from "@/lib/bonusTaxCalc";
import { AGREEMENT_2026 } from "./psData";
import NumberInput from "@/components/NumberInput";
import Slider from "@/components/calc/Slider";

const CHANGE_PRESETS = [-50, -30, -10, 0, 20, 50, 100];
// 휴대폰(sm 미만)에서는 7개 버튼(약 242px)이 슬라이더 최소 폭과 함께 카드 밖으로 넘쳐 +50·+100 이 잘렸다 — 셋은 sm 이상에서만
// 보인다(2026-11-18 N2-calc-10 calc-04-F02). 1년 후 기본값 +20 과 0·-50·+50 은 휴대폰에서도 보인다. 줄 수·높이 그대로.
const PHONE_HIDDEN_PRESETS: ReadonlySet<number> = new Set([-30, -10, 100]);

type Tranche = {
  label: string;
  /** PS 산정액 대비 % */
  pct: number;
  /** 기준가 대비 지급 첫날 변동률 state key */
  key: "now" | "y1" | "y2";
};

const TRANCHES: Tranche[] = [
  { label: "당해 자사주", pct: AGREEMENT_2026.newSplit.stockNowPct, key: "now" },
  { label: "1년 후 자사주", pct: AGREEMENT_2026.newSplit.stockYear1Pct, key: "y1" },
  { label: "2년 후 자사주", pct: AGREEMENT_2026.newSplit.stockYear2Pct, key: "y2" },
];

export default function StockScenarioSimulator() {
  const [psEok, setPsEok] = useState(8); // 내 PS 산정액 (억원) — 1인당 평균 약 8억 보도 기준(psData DEFAULT_PROFIT_TRILLION 주석)
  const [basePrice, setBasePrice] = useState(1_178_000); // 기준가 (원) — 예시값: 2026-12-24 종가 117만8,000원(https://cp.news.search.daum.net/p/186052717). 종전 50만원은 주식 수를 두 배 넘게 부풀렸다
  const [chg, setChg] = useState<Record<"now" | "y1" | "y2", number>>({
    now: 0,
    y1: 0, // 주가는 알 수 없어 변동 없음에서 시작한다(종전 +20%·+50%는 새 체계를 유리하게 보이게 했다)
    y2: 0,
  });

  const calc = useMemo(() => {
    const psWon = psEok * 100_000_000;
    const cashNow = psWon * (AGREEMENT_2026.newSplit.cashNowPct / 100);

    const rows = TRANCHES.map((t) => {
      const amount = psWon * (t.pct / 100);
      const shares = basePrice > 0 ? amount / basePrice : 0;
      const priceAt = basePrice * (1 + chg[t.key] / 100);
      const marketValue = shares * priceAt;
      // 하방 보전: 지급 첫날 가치가 산정액에 못 미치면 부족분 현금 보전 (1회)
      const topUp = Math.max(0, amount - marketValue);
      const received = marketValue + topUp; // = max(marketValue, amount)
      return { ...t, amount, shares, priceAt, marketValue, topUp, received };
    });

    const totalReceived = cashNow + rows.reduce((s, r) => s + r.received, 0);
    const totalTopUp = rows.reduce((s, r) => s + r.topUp, 0);
    return { psWon, cashNow, rows, totalReceived, totalTopUp };
  }, [psEok, basePrice, chg]);

  return (
    <div className="rounded-xl border border-canvas-deep bg-canvas/30 p-5">
      {/* 입력 */}
      <div className="grid sm:grid-cols-2 gap-4 mb-3">
        <label className="block">
          <span className="text-xs font-bold text-faint">내 PS 산정액 (억원)</span>
          <NumberInput
            allowNegative={false}
            type="number"
            value={psEok}
            onChange={(e) => setPsEok(Number(e.target.value) || 0)}
            step="0.5"
            min="0"
            max="100"
            enterKeyHint="done"
            className="w-full mt-1 p-2.5 rounded-lg border border-canvas-deep font-bold tabular-nums focus:outline-none focus:border-primary bg-white"
          />
          <span className="mt-1 block text-[11px] leading-[0.9375rem] text-muted-blue">
            위 계산기의 &lsquo;PS 산정 총액&rsquo;을 입력하세요
          </span>
        </label>
        <label className="block">
          <span className="text-xs font-bold text-faint">
            기준가 (원) — 3개 시점 종가 중 최저가
          </span>
          <NumberInput
            allowNegative={false}
            type="number"
            value={basePrice}
            onChange={(e) => setBasePrice(Number(e.target.value) || 0)}
            step="10000"
            min="1000"
            enterKeyHint="done"
            className="w-full mt-1 p-2.5 rounded-lg border border-canvas-deep font-bold tabular-nums focus:outline-none focus:border-primary bg-white"
          />
          <span className="mt-1 block text-[11px] leading-[0.9375rem] text-muted-blue">
            12월 24일 종가 예시 — 확정 기준가로 바꿔 입력하세요
          </span>
        </label>
      </div>

      {/* 시점별 변동률 */}
      <div className="space-y-2 mb-3">
        {TRANCHES.map((t) => (
          <div key={t.key}>
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold">
                {t.label} ({t.pct}%p) — 지급 첫날 기준가 대비{" "}
                <strong className={chg[t.key] < 0 ? "text-red-500" : "text-primary"}>
                  {chg[t.key] > 0 ? "+" : ""}
                  {chg[t.key]}%
                </strong>
              </span>
            </div>
            <div className="flex items-center gap-2">
              {/* 손가락 자리 44px 는 위아래 글과 겹치고, 줄은 단추 높이(32px)만 차지한다 — 바로 아래 광고가 내려가지 않게 */}
              <div className="min-w-0 flex-1">
                <Slider label={`${t.label} 주가 변동률`} className="-my-2.5" value={chg[t.key]} min={-50} max={100} step={5} text={`${chg[t.key] > 0 ? "+" : ""}${chg[t.key]}%`}
                  onChange={(value) => setChg((prev) => ({ ...prev, [t.key]: value }))} />
              </div>
              <div className="flex shrink-0 gap-1">
                {CHANGE_PRESETS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    aria-label={`${t.label} 변동률 ${p > 0 ? "+" : ""}${p}%`}
                    aria-pressed={chg[t.key] === p}
                    onClick={() => setChg((prev) => ({ ...prev, [t.key]: p }))}
                    className={`-my-1.5 rounded py-1.5 text-[11px] font-bold${PHONE_HIDDEN_PRESETS.has(p) ? " hidden sm:inline-block" : ""}`}
                  >
                    {/* 보이는 단추는 32px, 누르는 자리는 44px — 줄의 높이는 그대로다 */}
                    <span className={`grid min-h-8 min-w-8 place-items-center rounded border px-1.5 transition ${chg[t.key] === p ? "border-primary bg-primary/10 text-primary" : "border-canvas-deep hover:border-primary/40"}`}>{p > 0 ? `+${p}` : p}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 트랜치 결과 표 */}
      <div className="overflow-x-auto mb-4">
        <table className="w-full text-xs border-collapse min-w-[520px] bg-white rounded-lg">
          <thead>
            <tr className="border-b-2 border-canvas-deep text-left">
              <th className="py-2 px-2 font-bold">트랜치</th>
              <th className="py-2 px-2 font-bold">산정액</th>
              <th className="py-2 px-2 font-bold">주식 수</th>
              <th className="py-2 px-2 font-bold">지급일 가치</th>
              <th className="py-2 px-2 font-bold">하방 보전</th>
              <th className="py-2 px-2 font-bold">수령 가치</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-canvas-deep/60">
              <td className="py-2 px-2 font-bold">당해 2월 현금</td>
              <td className="py-2 px-2 tabular-nums">{fmtEok(calc.cashNow)}</td>
              <td className="py-2 px-2">—</td>
              <td className="py-2 px-2 tabular-nums">{fmtEok(calc.cashNow)}</td>
              <td className="py-2 px-2">—</td>
              <td className="py-2 px-2 tabular-nums font-bold">{fmtEok(calc.cashNow)}</td>
            </tr>
            {calc.rows.map((r) => (
              <tr key={r.key} className="border-b border-canvas-deep/60">
                <td className="py-2 px-2 font-bold">{r.label}</td>
                <td className="py-2 px-2 tabular-nums">{fmtEok(r.amount)}</td>
                <td className="py-2 px-2 tabular-nums">
                  {Math.floor(r.shares).toLocaleString()}주
                </td>
                <td className="py-2 px-2 tabular-nums">{fmtEok(r.marketValue)}</td>
                <td className="py-2 px-2 tabular-nums">
                  {r.topUp > 0 ? (
                    <span className="text-primary font-bold">+{fmtEok(r.topUp)}</span>
                  ) : (
                    "—"
                  )}
                </td>
                <td className="py-2 px-2 tabular-nums font-bold">{fmtEok(r.received)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 합계 비교 */}
      <div className="grid sm:grid-cols-3 gap-3 text-center">
        <div className="rounded-lg bg-white border border-canvas-deep p-3">
          <p className="text-xs font-bold text-muted-blue mb-0.5">PS 산정액</p>
          <p className="text-lg font-black tabular-nums">{fmtEok(calc.psWon)}</p>
        </div>
        <div className="rounded-lg bg-white border border-canvas-deep p-3">
          <p className="text-xs font-bold text-muted-blue mb-0.5">
            구 체계(전액 현금) 총액
          </p>
          <p className="text-lg font-black tabular-nums">{fmtEok(calc.psWon)}</p>
        </div>
        <div className="rounded-lg bg-white border-2 border-primary/40 p-3">
          <p className="text-xs font-bold text-primary mb-0.5">
            신 체계 시나리오 총 수령 가치
          </p>
          <p className="text-lg font-black tabular-nums text-primary">
            {fmtEok(calc.totalReceived)}
          </p>
          {calc.totalTopUp > 0 && (
            <p className="text-[11px] text-muted-blue mt-0.5">
              보전 {fmtEok(calc.totalTopUp)} 포함
            </p>
          )}
        </div>
      </div>

      <p className="mt-3 text-[11px] text-muted-blue leading-snug">
        ⚠️ 본 시뮬레이션은 가정 기반 추정이며 <strong>투자 조언이
        아닙니다</strong>. 하방 보전을 각 트랜치의 지급 첫날에 1회 적용하는
        것으로 가정했으며(이연분 적용 여부는 미보도), 지급 이후 보유 주식은
        주가 하락 시 <strong>원금 손실이 발생할 수 있습니다</strong>. 값은
        세전이며 지급 시점 근로소득 과세는 위 메인 계산기를 참고하세요.
      </p>
    </div>
  );
}
