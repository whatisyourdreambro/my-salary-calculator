"use client";

// 이직 오퍼 비교 (2026-12-28 순서를 바꿈) — 오퍼 두 개가 나란히 맨 위에, 답은 바로 아래에 넣는 대로 보인다.
// 종전에는 비과세액·가족 수를 묻는 카드가 먼저 나오고, 오퍼 둘이 위아래로 놓이고, 단추를 눌러야 답이 나왔다.
// 금액은 단추를 누르기 전이나 뒤나 같은 엔진(offerComparison.ts)의 값이다 — 넣는 대로 보이는 답은 offerLive.ts.
import { useEffect, useReducer, useRef, useState, type CSSProperties } from "react";
import { flushSync } from "react-dom";
import { usePathname } from "next/navigation";
import { initialOfferComparisonState, offerComparisonReducer, explainOfferDifference } from "@/lib/offerComparison";
import { firstEmpty, gapWords, leadOf, liveOffers, offerName, type LiveOffers } from "@/lib/offerLive";
import { takeOfferNames } from "@/lib/offerNames";
import { trackOfferCompareComplete, trackOfferCompareExplanationView } from "@/lib/analytics";
import { consumeOfferComparisonHandoff, type OfferComparisonConditions } from "@/lib/offerComparisonHandoff";
import { prepareOfferComparisonExport } from "@/lib/offerComparisonExport";
import Link from "@/components/AppLink";
import { CURRENT_RATES_YEAR } from "@/config/currentRates";
import CurrencyInput from "./CurrencyInput";
import { Crown, X } from "lucide-react";
import AnimatedNumber from "@/components/AnimatedNumber";
import NumberInput from "@/components/NumberInput";
import Chevron from "@/components/calc/Chevron";
import LiveAnswer from "@/components/calc/LiveAnswer";
import WonField from "@/components/calc/WonField";
import { digits, readBack } from "@/lib/moneyWords";
import "./pay/looks.css";
import "./offer.css";

