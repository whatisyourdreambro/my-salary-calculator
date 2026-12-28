"use client";

// 다년도 RSU 매도 시뮬레이터 — Client.tsx 에서 next/dynamic(ssr:false) 으로 지연 로드.
// 3,900줄 Client 본체에서 분리해 메인 계산기 First Load 를 경량화한다.

import { useId, useState, useMemo, type ReactNode } from "react";
import { Coins, Plus, Trash2, TrendingUp } from "lucide-react";
import {
  fmtManwon,
  fmtEok,
  fmtPlain,
  formatNumberInput,
  parseNumberInput,
  ResultNextLinks,
} from "./shared";
import AnimatedNumber from "@/components/AnimatedNumber";
import NumberInput from "@/components/NumberInput";
import "./looks.css";

// ────────────────────────────────────────────────────────────
// 다년도 RSU 시뮬레이터 + 누적 그래프
// ────────────────────────────────────────────────────────────

type YearRow = {
  id: string;
  year: number;
  perPersonFmt: string; // 1인당 성과급 (만원, 콤마)
  stockRatio: number; // 주식 비중 %
  vestedPct: number; // 풀린 % (누적)
  stockPriceFmt: string; // 주가 (원/주, 콤마)
};

// 처음 값(2026-12-25 다시 잡음)
// - 주가: 2026-12-24 종가 18만3,700원(머니투데이 https://cp.news.search.daum.net/p/186052717)에 가까운 18만원을 해마다 같게 둔다.
//   오르는 전망을 처음 값으로 깔지 않는다 — 종전 30만~40만원·매도가 45만원은 주가가 내려 지금의 두 배가 넘었다.
// - 주식 비중 45%: 특별경영성과급은 49.5%와 보험료 4.967%를 떼고 남은 금액을 주식으로 준다(인더스트리뉴스 2026-10-07).
// - 풀린 비율: 받을 때 3분의 1, 1년 뒤·2년 뒤 3분의 1씩 — 마지막 해(2030년)에서 본 누적 비율.
const DEFAULT_YEAR_ROWS: YearRow[] = [
  { id: "y1", year: 2026, perPersonFmt: "6,000", stockRatio: 45, vestedPct: 100, stockPriceFmt: "180,000" },
  { id: "y2", year: 2027, perPersonFmt: "8,000", stockRatio: 45, vestedPct: 100, stockPriceFmt: "180,000" },
  { id: "y3", year: 2028, perPersonFmt: "10,000", stockRatio: 45, vestedPct: 100, stockPriceFmt: "180,000" },
  { id: "y4", year: 2029, perPersonFmt: "9,000", stockRatio: 45, vestedPct: 67, stockPriceFmt: "180,000" },
  { id: "y5", year: 2030, perPersonFmt: "7,500", stockRatio: 45, vestedPct: 33, stockPriceFmt: "180,000" },
];