/** 칸의 이름 — 한 쪽에 한 번만 놓이는 계산기다. 새로 고쳐도 같은 이름이라 넣은 값이 남는다(useKept) */
const id = "offer";
const smoothly = () => (matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");
const formatNumber = (value: number) => value.toLocaleString("ko-KR");
const signed = (value: number) => `${value > 0 ? "+" : ""}${formatNumber(value)}원`;

export default function SalaryComparator() {
  const [state, dispatch] = useReducer(offerComparisonReducer, initialOfferComparisonState);
  const { offers, settings } = state;
  /** 화면에 보이는 답 — 연봉을 치는 도중(4,200,000 …)에는 바꾸지 않는다 */
  const [live, setLive] = useState<LiveOffers>(() => liveOffers(offers, settings));
  /** 자세한 내용을 펼쳤다. 그 뒤로는 값을 고칠 때마다 함께 바뀐다 */
  const [opened, setOpened] = useState(false);
  /** 비어 있는 칸을 알려 주는 말. n 은 다시 누를 때마다 흔들리게 */
  const [ask, setAsk] = useState({ n: 0, text: "" });
  const comparison = opened ? live.comparison : null;
  const [capturing, setCapturing] = useState(false);
  const [shareMessage, setShareMessage] = useState("");
  const [anonymousNames, setAnonymousNames] = useState(true);
  const [handoff, setHandoff] = useState<OfferComparisonConditions | null>(null);
  const handoffConsumed = useRef(false);
  const resultsRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const settingsRef = useRef<HTMLDetailsElement>(null);
  const addRef = useRef<HTMLButtonElement>(null);
  const currentComparison = useRef(comparison);
  const completed = useRef(false);
  const explained = useRef<typeof comparison>(null);
  currentComparison.current = comparison;
  const pathname = usePathname();

  useEffect(() => { completed.current = false; explained.current = null; }, [pathname]);
  useEffect(() => {
    if (pathname !== "/calc/offer-compare" || handoffConsumed.current) return;
    handoffConsumed.current = true;
    try {
      setHandoff(consumeOfferComparisonHandoff(window.sessionStorage));
      takeOfferNames(window.sessionStorage)?.forEach((value, index) => dispatch({ type: "offer", id: index + 1, field: "companyName", value }));
    } catch { /* Restricted storage leaves manual entry available. */ }
  }, [pathname]);
  useEffect(() => {
    const next = liveOffers(offers, settings);
    // 1,000만원이 안 되는 연봉은 거의 언제나 아직 치는 중이다 — 멈출 때까지 앞의 답을 그대로 둔다
    if (!next.problem && !offers.some(offer => { const won = digits(offer.salary); return won > 0 && won < 10_000_000; })) { setLive(next); return; }
    const timer = setTimeout(() => setLive(next), 900);
    return () => clearTimeout(timer);
  }, [offers, settings]);
  useEffect(() => { setShareMessage(""); }, [comparison]);
  // 무엇이든 고치면 앞의 말은 거둔다
  useEffect(() => { setAsk(now => (now.text ? { ...now, text: "" } : now)); }, [offers, settings]);

  const salaryField = (offerId: number) => document.getElementById(`${id}-salary-${offerId}`);
  /** 새 오퍼 칸은 단추 위쪽에 생긴다 — 그 칸으로 데려가 바로 치게 한다(휴대폰 자판은 누른 그 순간에 부른 focus 에만 열린다) */
  const addOffer = () => {
    flushSync(() => dispatch({ type: "add" }));
    const field = salaryField(Math.max(...offers.map(offer => offer.id)) + 1);
    field?.focus({ preventScroll: true });
    field?.closest("fieldset")?.scrollIntoView({ block: "center", behavior: smoothly() });
  };
  const say = (text: string) => setAsk(now => ({ n: now.n + 1, text }));
  const submit = (trusted: boolean) => {
    // 빈 오퍼가 있으면 그 칸으로 데려간다 — 휴대폰 자판의 "완료"로도 다음 칸에 간다
    const empty = firstEmpty(offers);
    if (empty >= 0) {
      say(`${offerName(offers, offers[empty].id)} 연봉을 넣어 주세요.`);
      salaryField(offers[empty].id)?.focus();
      return;
    }
    const next = liveOffers(offers, settings);
    setLive(next);
    if (!next.comparison) {
      say(next.problem ?? "넣은 금액을 다시 확인해 주세요.");
      if (settingsRef.current) settingsRef.current.open = true;
      return;
    }
    setAsk(now => ({ ...now, text: "" }));
    setOpened(true);
    if (trusted) {
      trackOfferCompareComplete(completed.current ? "recalculate" : "first");
      completed.current = true;
    }
    // 새로 그린 제목으로 — 펼치기 전에는 제목이 없다. 초점만 주면 휴대폰에서는 화면 맨 아래에 걸린다
    setTimeout(() => {
      headingRef.current?.focus({ preventScroll: true });
      resultsRef.current?.scrollIntoView({ block: "start", behavior: smoothly() });
    });
  };

  const handleCapture = async () => {
    const snapshot = comparison;
    const element = resultsRef.current;
    if (!snapshot || !element || capturing) return;
    const expanded = Array.from(element.querySelectorAll("details"), details => details.open);
    setCapturing(true);
    setShareMessage("");
    try {
      const { default: html2canvas } = await import("@/lib/captureElement");
      if (currentComparison.current !== snapshot) return;
      const canvas = await html2canvas(element, { scale: 2,
        backgroundColor: document.documentElement.classList.contains("dark") ? "#1a202c" : "#ffffff",
        onclone: clonedDocument => {
          const clonedArea = clonedDocument.getElementById(element.id);
          if (clonedArea) prepareOfferComparisonExport(clonedArea, expanded);
        } });
      if (currentComparison.current !== snapshot) return;
      const link = document.createElement("a");
      link.download = "연봉비교_결과_moneysalary.png";
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch {
      setShareMessage("이미지를 저장하지 못했습니다. 현재 결과를 확인한 뒤 다시 시도해 주세요.");
    } finally { setCapturing(false); }
  };

  const copyPublicLink = async () => {
    try {
      await navigator.clipboard.writeText("같은 조건으로 오퍼의 예상 실수령액을 비교해 보세요. https://www.moneysalary.com/calc/offer-compare");
      setShareMessage("금액과 회사명이 없는 계산기 링크를 복사했습니다.");
    } catch { setShareMessage("링크를 복사하지 못했습니다. https://www.moneysalary.com/calc/offer-compare 주소를 이용해 주세요."); }
  };
  const displayName = (offerId: number, name: string) => anonymousNames
    ? `오퍼 ${String.fromCharCode(65 + offers.findIndex(offer => offer.id === offerId))}` : name;
  const rowOf = (offerId: number) => live.rows.find(row => row?.id === offerId) ?? null;
  const nameOf = (offerId: number) => offerName(offers, offerId);
  const lead = leadOf(live.rows);
  const only = live.rows.filter(row => row).length === 1 ? live.rows.find(row => row) : null;
  const most = Math.max(...live.rows.map(row => row?.monthlyNet ?? 0));
  const waiting = offers.find(offer => !rowOf(offer.id));
  const many = offers.length > 2;
  /** 답 한 줄: 이름(길면 줄인다) · 그 뒤의 말 · 굴러가는 금액 · 끝말. 언제나 한 줄이라 아래 광고가 움직이지 않는다 */
  const answer: { name?: string; text: string; won?: number; tail?: string } = lead
    ? lead.lead ? { name: nameOf(lead.lead.id), text: many ? "에서 가장 많이 받아요" : "에서 월 ", ...(many ? {} : { won: lead.month, tail: " 더 받아요" }) } : { text: `${many ? "많이 주는 두 곳" : "두 오퍼"}의 월 실수령이 같아요` }
    : only ? { name: nameOf(only.id), text: "에서 월 ", won: only.monthlyNet, tail: " 받아요" } : { text: "연봉을 넣으면 바로 비교해 드려요" };
  /** 답 아래의 작은 한 줄 */
  const under = live.problem ?? (lead?.lead ? `${many ? `2위보다 월 ${formatNumber(lead.month)}원 많아요. ` : ""}${gapWords(lead)}` : waiting && only ? `${nameOf(waiting.id)} 연봉도 넣어 보세요.` : "세금과 4대보험을 뺀 예상 금액이에요.");
  const baseline = comparison?.results.find(result => result.id === comparison.baselineId);
  const highestMonthlyNet = comparison?.results[0]?.monthlyNet;
  const inputStyle = "w-full min-w-0 p-3 bg-secondary/50 border border-border rounded-lg focus:ring-2 focus:ring-primary";

  return (
    <div className="space-y-6">
      {handoff && <section className="rounded-xl border border-primary bg-primary/5 p-4 space-y-3" aria-label="홈에서 가져온 조건 확인">
        <h2 className="font-bold">홈에서 계산한 조건을 적용할까요?</h2>
        <p className="text-sm">세전 연봉 {formatNumber(handoff.annualGross)}원 · 월 비과세 {formatNumber(handoff.nonTaxableMonthly)}원(연봉에 포함) · 기본공제 대상 {handoff.dependents}명 · 공제 대상 자녀 {handoff.children}명</p>
        <p className="text-xs text-muted-foreground">적용하면 첫 오퍼의 계약 연봉과 공통 조건을 바꾸고, 첫 오퍼의 추가 성과급·수당은 비웁니다. 두 번째 오퍼는 유지합니다.</p>
        <p className="text-xs text-muted-foreground">홈의 정규직 계산과 같은 {CURRENT_RATES_YEAR}년 모델로 다시 계산합니다. 연간 총액·월 비과세액·가족 조건이 같으면 예상 실수령액도 같습니다.</p>
        <div className="flex flex-col sm:flex-row gap-2">
          <button type="button" className="rounded-lg bg-primary text-primary-foreground px-4 py-3 font-semibold" onClick={() => {
            dispatch({ type: "prefill", ...handoff });
            setHandoff(null);
          }}>첫 오퍼와 공통 조건에 적용</button>
          <button type="button" className="rounded-lg border border-border px-4 py-3" onClick={() => setHandoff(null)}>사용하지 않고 닫기</button>
        </div>
      </section>}
      <form onSubmit={event => { event.preventDefault(); submit(event.nativeEvent.isTrusted); }} noValidate className="space-y-3">
        <div className="grid grid-cols-2 gap-2 sm:gap-4">
          {offers.map((offer, index) => (
            <fieldset key={offer.id} data-offer="" data-ahead={lead?.lead?.id === offer.id ? "" : undefined} data-ms-enter={index > 1 ? "new" : undefined} className="ms-offer">
              <legend className="sr-only">오퍼 {index + 1}</legend>
              <div className="mb-1 flex items-center gap-2">
                <span aria-hidden="true" className="ms-offer-badge">{String.fromCharCode(65 + index)}
                  {lead?.lead?.id === offer.id && <span data-ms-enter="pop" className="absolute -right-2 -top-2.5 text-amber-500"><Crown className="h-5 w-5 rotate-12" fill="currentColor" strokeWidth={1.5} /></span>}
                </span>
                {/* 처음 이름("A 회사")은 자리표시라 누르면 통째로 골라진다 — 바로 치면 바뀐다 */}
                <input id={`${id}-company-${offer.id}`} aria-label={`오퍼 ${index + 1} 회사명`} type="text" maxLength={60} value={offer.companyName} autoComplete="off" enterKeyHint="next"
                  onFocus={event => event.target.select()}
                  onKeyDown={event => { if (event.key === "Enter" && !event.nativeEvent.isComposing) { event.preventDefault(); salaryField(offer.id)?.focus(); } }}
                  onChange={event => dispatch({ type: "offer", id: offer.id, field: "companyName", value: event.target.value })}
                  placeholder="회사 이름" className="ms-offer-name" />
              </div>
              <div className="space-y-6">
                <WonField id={`${id}-salary-${offer.id}`} label="연봉" name={`오퍼 ${index + 1} 계약 연봉 (세전)`} value={offer.salary} strong tight above max={200_000_000} step={1_000_000}
                  onChange={value => dispatch({ type: "offer", id: offer.id, field: "salary", value })} />
                <div className="grid grid-cols-1 gap-x-3 gap-y-6 sm:grid-cols-2">
                  <WonField id={`${id}-bonus-${offer.id}`} label="성과급" name={`오퍼 ${index + 1} 추가 성과급 (연)`} value={offer.bonus} tight above max={100_000_000} step={1_000_000}
                    onChange={value => dispatch({ type: "offer", id: offer.id, field: "bonus", value })} />
                  <WonField id={`${id}-overtime-${offer.id}`} label="수당" name={`오퍼 ${index + 1} 추가 수당 (연)`} value={offer.overtime} tight above max={50_000_000} step={500_000}
                    onChange={value => dispatch({ type: "offer", id: offer.id, field: "overtime", value })} />
                </div>
              </div>
              {offers.length > 2 && <button type="button" onClick={() => { flushSync(() => dispatch({ type: "remove", id: offer.id })); addRef.current?.focus(); }}
                aria-label={`오퍼 ${index + 1} 지우기`} className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-1 rounded-lg text-[13px] font-semibold text-muted-foreground hover:text-destructive"><X size={15} aria-hidden="true" />지우기</button>}
            </fieldset>
          ))}
        </div>
        <p className="break-keep text-xs leading-4 text-muted-foreground">모두 세전, 1년 금액이에요. 연봉에 이미 들어 있는 성과급·수당은 비워 두세요.</p>

        {/* 넣는 대로 보이는 답 — 오퍼 둘일 때 높이는 비었을 때나 다 넣었을 때나 같다 */}
        <section aria-label="지금 넣은 금액의 답" className="ms-offer-live rounded-2xl bg-accent p-3 sm:p-4">
          <p id="offer-live" aria-hidden="true" className="mb-2.5 flex whitespace-nowrap px-1 text-base font-bold leading-6 text-foreground min-[360px]:text-[17px] sm:text-lg">
            {answer.name && <span className="min-w-0 truncate">{answer.name}</span>}
            <span className="shrink-0 whitespace-pre">{answer.text}{answer.won !== undefined && <><AnimatedNumber value={answer.won} suffix="원" className="text-link tabular-nums" />{answer.tail}</>}</span>
          </p>
          <p role="status" className="sr-only">{`${answer.name ?? ""}${answer.text}${answer.won === undefined ? "" : `${formatNumber(answer.won)}원${answer.tail}`}`}</p>
          <ul className="space-y-1.5">
            {offers.map(offer => {
              const row = rowOf(offer.id);
              return (
                <li key={offer.id} className="ms-lane" data-ahead={row && row.monthlyNet === most ? "" : undefined} style={{ "--v": row ? (row.monthlyNet / most).toFixed(4) : 0 } as CSSProperties}>
                  <i aria-hidden="true" />
                  <span className="min-w-0 truncate text-sm font-semibold">{nameOf(offer.id)}</span>
                  {row ? <span className="shrink-0 whitespace-nowrap text-[15px] font-bold tabular-nums">월 <AnimatedNumber value={row.monthlyNet} suffix="원" /></span>
                    : <button type="button" aria-label={`${nameOf(offer.id)} 연봉 넣기`} onClick={() => salaryField(offer.id)?.focus()} className="-mr-3 inline-flex min-h-11 shrink-0 items-center px-3 text-[13px] font-semibold text-link">연봉 넣기</button>}
                </li>
              );
            })}
          </ul>
          <p className="mt-2 break-keep px-1 text-xs leading-4 text-muted-foreground">{under}</p>
        </section>
        {lead?.lead && <LiveAnswer to="offer-live" label={`${nameOf(lead.lead.id).slice(0, 8)} 월`} text={`+${formatNumber(lead.month)}원`} />}

        {/* 비과세액·가족 수는 바꾸는 사람이 드물다 — 지금 값을 한 줄로 보이고, 누르면 고친다 */}
        <details ref={settingsRef} className="group rounded-2xl border border-border bg-card">
          <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 rounded-2xl px-4 py-2 pay-summary-webkit-details">
            <span className="min-w-0 flex-1 sm:flex sm:items-baseline sm:gap-3">
              <span className="block text-sm font-bold leading-5">모든 오퍼에 적용할 조건</span>
              <span className="block break-keep text-[13px] leading-5 text-muted-foreground">{`비과세 월 ${readBack(digits(settings.nonTaxableAmount), "원")} · ${settings.dependents > 1 ? `가족 ${settings.dependents}명` : "부양가족 없음"}${settings.children ? ` · 자녀 ${settings.children}명` : ""}`}</span>
            </span>
            <span className="shrink-0 text-[13px] font-semibold text-link">고치기</span>
            <Chevron />
          </summary>
          <div className="space-y-4 border-t border-border p-4">
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
              <div className="max-md:col-span-2"><CurrencyInput label="비과세액 (월, 총액에 포함)" value={settings.nonTaxableAmount}
                onValueChange={value => dispatch({ type: "settings", value: { ...settings, nonTaxableAmount: value } })}
                quickAmounts={[100000, 50000]} className="pr-8" /></div>
              <div className="flex flex-col justify-between md:justify-start">
                <label htmlFor={`${id}-dependents`} className="block break-keep text-sm font-medium mb-2">기본공제 대상 가족 (본인 포함)</label>
                <NumberInput id={`${id}-dependents`} type="number" min={1} max={20} step={1} value={settings.dependents}
                  onChange={event => dispatch({ type: "settings", value: { ...settings, dependents: event.target.value === "" ? 0 : Number(event.target.value) } })}
                  className={inputStyle} aria-describedby={`${id}-family-help`} />
              </div>
              {/* 이 칸은 월 원천징수(근로소득 간이세액표, 시행령 별표2 비고 3 — 8세 이상 20세 이하 자녀)에 들어가는 자녀 수다.
                  연말정산 자녀세액공제(2026년 귀속 9세 이상·2017년생 제외, 부칙 법률 제21548호)와 다른 규정이라 '만 8세 이상' 을 유지하고,
                  결과 요약에서도 '자녀세액공제 대상' 이 아니라 '8~20세 자녀' 로 적는다 (2026-10-05) */}
              <div className="flex flex-col justify-between md:justify-start">
                <label htmlFor={`${id}-children`} className="block break-keep text-sm font-medium mb-2">만 8세 이상 공제 대상 자녀</label>
                <NumberInput id={`${id}-children`} type="number" min={0} max={10} step={1} value={settings.children}
                  onChange={event => dispatch({ type: "settings", value: { ...settings, children: event.target.value === "" ? 0 : Number(event.target.value) } })}
                  className={inputStyle} aria-describedby={`${id}-family-help`} />
              </div>
            </div>
            <p id={`${id}-family-help`} className="text-xs text-muted-foreground">비과세액은 세전 총액에 들어 있는 금액입니다. 자녀·손자녀는 소득·기본공제 조건을 충족하는 만 8세 이상 인원입니다(통상 만 20세 이하, 장애인 나이 예외). 위 가족 수에도 포함해 주세요.</p>
          </div>
        </details>

        {ask.text && <p key={ask.n} role="alert" data-ms-enter="shake" className="rounded-xl pay-destructive-10 px-4 py-3 text-sm font-semibold text-destructive">{ask.text}</p>}
        <div className="flex gap-2 sm:gap-3">
          <button ref={addRef} type="button" onClick={addOffer} disabled={offers.length >= 10}
            className="ms-button ms-button-secondary flex-1 whitespace-nowrap">+ 오퍼 추가</button>
          <button type="submit" className="ms-button ms-button-primary flex-[2] whitespace-nowrap">자세히 비교하기</button>
        </div>
        <p className="text-xs leading-4 text-muted-foreground">주식 보상·복지·근로시간·퇴직금은 이번 금액 비교에 포함하지 않습니다.</p>
      </form>
      {comparison && baseline && (
        <>
          <label className="flex items-center gap-3 rounded-lg bg-secondary p-4 text-sm">
            <input type="checkbox" checked={anonymousNames} disabled={capturing} onChange={event => setAnonymousNames(event.target.checked)} />
            아래 결과와 저장 이미지의 회사명을 오퍼 A/B로 표시
          </label>
          <div id={`${id}-export`} ref={resultsRef} className="min-w-0 bg-card p-4 sm:p-6 rounded-xl border border-border space-y-5">
            <h2 ref={headingRef} tabIndex={-1} className="text-xl sm:text-2xl font-bold focus:outline-none">같은 조건의 월 예상 실수령 비교</h2>
            <p className="text-sm text-muted-foreground">월 예상 실수령액이 큰 순서입니다. 소득세는 근로소득 간이세액표 기준 월 원천징수액이며, 성과급 지급월 입금액이나 연말정산 확정 세액은 아닙니다.</p>
            <div className="rounded-lg bg-secondary p-4 text-sm">
              <p>{CURRENT_RATES_YEAR}년 기준 모델 · 월 비과세 {formatNumber(comparison.settings.monthlyNonTaxable)}원 · 기본공제 대상 {comparison.settings.dependents}명(본인 포함) · 8~20세 자녀 {comparison.settings.children}명</p>
              <details className="group mt-1"><summary className="flex min-h-11 cursor-pointer list-none items-center gap-1 text-[13px] font-semibold text-link pay-summary-webkit-details">계산 기준 자세히 보기<Chevron /></summary>
              <p className="text-xs text-muted-foreground">국민연금 상·하한은 2026년 7월 이후 기준입니다. 중소기업 청년 감면, 장애인·경로우대 추가공제와 개인별 연말정산 공제는 반영하지 않습니다(보험료 공제는 반영). 같은 공통 조건이어도 소득에 따른 세금·보험료가 달라집니다.</p>
              <p className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-xs"><Link href="/income-tax-2026" className="text-primary underline">세율·공제 기준 설명</Link><Link href="/social-insurance-rates-2026" className="text-primary underline">보험료 기준 설명</Link></p>
              </details>
            </div>
            {comparison.results.map(result => {
              const difference = explainOfferDifference(result, baseline);
              const highest = result.monthlyNet === highestMonthlyNet;
              const differenceRows: [string, number][] = [
                ["계약 연봉 차이", difference.salary], ["추가 성과급 차이", difference.bonus], ["추가 수당 차이", difference.overtime],
                ["세전 총액 차이", difference.gross], ["보험료 차이 (연환산)", difference.insurance], ["소득세·지방소득세 차이 (연환산)", difference.tax],
                ["원 단위 처리 조정 차이", difference.rounding], ["공제액 차이 (연환산)", difference.deductions],
                ["실수령액 차이 (연환산)", difference.net], ["월 예상 실수령액 차이", difference.monthlyNet],
              ];
              return (
                <section key={result.id} className={`min-w-0 rounded-lg border-2 px-4 py-2.5 space-y-3 ${highest ? "border-primary bg-primary/5" : "border-border"}`}>
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-lg font-bold break-words">{displayName(result.id, result.companyName)}</h3>
                      {highest && <p className="flex items-center gap-1 text-xs font-bold text-primary"><Crown size={14} aria-hidden="true" data-ms-enter="pop" />월 예상 실수령 최고{comparison.results.filter(item => item.monthlyNet === highestMonthlyNet).length > 1 ? " (공동)" : ""}</p>}
                    </div>
                    <p className="text-xl font-bold text-primary break-words">월 <AnimatedNumber value={result.monthlyNet} suffix="원" /></p>
                  </div>
                  {/* 가장 많이 받는 오퍼를 끝까지 찬 것으로 본 막대. 이 상자는 이미지로 저장하므로(html2canvas) 너비로 그린다.
                      막대 자리 24px 는 상자 위아래와 줄 사이에서 냈다 — 카드 높이는 종전 그대로(아래에 광고가 있다) */}
                  <div aria-hidden="true" className="!mt-2 h-2 overflow-hidden rounded-full bg-secondary">
                    <div data-ms-bar="" className="h-full rounded-full" style={{ width: `${highestMonthlyNet ? (result.monthlyNet / highestMonthlyNet) * 100 : 0}%`, background: highest ? "var(--pay-net)" : "hsl(var(--input))" }} />
                  </div>
                  <dl className="!mt-2 grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                    <div><dt className="text-muted-foreground">연 세전 총액</dt><dd className="font-semibold break-words">{formatNumber(result.totalAnnual)}원</dd></div>
                    <div><dt className="text-muted-foreground">공제액 연환산</dt><dd className="font-semibold break-words">{formatNumber(result.annualDeduction)}원</dd></div>
                    <div><dt className="text-muted-foreground">실수령액 연환산</dt><dd className="font-semibold break-words">{formatNumber(result.annualNet)}원</dd></div>
                  </dl>
                  <details className="rounded-lg bg-background p-3">
                    <summary className="cursor-pointer font-semibold text-sm" onClick={event => {
                      const details = event.currentTarget.parentElement as HTMLDetailsElement;
                      if (!details.open && event.nativeEvent.isTrusted && explained.current !== comparison) {
                        explained.current = comparison;
                        trackOfferCompareExplanationView();
                      }
                    }}>{result.id === baseline.id ? "기준 오퍼의 계산 내용" : `${displayName(baseline.id, baseline.companyName)}와 결과가 다른 이유`}</summary>
                    <div className="mt-3 space-y-3 text-sm break-words">
                      <p>계약 연봉 {formatNumber(result.salary)}원 + 추가 성과급 {formatNumber(result.bonus)}원 + 추가 수당 {formatNumber(result.overtime)}원 = 연 세전 총액 {formatNumber(result.totalAnnual)}원</p>
                      <p>보험료 연환산 {formatNumber(result.annualInsurance)}원 + 소득세·지방소득세 연환산 {formatNumber(result.annualTax)}원 + 원 단위 처리 조정 {signed(result.roundingAdjustment)} = 공제액 연환산 {formatNumber(result.annualDeduction)}원</p>
                      {result.id !== baseline.id && <>
                        <p>첫 번째로 입력한 <strong>{displayName(baseline.id, baseline.companyName)}</strong>를 기준으로 비교합니다.</p>
                        <dl className="space-y-2">{differenceRows.map(([label, value]) => (
                          <div key={label} className="flex flex-wrap justify-between gap-x-4 gap-y-1"><dt>{label}</dt><dd className="font-semibold">{signed(value)}</dd></div>
                        ))}</dl>
                        <p className="rounded bg-secondary p-3">세전 차이 {signed(difference.gross)} − 공제 차이 ({signed(difference.deductions)}) = 실수령 차이 {signed(difference.net)} (연환산)</p>
                        <p className="text-xs text-muted-foreground">공제 차이가 양수면 기준 오퍼보다 더 공제되고, 음수면 덜 공제됩니다. 급여·성과급·수당을 합친 소득으로 계산하므로 각 입력이 세금에 미친 효과를 독립적으로 더한 값은 아닙니다.</p>
                      </>}
                      <p className="text-xs text-muted-foreground">홈과 같은 월 계산값을 12배했습니다. 원 단위 이하 처리에 따른 연환산 차이를 조정해 세전 총액 − 공제액 = 실수령액이 맞도록 표시합니다.</p>
                    </div>
                  </details>
                </section>
              );
            })}
            <p className="text-xs text-muted-foreground">금액 기준의 비교이며 보상 확정 여부, 근로시간, 복지, 고용 안정성을 포함한 이직 추천 순위는 아닙니다.</p>
          </div>
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground">이미지에는 위 결과 영역의 이름·금액·공통 조건과 펼쳐 둔 설명이 포함됩니다. 익명 표시는 이름만 바꾸며 금액은 숨기지 않습니다. 공유 전에 위 미리보기를 확인하세요.</p>
            <button type="button" onClick={handleCapture} disabled={capturing}
              className="w-full py-3 bg-secondary font-semibold rounded-lg disabled:opacity-50">{capturing ? "이미지 만드는 중…" : "결과 이미지 저장"}</button>
            <button type="button" onClick={copyPublicLink} className="w-full py-3 border border-border rounded-lg font-semibold">금액 없는 계산기 링크 복사</button>
            <p role="status" aria-live="polite" className="text-sm">{shareMessage}</p>
          </div>
        </>
      )}
    </div>
  );
}