export default function MultiYearRSUSimulator({
  divisionTotals,
}: {
  divisionTotals: Array<{
    id: string;
    label: string;
    shortLabel: string;
    color: string;
    total: number;
  }>;
}) {
  const [rows, setRows] = useState<YearRow[]>(DEFAULT_YEAR_ROWS);
  const [sellPriceFmt, setSellPriceFmt] = useState("180,000");
  // '채우기'로 덮어쓰기 직전 상태 — 실수 클릭 복구용 (1회)
  const [undoRows, setUndoRows] = useState<YearRow[] | null>(null);

  const sellPrice = parseNumberInput(sellPriceFmt);

  // 선택한 사업부의 1인당 성과급(OPI2 기준)으로 모든 연도 행을 채운다.
  // 덮어쓰기 직전 상태를 보관해 실수 클릭을 1회 복구할 수 있다.
  // (setUndoRows는 setRows 업데이터 밖에서 호출 — 업데이터는 순수 함수 유지)
  function fillFromDivision(total: number) {
    if (total <= 0) return;
    const v = Math.round(total).toLocaleString("ko-KR");
    setUndoRows(rows);
    setRows((prev) => prev.map((r) => ({ ...r, perPersonFmt: v })));
  }

  function undoSync() {
    if (undoRows) {
      setRows(undoRows);
      setUndoRows(null);
    }
  }

  function updateRow(id: string, patch: Partial<YearRow>) {
    setRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, ...patch } : r))
    );
  }

  function addRow() {
    const last = rows[rows.length - 1];
    const newYear = last ? last.year + 1 : new Date().getFullYear();
    setRows((prev) => [
      ...prev,
      {
        id: `y${Date.now()}`,
        year: newYear,
        perPersonFmt: last?.perPersonFmt ?? "6,000",
        stockRatio: last?.stockRatio ?? 45,
        vestedPct: 0,
        stockPriceFmt: last?.stockPriceFmt ?? "180,000",
      },
    ]);
  }

  function removeRow(id: string) {
    setRows((prev) =>
      prev.length > 1 ? prev.filter((r) => r.id !== id) : prev
    );
  }

  const computed = useMemo(() => {
    let cumRsuShares = 0;
    let cumVestedShares = 0;
    let cumRsuValueManwon = 0;
    let cumYearlySaleValue = 0;

    const enriched = rows.map((r) => {
      const perPerson = parseNumberInput(r.perPersonFmt);
      const stockPrice = parseNumberInput(r.stockPriceFmt);

      const rsuValueManwon = (perPerson * r.stockRatio) / 100;
      const rsuValueWon = rsuValueManwon * 10000;
      const rsuShares = stockPrice > 0 ? rsuValueWon / stockPrice : 0;
      const vestedShares = rsuShares * (r.vestedPct / 100);
      const yearSaleValueWon = vestedShares * stockPrice;
      const yearSaleValueManwon = yearSaleValueWon / 10000;

      cumRsuShares += rsuShares;
      cumVestedShares += vestedShares;
      cumRsuValueManwon += rsuValueManwon;
      cumYearlySaleValue += yearSaleValueManwon;

      return {
        ...r,
        perPerson,
        stockPrice,
        rsuValueManwon,
        rsuShares,
        vestedShares,
        yearSaleValueManwon,
        cumVestedShares,
        cumRsuShares,
        cumRsuValueManwon,
        cumYearlySaleValue,
      };
    });

    const totalSellAtPriceManwon = (cumVestedShares * sellPrice) / 10000;
    return {
      enriched,
      cumRsuShares,
      cumVestedShares,
      cumRsuValueManwon,
      cumYearlySaleValue,
      totalSellAtPriceManwon,
    };
  }, [rows, sellPrice]);


  return (
    <section
      className="rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-800 p-6"
      aria-labelledby="rsu-section-title"
    >
      <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
        <p
          id="rsu-section-title"
          className="text-[10px] font-black uppercase tracking-[0.2em] text-faint-blue inline-flex items-center gap-1.5"
        >
          <Coins size={11} className="text-electric" aria-hidden /> 다년도 RSU 매도 시뮬레이션
        </p>
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[10px] font-bold text-faint-blue inline-flex items-center gap-1">
            <TrendingUp size={10} aria-hidden /> OPI2 1인당으로 채우기:
          </span>
          {divisionTotals.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => fillFromDivision(d.total)}
              disabled={d.total <= 0}
              title={
                d.total <= 0
                  ? "위 계산의 OPI2가 0원(임계값 미달 등)이라 채울 값이 없습니다"
                  : `${d.label} 1인당 ${Math.round(d.total).toLocaleString("ko-KR")}만원으로 전체 연도 채우기`
              }
              className="text-[10px] font-black px-2 py-1.5 rounded-lg border transition-colors inline-flex items-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed"
              style={{
                color: "hsl(var(--link))",
                borderColor: `${d.color}55`,
                backgroundColor: `${d.color}0D`,
              }}
            >
              {d.label}
            </button>
          ))}
          {undoRows && (
            <button
              type="button"
              onClick={undoSync}
              className="text-[10px] font-black px-2.5 py-1.5 rounded-lg bg-canvas-50 dark:bg-canvas-800 text-muted-blue border border-canvas-200 dark:border-canvas-700 hover:text-destructive transition-colors"
            >
              ↺ 되돌리기
            </button>
          )}
        </div>
      </div>
      <p className="text-[11px] text-faint-blue mb-5 leading-relaxed">
        성과급 중 주식(RSU) 비중 + 매년 풀리는 매도 제한 + 연도별 주가 입력. 누적
        매도 가능 주식과 가치 합산, 처음 값은 모두 예시입니다. &apos;채우기&apos; 버튼은
        OPI2 세전 기준, 비중 45%는 세금·보험료를 뺀 몫입니다.
      </p>

      {/* 좌: 행 / 우: 누적 그래프 */}
      <div className="grid grid-cols-1 sim-grid-cols-1fr-320px gap-4">
        <div className="space-y-3">
          {computed.enriched.map((r) => (
            <YearRowCard
              key={r.id}
              row={r}
              canRemove={rows.length > 1}
              onUpdate={(patch) => updateRow(r.id, patch)}
              onRemove={() => removeRow(r.id)}
            />
          ))}
          <button
            type="button"
            onClick={addRow}
            className="w-full flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-dashed border-canvas-300 dark:border-canvas-700 text-faint-blue text-xs font-black uppercase tracking-widest hover:border-electric hover:text-electric transition-colors"
          >
            <Plus size={14} aria-hidden /> 연도 추가
          </button>
        </div>

        <CumulativeChart
          data={computed.enriched.map((r) => ({
            year: r.year,
            cumValue: r.cumYearlySaleValue,
            cumShares: r.cumVestedShares,
            cumRsuValue: r.cumRsuValueManwon,
          }))}
          sellPrice={sellPrice}
        />
      </div>

      {/* 누적 합계 */}
      <div className="mt-5 rounded-xl p-4 bg-canvas-50 dark:bg-canvas-800">
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-faint-blue mb-3">
          누적 합계
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
          <Stat
            label="누적 RSU 가치"
            value={fmtManwon(computed.cumRsuValueManwon)}
            sub={fmtEok(computed.cumRsuValueManwon)}
          />
          <Stat
            label="누적 RSU 주식"
            value={`${fmtPlain(computed.cumRsuShares)}주`}
          />
          <Stat
            label="누적 매도 가능"
            value={<AnimatedNumber value={computed.cumVestedShares} suffix="주" />}
            highlight
          />
          <Stat
            label="연도별 매도 누적"
            value={fmtManwon(computed.cumYearlySaleValue)}
            sub={fmtEok(computed.cumYearlySaleValue)}
          />
        </div>
      </div>

      {/* 기준 매도가 */}
      <div
        className="mt-4 rounded-2xl p-5"
        style={{
          background:
            "linear-gradient(135deg, #0145F208 0%, #7C83FF08 100%)",
          border: "1px solid #0145F230",
        }}
      >
        <div className="flex items-end justify-between gap-3 mb-3 flex-wrap">
          <div>
            <label
              htmlFor="sell-price"
              className="text-[10px] font-black uppercase tracking-[0.2em] text-electric mb-1 block"
            >
              기준 매도가 (원/주)
            </label>
            <p className="text-[11px] text-muted-blue">
              누적 매도 가능 주식을 이 가격에 일괄 매도한다고 가정
            </p>
          </div>
          <div
            className="flex flex-wrap gap-1.5"
            role="group"
            aria-label="기준 매도가 빠른선택"
          >
            {[150000, 180000, 200000, 250000, 300000].map((p) => {
              const active = sellPrice === p;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => setSellPriceFmt(p.toLocaleString("ko-KR"))}
                  aria-pressed={active}
                  className={`text-[10px] font-black px-2.5 py-1.5 rounded-full border transition-colors ${
                    active
                      ? "bg-electric text-white border-electric"
                      : "bg-white dark:bg-canvas-900 text-muted-blue border-canvas-200 dark:border-canvas-700 hover:border-electric"
                  }`}
                >
                  {(p / 10000).toFixed(0)}만
                </button>
              );
            })}
          </div>
        </div>
        <div className="relative">
          <NumberInput
            id="sell-price"
            type="text"
            inputMode="numeric"
            value={sellPriceFmt}
            onChange={(e) => setSellPriceFmt(formatNumberInput(e.target.value))}
            className="w-full rounded-xl px-4 py-3 text-2xl font-black tabular-nums focus:outline-none transition pr-12 text-electric bg-white dark:bg-canvas-900"
            style={{ border: "1.5px solid hsl(var(--input))" }}
            aria-label="기준 매도가 (원/주)"
          />
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-electric">
            원/주
          </span>
        </div>

        <div className="mt-4 pt-4 border-t border-electric-20">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-faint-blue mb-1">
            매도 시 총 가치
          </p>
          {/* 카운트업 스팸 방지 — 스크린리더에는 최종값만 전달 */}
          <p className="sr-only" aria-live="polite">
            매도 시 총 가치 {fmtManwon(computed.totalSellAtPriceManwon)}
          </p>
          <p
            className="text-4xl sm:text-5xl font-black tabular-nums text-navy dark:text-canvas-50"
            aria-hidden
          >
            <AnimatedNumber value={computed.totalSellAtPriceManwon} format={fmtManwon} />
          </p>
          <p className="text-sm text-electric font-bold mt-1" aria-hidden>
            <AnimatedNumber value={computed.totalSellAtPriceManwon} format={fmtEok} />
          </p>
          <p className="text-[11px] text-faint-blue mt-2 leading-relaxed">
            누적 매도 가능 {fmtPlain(computed.cumVestedShares)}주 ×{" "}
            {fmtPlain(sellPrice)}원/주
          </p>

          {/* 매도 의사결정 직전 — 세금·절세 다음 액션 */}
          <ResultNextLinks
            className="mt-4"
            links={[
              {
                href: "/tools/finance/stock-tax",
                label: "이 금액 매도 시 양도세 계산",
              },
              {
                href: "/guides/chip-stock-tax-guide",
                label: "RSU·자사주 절세 4원칙 가이드",
              },
            ]}
          />
        </div>
      </div>
    </section>
  );
}

// ────────────────────────────────────────────────────────────
// 누적 그래프
// ────────────────────────────────────────────────────────────

// fmtEok은 1억 미만에서 빈 문자열을 반환 — 툴팁 값이 공백이 되지 않게 만원 폴백
function fmtEokOrManwon(manwon: number): string {
  return manwon >= 10000 ? fmtEok(manwon) : fmtManwon(manwon);
}

function CumulativeChart({
  data,
  sellPrice,
}: {
  data: Array<{
    year: number;
    cumValue: number;
    cumShares: number;
    cumRsuValue: number;
  }>;
  sellPrice: number;
}) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const n = data.length;
  // 행 수 비례 가변 폭 — 행이 많아져도 그룹당 2막대+간격이 겹치지 않게
  // (BonusBarChart 와 동일한 접근)
  const width = Math.max(320, 60 + n * 52);
  const height = 360;
  const padL = 42;
  const padR = 18;
  const padT = 30;
  const padB = 40;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;

  const enrichedData = data.map((d) => ({
    ...d,
    cumSellPriceValue: (d.cumShares * sellPrice) / 10000,
  }));

  const maxVal = Math.max(
    ...enrichedData.flatMap((d) => [d.cumValue, d.cumSellPriceValue]),
    1
  );

  const groupWidth = innerW / Math.max(n, 1);
  const barGap = 4;
  const barWidth = Math.max(8, (groupWidth - barGap * 3) / 2);

  function groupCenter(i: number) {
    return padL + groupWidth * i + groupWidth / 2;
  }
  function barX(i: number, which: "year" | "sell") {
    const center = groupCenter(i);
    if (which === "year") return center - barGap / 2 - barWidth;
    return center + barGap / 2;
  }
  function yPos(v: number) {
    return padT + innerH - (v / maxVal) * innerH;
  }
  function barH(v: number) {
    return (v / maxVal) * innerH;
  }

  return (
    <div className="rounded-xl bg-canvas-50 dark:bg-canvas-800 p-4">
      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-faint-blue mb-2">
        연도별 누적 매도 가능 가치
      </p>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto"
        role="img"
        aria-label="다년도 누적 매도 가능 가치 막대 그래프"
      >
        <defs>
          <linearGradient id="barBlue" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0D5BFF" />
            <stop offset="100%" stopColor="#0145F2" />
          </linearGradient>
          <linearGradient id="barGreen" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="100%" stopColor="#10B981" />
          </linearGradient>
        </defs>

        {/* 그리드 */}
        {[0.25, 0.5, 0.75, 1].map((g) => (
          <line
            key={g}
            x1={padL}
            x2={width - padR}
            y1={padT + innerH * (1 - g)}
            y2={padT + innerH * (1 - g)}
            stroke="#DDE4EC"
            strokeDasharray="2 2"
            strokeWidth="0.5"
          />
        ))}

        {/* y축 라벨 */}
        {[0, 0.5, 1].map((g) => {
          const v = maxVal * g;
          return (
            <text
              key={g}
              x={padL - 4}
              y={padT + innerH * (1 - g) + 3}
              textAnchor="end"
              fontSize="9"
              fill="#7B8FA1"
              fontWeight="700"
            >
              {v >= 10000 ? `${(v / 10000).toFixed(1)}억` : `${Math.round(v)}만`}
            </text>
          );
        })}

        {/* x축 baseline */}
        <line
          x1={padL}
          x2={width - padR}
          y1={padT + innerH}
          y2={padT + innerH}
          stroke="#A8B9D6"
          strokeWidth="0.8"
        />

        {/* 그룹 바 */}
        {enrichedData.map((d, i) => {
          const isActive = hoverIdx === i;
          return (
            <g key={i}>
              {/* hover 배경 (그룹 전체) */}
              {isActive && (
                <rect
                  x={padL + groupWidth * i}
                  y={padT}
                  width={groupWidth}
                  height={innerH}
                  fill="#0145F2"
                  opacity="0.05"
                  rx="4"
                  pointerEvents="none"
                />
              )}

              {/* 파란 막대 — 그 해 주가 기준 누적 */}
              <rect
                x={barX(i, "year")}
                y={yPos(d.cumValue)}
                width={barWidth}
                height={Math.max(0, barH(d.cumValue))}
                fill="url(#barBlue)"
                rx="2"
                style={{
                  filter: isActive
                    ? "drop-shadow(0 2px 6px rgba(1,69,242,0.35))"
                    : "none",
                  transition: "filter 0.15s",
                }}
              />

              {/* 녹색 막대 — 기준 매도가 누적 */}
              <rect
                x={barX(i, "sell")}
                y={yPos(d.cumSellPriceValue)}
                width={barWidth}
                height={Math.max(0, barH(d.cumSellPriceValue))}
                fill="url(#barGreen)"
                rx="2"
                style={{
                  filter: isActive
                    ? "drop-shadow(0 2px 6px rgba(16,185,129,0.35))"
                    : "none",
                  transition: "filter 0.15s",
                }}
              />

              {/* hover/터치 hit-area — 터치는 같은 그룹 재터치 시 툴팁 닫힘 */}
              <rect
                x={padL + groupWidth * i}
                y={padT}
                width={groupWidth}
                height={innerH}
                fill="transparent"
                onMouseEnter={() => setHoverIdx(i)}
                onMouseLeave={() => setHoverIdx(null)}
                onTouchStart={() =>
                  setHoverIdx((prev) => (prev === i ? null : i))
                }
                style={{ cursor: "pointer" }}
              />

              {/* x축 라벨 */}
              <text
                x={groupCenter(i)}
                y={height - padB + 18}
                textAnchor="middle"
                fontSize="10"
                fill={isActive ? "#0145F2" : "#7B8FA1"}
                fontWeight="700"
              >
                {d.year}
              </text>
            </g>
          );
        })}

        {/* 호버 툴팁 — 값은 모두 '누적' (sr-only 표 헤더와 동일 표현) */}
        {hoverIdx !== null && enrichedData[hoverIdx] && (
          <g pointerEvents="none">
            <rect
              x={Math.min(
                Math.max(groupCenter(hoverIdx) - 75, padL),
                width - padR - 150
              )}
              y={padT - 6}
              width="150"
              height="62"
              rx="6"
              fill="#0A1829"
            />
            <text
              x={Math.min(
                Math.max(groupCenter(hoverIdx) - 75, padL),
                width - padR - 150
              ) + 8}
              y={padT + 9}
              fontSize="10"
              fill="#fff"
              fontWeight="700"
            >
              {enrichedData[hoverIdx].year}년 누적
            </text>
            <text
              x={Math.min(
                Math.max(groupCenter(hoverIdx) - 75, padL),
                width - padR - 150
              ) + 8}
              y={padT + 24}
              fontSize="9"
              fill="#7C83FF"
            >
              그 해 주가 기준: {fmtEokOrManwon(enrichedData[hoverIdx].cumValue)}
            </text>
            <text
              x={Math.min(
                Math.max(groupCenter(hoverIdx) - 75, padL),
                width - padR - 150
              ) + 8}
              y={padT + 37}
              fontSize="9"
              fill="#34D399"
            >
              기준 매도가 기준:{" "}
              {fmtEokOrManwon(enrichedData[hoverIdx].cumSellPriceValue)}
            </text>
            <text
              x={Math.min(
                Math.max(groupCenter(hoverIdx) - 75, padL),
                width - padR - 150
              ) + 8}
              y={padT + 49}
              fontSize="9"
              fill="#A8B9D6"
            >
              매도가능: {fmtPlain(enrichedData[hoverIdx].cumShares)}주
            </text>
          </g>
        )}
      </svg>

      {/* 범례 */}
      <div className="flex flex-wrap gap-3 mt-2 text-[11px]">
        <span className="inline-flex items-center gap-1.5 text-muted-blue">
          <span
            className="w-3 h-3 rounded-sm"
            style={{
              background: "linear-gradient(to bottom, #0D5BFF, #0145F2)",
            }}
            aria-hidden
          />
          그 해 주가 기준
        </span>
        <span className="inline-flex items-center gap-1.5 text-muted-blue">
          <span
            className="w-3 h-3 rounded-sm"
            style={{
              background: "linear-gradient(to bottom, #34D399, #10B981)",
            }}
            aria-hidden
          />
          기준 매도가 ({(sellPrice / 10000).toLocaleString("ko-KR", { maximumFractionDigits: 1 })}만원)
        </span>
      </div>
      <p className="text-[10px] text-faint-blue mt-2 leading-relaxed">
        누르면 연도별 누적 매도 가능 가치 비교. 두 막대 격차가 클수록 주가
        변동이 매도 가치에 미치는 영향이 큽니다.
      </p>

      {/* 스크린리더용 데이터 표 — 툴팁 전용 값의 접근 가능한 대체 */}
      <div className="sr-only"><table>
        <caption>연도별 누적 매도 가능 가치</caption>
        <thead>
          <tr>
            <th scope="col">연도</th>
            <th scope="col">그 해 주가 기준 누적 (만원)</th>
            <th scope="col">기준 매도가 기준 누적 (만원)</th>
            <th scope="col">누적 매도 가능 주식 (주)</th>
          </tr>
        </thead>
        <tbody>
          {enrichedData.map((d, i) => (
            <tr key={`${d.year}-${i}`}>
              <td>{d.year}</td>
              <td>{Math.round(d.cumValue).toLocaleString("ko-KR")}</td>
              <td>
                {Math.round(d.cumSellPriceValue).toLocaleString("ko-KR")}
              </td>
              <td>{Math.round(d.cumShares).toLocaleString("ko-KR")}</td>
            </tr>
          ))}
        </tbody>
      </table></div>
    </div>
  );
}

// ────────────────────────────────────────────────────────────
// 행 카드 — 입력 단위 명확화
// ────────────────────────────────────────────────────────────

function YearRowCard({
  row,
  canRemove,
  onUpdate,
  onRemove,
}: {
  row: YearRow & {
    perPerson: number;
    stockPrice: number;
    rsuValueManwon: number;
    rsuShares: number;
    vestedShares: number;
    yearSaleValueManwon: number;
  };
  canRemove: boolean;
  onUpdate: (patch: Partial<YearRow>) => void;
  onRemove: () => void;
}) {
  // 연도 입력 draft — 타이핑 중간값('2', '202')이 상태·차트 x축에 커밋되지
  // 않도록 blur 시 검증 후 커밋 (MultiYearBonusSimulator 의 yearDraft 패턴)
  const [yearDraft, setYearDraft] = useState<string | null>(null);
  function commitYear() {
    if (yearDraft === null) return;
    const n = Math.round(Number(yearDraft));
    if (Number.isFinite(n) && n >= 2000 && n <= 2099) {
      onUpdate({ year: n });
    }
    setYearDraft(null); // 범위 밖·미완성 입력은 기존 연도로 복귀
  }
  return (
    <div className="rounded-xl border border-canvas-200 dark:border-canvas-800 bg-canvas-50 dark:bg-canvas-800 p-4 transition-all sim-electric-40">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <input data-number-format="calendar"
            type="number"
            value={yearDraft ?? String(row.year)}
            onChange={(e) => setYearDraft(e.target.value)}
            onBlur={commitYear}
            onKeyDown={(e) => {
              if (e.key === "Enter") (e.target as HTMLInputElement).blur();
            }}
            className="w-20 px-2 py-1 rounded-md text-lg font-black tabular-nums bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-700 focus:outline-none focus:border-electric text-navy dark:text-canvas-50"
            aria-label="연도 (2000~2099)"
          />
          <span className="text-[10px] font-black uppercase tracking-widest text-faint-blue">
            년
          </span>
        </div>
        {canRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="p-2.5 rounded-md text-faint-blue hover:text-destructive hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
            aria-label={`${row.year}년 행 삭제`}
          >
            <Trash2 size={14} aria-hidden />
          </button>
        )}
      </div>

      <div role="group" aria-label={`${row.year}년 조건`} className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <CompactCommaInput
          label="1인당 성과급"
          unit="만원"
          value={row.perPersonFmt}
          onChange={(v) => onUpdate({ perPersonFmt: v })}
        />
        <CompactCommaInput
          label="그 해 주가"
          unit="원/주"
          value={row.stockPriceFmt}
          onChange={(v) => onUpdate({ stockPriceFmt: v })}
        />
        <CompactPercentInput
          label="RSU 비중"
          value={row.stockRatio}
          onChange={(v) => onUpdate({ stockRatio: v })}
          max={100}
        />
        <CompactPercentInput
          label="풀린 비율 (누적)"
          value={row.vestedPct}
          onChange={(v) => onUpdate({ vestedPct: v })}
          max={100}
          accent="#10B981"
        />
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2 text-[11px]">
        <MiniInfo label="RSU 가치" value={fmtManwon(row.rsuValueManwon)} />
        <MiniInfo label="RSU 주식" value={`${fmtPlain(row.rsuShares)}주`} />
        <MiniInfo
          label="매도 가능"
          value={`${fmtPlain(row.vestedShares)}주`}
          highlight
        />
      </div>
    </div>
  );
}

function MiniInfo({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-lg px-2.5 py-2 ${
        highlight
          ? "bg-electric-5 border border-electric-20"
          : "bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-700"
      }`}
    >
      <p className="text-[9px] font-bold uppercase tracking-widest text-faint-blue mb-0.5">
        {label}
      </p>
      <p
        className={`font-black tabular-nums truncate ${
          highlight ? "text-electric" : "text-navy dark:text-canvas-50"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

// ────────────────────────────────────────────────────────────
// 입력/표시 보조 컴포넌트 (RSU 시뮬 전용)
// ────────────────────────────────────────────────────────────

function CompactCommaInput({
  label,
  unit,
  value,
  onChange,
}: {
  label: string;
  unit: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const inputId = useId();
  return (
    <div>
      <label htmlFor={inputId} className="text-[10px] font-bold uppercase tracking-widest block mb-1 text-faint-blue">
        {label} <span className="font-medium">({unit})</span>
      </label>
      <div className="relative">
        <NumberInput
          id={inputId}
          type="text"
          inputMode="numeric"
          value={value}
          onChange={(e) => onChange(formatNumberInput(e.target.value))}
          className="w-full rounded-md px-2 py-1.5 pr-9 text-base font-black tabular-nums focus:outline-none transition-all bg-white dark:bg-canvas-900 text-navy dark:text-canvas-50"
          style={{ border: "1.5px solid hsl(var(--input))" }}
          onFocus={(e) => (e.currentTarget.style.borderColor = "#0145F2")}
          onBlur={(e) => (e.currentTarget.style.borderColor = "hsl(var(--input))")}
        />
        <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-faint-blue pointer-events-none">
          {unit}
        </span>
      </div>
    </div>
  );
}

function CompactPercentInput({
  label,
  value,
  onChange,
  max = 100,
  accent = "#0145F2",
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  max?: number;
  accent?: string;
}) {
  const inputId = useId();
  return (
    <div>
      <label htmlFor={inputId} className="text-[10px] font-bold uppercase tracking-widest block mb-1 text-faint-blue">
        {label} <span className="font-medium">(%)</span>
      </label>
      <div className="relative">
        <NumberInput
          id={inputId}
          type="number"
          value={value}
          onChange={(e) => {
            const n = Math.max(0, Math.min(max, Number(e.target.value) || 0));
            onChange(n);
          }}
          step={5}
          min={0}
          max={max}
          className="w-full rounded-md px-2 py-1.5 pr-7 text-base font-black tabular-nums focus:outline-none transition-all bg-white dark:bg-canvas-900 text-navy dark:text-canvas-50"
          style={{ border: "1.5px solid hsl(var(--input))" }}
          onFocus={(e) => (e.currentTarget.style.borderColor = accent)}
          onBlur={(e) => (e.currentTarget.style.borderColor = "hsl(var(--input))")}
        />
        <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-faint-blue pointer-events-none">
          %
        </span>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  sub,
  highlight = false,
}: {
  label: string;
  value: ReactNode;
  sub?: string;
  highlight?: boolean;
}) {
  return (
    <div>
      <p className="text-[10px] font-bold uppercase tracking-widest text-faint-blue mb-1">
        {label}
      </p>
      <p
        className={`font-black tabular-nums ${
          highlight
            ? "text-electric text-xl"
            : "text-navy dark:text-canvas-50 text-base"
        }`}
      >
        {value}
      </p>
      {sub && <p className="text-[10px] text-faint-blue">{sub}</p>}
    </div>
  );
}
