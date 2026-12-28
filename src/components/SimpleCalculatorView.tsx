// src/components/SimpleCalculatorView.tsx
//
// 간이 계산기(202종) 공통 UI — 입력과 결과. 설명·공식·FAQ·관련 계산기처럼 움직이지 않는 글은 서버가 그려
// children 으로 넘긴다(SimpleCalculatorArticle, 2026-12-27) — 자리와 순서는 종전 그대로다.
//
// 번들 분리 (2026-09-11): 종전에는 이 클라이언트 컴포넌트가 `@/lib/simpleCalculators` 를 직접
// import 해 202종 정의 전체(설명·FAQ·공식 텍스트 포함, 청크 507KB·gzip 151KB)가 /calc/[slug]
// 202쪽 모두의 첫 로드 JS 에 포함됐다(라우트 JS 170KB — 다른 라우트 6~18KB 대비 유일한 이상치).
// 이제 필드는 서버 페이지가 props(calc)로 넘기고, compute 함수만 자기 배치 파일 하나를
// 동적 import 해 얻는다(computeLoader). 프리렌더/하이드레이션은 서버가 계산한 initialResult 를
// 쓰므로 첫 화면은 종전과 동일하고, compute 가 도착하면(대개 하이드레이션 직후) 입력이 살아난다.
// ★ 이 파일에서 `@/lib/simpleCalculators`(index) 를 import 하지 말 것 — 테스트가 막는다.
//
// 화면 (2026-12-27, 구역 D)
//  - 칸: 치거나 아래 테두리의 손잡이를 민다. 칸 오른쪽에 금액을 말로 되읽고("1억 2,000만원"), 범위를 벗어나면 그 자리에 범위가 뜬다.
//  - 결과 카드: 처음 보일 때 "얼마일까요?" 판이 넘어가며 답이 나온다. 그림 한 칸(ResultPicture)은 값에 따라 움직인다.
//  - 결과가 화면 아래에 있으면 머리글 밑에 답이 뜬다(LiveAnswer). 넣은 값은 이 탭에만 남아(sessionStorage) 돌아오면 그대로 있다.

"use client";

import { useState, useMemo, useRef, useEffect, useId, useCallback, Suspense, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { Calculator } from "lucide-react";
import type { CalculatorChoice, CalculatorDef, CalculatorResult } from "@/lib/simpleCalculators/types";
import type { FieldView } from "@/lib/simpleCalculators/fieldView";
import type { Picture } from "@/lib/simpleCalculators/pictures";
import { dayInKorea, fieldsOn } from "@/lib/simpleCalculators/dated";
import { pick, plot as draw, rowsOf, unitOf, usesAnswer, type Plot } from "@/lib/simpleCalculators/pictureMath";
import { loadCalculatorCompute, type CalculatorBatch } from "@/lib/simpleCalculators/computeLoader";
import { CalcResultAd } from "./AdPlacement";
import ResultSharePanel from "./ResultSharePanel";
import { useCalculatorMeasurement } from "@/hooks/useCalculatorMeasurement";
import { useShow } from "@/hooks/useShow";
import { isValidCalculationNumber } from "@/lib/calculationMeasurement";
import { decodeSimpleCalculatorInputs, validateSimpleCalculatorInputs } from "@/lib/simpleCalculatorShare";
import AnimatedNumber from "@/components/AnimatedNumber";
import ChoiceRow from "@/components/calc/ChoiceRow";
import LiveAnswer from "@/components/calc/LiveAnswer";
import ResultPicture from "@/components/calc/ResultPicture";
import Slider from "@/components/calc/Slider";
import NumberInput from "@/components/NumberInput";
import { compactKo, readBack, room } from "@/lib/moneyWords";
import "@/components/calc/answer.css";
import { formatNumberDraft } from "@/lib/numberInput";

interface Props {
 slug: string;
 /** 제목·설명(공유 패널)과 입력 칸 — 하한·안내·막대 눈금은 서버가 정해서 넘긴다(fieldView.ts) */
 calc: { title: string; description: string; fields: FieldView[] };
 /** compute 가 들어 있는 배치 파일 키 (서버 getCalculatorBatch) */
 batch: CalculatorBatch;
 /** 기본값 입력의 서버 계산 결과 — compute 로드 전 첫 화면·하이드레이션에 사용 */
 initialResult: CalculatorResult;
 /** 결과 옆 그림(pictures.ts)과, 선으로 그리는 계산기의 첫 화면 선 */
 picture?: Picture;
 initialPlot?: Plot | null;
 /** 입력 칸 위의 한 줄 — 없으면 "예시 값입니다…" */
 intro?: string;
 /** 결과 아래의 "≈ 96만원" 줄을 두지 않는다(CalculatorDef.exact) */
 exact?: boolean;
 /** 이동 경로·제목 (서버) */
 header?: ReactNode;
 /** 공유 패널 아래의 글과 광고 (서버) */
 children?: ReactNode;
}

type ComputeFn = CalculatorDef["compute"];

/** 반 칸의 금액이 좁은 화면에서 잘리지 않게(320px 에서 "3,500,000"이 "3,500,0"으로 보였다) — 쉼표까지 센 글자 수마다,
 *  그 폭까지는 단위를 빼고 여덟 자리부터는 글자도 줄인다. 줄 높이는 그대로라 아래의 광고는 움직이지 않는다 */
const LONG: Readonly<Record<number, readonly [input: string, unit: string]>> = {
 7: ["max-[329px]:!pr-3", "max-[329px]:hidden"],
 8: ["max-[359px]:!pr-3", "max-[359px]:hidden"],
 9: ["max-[359px]:!pr-3", "max-[359px]:hidden"],
 10: ["max-[383px]:!pr-3 max-[383px]:text-[16px]", "max-[383px]:hidden"],
 11: ["max-[407px]:!pr-3 max-[407px]:text-[16px] max-[407px]:tracking-[-0.07em]", "max-[407px]:hidden"],
};

const formatNumber = (v: number, suffix?: string): string => {
 if (!Number.isFinite(v)) return "—"; // NaN/Infinity 공통 가드 (0 나눗셈·로그 등)
 if (suffix === "%") return `${v.toFixed(2)}%`;
 // 금액(원)은 반드시 원 단위 정확값으로 — 이 사이트의 계산기는 "정확한 금액"이
 // 존재 이유다. 종전 구현은 1만~1억 구간을 `(v/10000).toFixed(0)만` 으로 압축해
 // 환산 시급 23,974원을 "2만원"(-16.6%), 주휴수당 82,560원을 "8만원"으로 표시했다
 // (2026-09-06 전수검사 실브라우저 실측). 1억 이상도 억 단위 2자리라 ±50만원까지
 // 어긋났다. 압축 표기는 아래 compact 로 옮겨 보조 표기로만 쓴다.
 if (suffix === "원") return `${Math.round(v).toLocaleString("ko-KR")}원`;
 if (suffix) return `${v.toLocaleString("ko-KR", { maximumFractionDigits: 2 })}${suffix}`;
 return v.toLocaleString("ko-KR", { maximumFractionDigits: 2 });
};

/** SITE_CONFIG.url 과 같은 값(시험이 본다). seo.ts 를 가져오면 회사 설명 판정에 쓰는 공공기관 보수 자료 8KB 가 202쪽 스크립트에 딸려 온다 */
const SITE = "https://www.moneysalary.com";

/** 칸 오른쪽에 뜨는 범위 — "0~50%", "1개월 이상". 반 칸은 친 숫자를 가리지 않게 단위 없이 "1~168" */
const rangeMessage = ({ min, max, suffix = "", half }: FieldView): string => {
 const say = (n: number) => (n >= 1e12 ? `${n / 1e12}조` : n.toLocaleString("ko-KR")), unit = half ? "" : suffix;
 if (min !== undefined && max !== undefined) return `${say(min)}~${say(max)}${half ? "" : `${suffix}만`}`;
 if (min !== undefined) return `${say(min)}${unit} 이상`;
 if (max !== undefined) return `${say(max)}${unit} 이하`;
 return "숫자를 넣어 주세요";
};

/** 이 탭에만 남기는 입력 — 다른 쪽에 갔다 오거나 새로 고쳐도 그대로. 주소와 서버에는 넣지 않는다 */
const keptName = (slug: string) => `moneysalary:calc:${slug}`;
function keep(slug: string, raw: Record<string, string> | null) {
 try { if (raw) sessionStorage.setItem(keptName(slug), JSON.stringify(raw)); else sessionStorage.removeItem(keptName(slug)); } catch { /* 저장할 수 없는 브라우저 */ }
}
function kept(slug: string, fields: FieldView[]): Record<string, string> | null {
 try {
 const raw = JSON.parse(sessionStorage.getItem(keptName(slug)) ?? "null") as Record<string, string> | null;
 return raw && fields.every((f) => typeof raw[f.name] === "string" && /^-?\d*\.?\d*$/.test(raw[f.name])) ? raw : null;
 } catch { return null; }
}
const toNumber = (raw: string) => Number(raw) || 0;

/** "얼마일까요?" — 결과가 나오기 전 판에 적힌 물음 */
const question = (unit = "") => (unit === "원" ? "얼마일까요?" : unit[0] === "%" ? "몇 %일까요?" : /^(개월|년|일|회|건|명|개|시)/.test(unit) ? `몇 ${unit.split(" ")[0]}일까요?` : "결과는?");

export default function SimpleCalculatorView({ slug, ...rest }: Props) {
 const [shareToken, setShareToken] = useState<string | null>(null);
 return <>
 <Suspense fallback={null}><SimpleShareQuery onChange={setShareToken} /></Suspense>
 <SimpleCalculatorInstance key={`${slug}:${shareToken ?? ""}`} slug={slug} {...rest} shareToken={shareToken} />
 </>;
}

// Keep the static calculator HTML outside the search-parameter Suspense boundary.
function SimpleShareQuery({ onChange }: { onChange: (token: string | null) => void }) {
 const params = useSearchParams();
 const token = params.get("v");
 useEffect(() => { onChange(token); }, [token, onChange]);
 return null;
}

function SimpleCalculatorInstance({ slug, calc, batch, initialResult, picture, initialPlot = null, intro = "예시 값입니다. 내 조건으로 바꿔 보세요.", exact, header, children, shareToken }: Props & { shareToken: string | null }) {
 // label htmlFor ↔ input id 연결용 인스턴스 고유 접두사 (간이 계산기 ~200종 일괄)
 const fieldIdPrefix = useId();
 const resultCardRef = useRef<HTMLElement | null>(null);

 /** 서버가 보낸 칸. 방문한 날이 예시 값이 바뀌는 날(1월 1일 등)을 지났으면 아래 효과가 그날의 것으로 바꾼다 */
 const [fields, setFields] = useState(calc.fields);
 // compute 지연 로드 — 배치 청크 하나만 받는다. 실패 시 서버 초기 결과는 그대로 두고 안내만 붙인다.
 const [compute, setCompute] = useState<ComputeFn | null>(null);
 const [computeFailed, setComputeFailed] = useState(false);
 useEffect(() => {
 let alive = true;
 loadCalculatorCompute(batch, slug)
 .then((fn) => { if (!alive) return; if (fn) setCompute(() => fn); else setComputeFailed(true); })
 .catch(() => { if (alive) setComputeFailed(true); });
 return () => { alive = false; };
 }, [batch, slug]);
 // 공유 인코딩·검증은 compute 가 필요하므로 로드 뒤에만 완전한 정의를 만든다.
 const fullCalc = useMemo<Pick<CalculatorDef, "fields" | "compute"> | null>(() => (compute ? { fields, compute } : null), [fields, compute]);

 const [inputs, setInputs] = useState<Record<string, number>>(() => {
 const init: Record<string, number> = {};
 calc.fields.forEach((f) => { init[f.name] = f.defaultValue; });
 return init;
 });

 // 입력창에 실제로 찍힌 문자열. 숫자 state 와 분리해야 소수점을 입력할 수 있다.
 // 종전에는 value 를 inputs[name].toLocaleString() 으로 되돌렸기 때문에,
 // "3." 을 치는 순간 Number("3.")=3 → 리렌더로 DOM 이 "3" 으로 복구되어
 // 소수점이 사라졌다. 금리 3.5% 를 입력하면 35% 가 확정돼 월 상환액이 6배로
 // 계산됐다(2026-09-06 전수검사 실브라우저 실측: 143만원 → 875만원).
 const [rawInputs, setRawInputs] = useState<Record<string, string>>(() => {
 const init: Record<string, string> = {};
 calc.fields.forEach((f) => { init[f.name] = String(f.defaultValue); });
 return init;
 });
 /** 마지막에 넣은 글 — 화면이 다시 그려지기 전에 다음 칸을 치면 rawInputs 는 아직 앞의 것이다. 그것으로 합치면 방금 친 칸이 지워진다(2026-12-29) */
 const latest = useRef(rawInputs);

 // 공유 링크(?v=) 복원 — 검증에 compute 가 필요하므로 로드 뒤 1회 적용. 인스턴스는 token 별 key 로 재마운트된다.
 const [restoreState, setRestoreState] = useState<"none" | "pending" | "ok" | "failed">(shareToken ? "pending" : "none");
 useEffect(() => {
 if (!shareToken || !fullCalc) return;
 const restored = decodeSimpleCalculatorInputs(shareToken, fullCalc);
 if (restored) {
 setInputs(restored);
 const raw: Record<string, string> = {};
 for (const f of fullCalc.fields) raw[f.name] = String(restored[f.name]);
 latest.current = raw;
 setRawInputs(raw);
 setRestoreState("ok");
 } else {
 setRestoreState("failed");
 }
 }, [shareToken, fullCalc]);

 /** 값을 바꾼 적이 있나 · 마지막에 바꾼 칸(선 그림의 가로축) · 그 칸을 바꾸기 전의 답 · 막대보다 큰 값을 쳐서 늘어난 오른쪽 끝 */
 const [touched, setTouched] = useState(false);
 const [axis, setAxis] = useState(picture?.kind === "curve" ? picture.x : calc.fields.find((f) => f.scale)?.name);
 const [before, setBefore] = useState<CalculatorResult | null>(null);
 const [reach, setReach] = useState<Record<string, number>>({});
 /** 반 칸이 있는 계산기 — 휴대폰에서도 두 줄기로 놓고 나머지 칸은 두 줄기를 다 쓴다 */
 const halves = fields.some((f) => f.half);
 const place = (raw: Record<string, string>) => {
 latest.current = raw;
 setRawInputs(raw);
 setInputs(Object.fromEntries(fields.map((f) => [f.name, toNumber(raw[f.name])])));
 };
 const examples = (of: FieldView[]) => Object.fromEntries(of.map((f) => [f.name, String(f.defaultValue)]));
 useEffect(() => {
 if (!compute) return;
 const today = fieldsOn(calc.fields, dayInKorea(new Date()));
 if (today !== calc.fields) setFields(today);
 const raw = shareToken ? null : kept(slug, today);
 if (raw) { place(raw); setTouched(true); } else if (today !== calc.fields && !touched && !shareToken) place(examples(today));
 // compute 가 도착한 순간 한 번 — 그 뒤에 바뀌는 값은 스스로 적는다
 // eslint-disable-next-line react-hooks/exhaustive-deps
 }, [compute]);

 const inputsAreDefault = fields.every((f) => inputs[f.name] === f.defaultValue);

 // compute 로드 전: 기본값이면 서버 결과를 그대로, 값을 바꿨으면 잠시 대기(null).
 const result = useMemo<CalculatorResult | null>(() => {
 if (compute) {
 try { return compute(inputs); } catch { return { primary: { label: "계산 결과", value: NaN }, note: "입력값과 허용 범위를 확인해 주세요." }; }
 }
 return inputsAreDefault ? initialResult : null;
 }, [compute, inputs, inputsAreDefault, initialResult]);

 const rawValid = fields.every((field) => isValidCalculationNumber(rawInputs[field.name] ?? "", field.min, field.max));
 // 범위는 통과했는데 계산이 무한대/NaN 인 경우(0 나눗셈 등) — 어느 항목이 0 인지 짚어 준다.
 // 종전에는 '입력값 확인'만 떠서 사용자가 무엇을 고쳐야 하는지 알 수 없었다(29종 41케이스, 2026-09-11 프로브).
 const zeroFieldLabels = fields.filter((f) => !f.choices && inputs[f.name] === 0).map((f) => f.label);
 const resultValid = Boolean(
 result && result.status !== "invalid" && rawValid &&
 (fullCalc ? validateSimpleCalculatorInputs(inputs, fullCalc) : inputsAreDefault && Number.isFinite(result.primary.value))
 );
 // "5천"·"1억2천"을 읽는 부분은 금액 칸에 처음 들어갈 때 받는다
 const [readAmount, setReadAmount] = useState<typeof import("@/lib/parseMoney").readAmount | null>(null);
 const learnMoney = () => { if (!readAmount) import("@/lib/parseMoney").then((m) => setReadAmount(() => m.readAmount), () => { /* 숫자는 그대로 칠 수 있다 */ }); };
 const resultSnapshot = JSON.stringify([slug, rawInputs, inputs]);
 const captureSnapshot = useRef<string | null>(null);
 captureSnapshot.current = resultValid ? resultSnapshot : null;
 useEffect(() => () => { captureSnapshot.current = null; }, []);
 // 입력 중 결과 칸 높이 고정 (2026-11-01 B08 IVT-05) — 빈칸·0·범위 밖·계산 준비 중에도 ≈ 줄과 보조 항목 줄을
 // 같은 수로 남기고 값만 '—' 로 바꾼다. 줄 구성은 마지막으로 보인 정상 결과(처음엔 서버 기본 결과)를 따른다:
 // 0 입력으로 다시 계산한 결과는 보조 항목이 빠지거나(입력 조건 확인 결과는 빈 목록) 판정 라벨이 바뀌어
 // 줄 수가 달라질 수 있기 때문이다. 결과 직하 CalcResultAd 가 타이핑 중 오르내리지 않게 한다.
 const lastValidResult = useRef<CalculatorResult>(initialResult);
 if (resultValid && result) lastValidResult.current = result;
 const shownShape = lastValidResult.current;

 const measurement = useCalculatorMeasurement({
 calcType: slug,
 allowNegativeInput: true,
 valid: resultValid,
 resultKey: result,
 });
 const measurementResultRef = measurement.resultRef;
 const setResultRef = useCallback((element: HTMLElement | null) => {
 resultCardRef.current = element;
 measurementResultRef(element);
 }, [measurementResultRef]);

 // 기존 ?v= 링크는 위에서 읽되 새 공유 URL은 입력 없는 공용 페이지로 고정한다.
 const shareUrl = `${SITE}/calc/${slug}`;

 // 결과 카드 캡처 → 인스타·시스템 공유에서 이미지 파일로 전송
 const getShareImage = async (): Promise<Blob | null> => {
 const element = resultCardRef.current;
 const snapshot = captureSnapshot.current;
 if (!element || !snapshot) return null;
 try {
 const { default: html2canvas } = await import("@/lib/captureElement");
 if (captureSnapshot.current !== snapshot || resultCardRef.current !== element) return null;
 const canvas = await html2canvas(element, {
 backgroundColor: "#0145F2",
 scale: 2,
 });
 const blob = await new Promise<Blob | null>((resolve) =>
 canvas.toBlob((blob) => resolve(blob), "image/png")
 );
 return captureSnapshot.current === snapshot && resultCardRef.current === element ? blob : null;
 } catch {
 return null;
 }
 };

 // 표시용 문자열은 사용자가 친 그대로 두고(소수점 입력 중 상태 포함),
 // 계산에는 파싱된 숫자만 쓴다. 숫자·소수점·선행 부호 외 입력은 무시한다.
 const handleChange = (name: string, value: string, sets: Record<string, number> = {}) => {
 const cleaned = value.replace(/,/g, "");
 if (cleaned !== "" && !/^-?\d*\.?\d*$/.test(cleaned)) return;
 const raw = { ...latest.current, [name]: cleaned, ...Object.fromEntries(Object.entries(sets).map(([key, v]) => [key, String(v)])) };
 place(raw);
 keep(slug, raw);
 setTouched(true);
 if (fields.some((f) => f.name === name && f.scale)) setAxis(name);
 };
 /** 막대의 오른쪽 끝(to)보다 큰 값이면 두 배씩 늘린다 */
 const stretch = ({ name, scale }: FieldView, n: number, to = reach[name] ?? scale?.[1] ?? 0) => {
 if (!(to > 0) || !Number.isFinite(n)) return;
 while (to < n) to *= 2;
 if (to !== (reach[name] ?? scale?.[1])) setReach((prev) => ({ ...prev, [name]: to }));
 };
 const choose = (name: string) => ({ value, sets, example }: CalculatorChoice) => {
 // 예시는 손대지 않은 칸(처음 값이거나 고르기가 넣어 준 예시 그대로)에만 넣는다
 const next = Object.entries(example ?? {}).filter(([key]) =>
 [fields.find((f) => f.name === key)?.defaultValue, ...fields.flatMap((f) => f.choices?.map((c) => c.example?.[key]) ?? [])].some((v) => String(v) === latest.current[key]));
 handleChange(name, String(value), { ...sets, ...Object.fromEntries(next) });
 // 예시가 바뀌면 막대도 처음 길이에서 다시 — 연봉을 보고 일당으로 돌아왔을 때 막대가 6,400만원까지 늘어나 있지 않게
 for (const [key, n] of next) { const field = fields.find((f) => f.name === key)!; stretch(field, n, field.scale?.[1]); }
 };
 /** 다른 칸에서 고른 것에 따라 달라지는 이름 — "입사일"·"마지막 근무일" */
 const nameOf = ({ label, names }: FieldView) => names?.[inputs[names.by]] ?? label;
 const typed = (field: FieldView, value: string) => {
 handleChange(field.name, value);
 stretch(field, toNumber(value.replace(/,/g, "")));
 };
 const reset = () => {
 place(examples(fields));
 keep(slug, null);
 setTouched(false); setBefore(null); setReach({});
 };
 /** 다음 칸으로(엔터), 한 눈금씩(위·아래 화살표) */
 const onKey = (index: number) => (event: { key: string; preventDefault: () => void }) => {
 const field = fields[index];
 if (event.key === "Enter") {
 const next = fields.slice(index + 1).find((f) => !f.choices);
 if (next) document.getElementById(`${fieldIdPrefix}${next.name}`)?.focus(); else (document.activeElement as HTMLElement | null)?.blur();
 }
 if (!field.scale || (event.key !== "ArrowUp" && event.key !== "ArrowDown")) return;
 event.preventDefault();
 const next = inputs[field.name] + (event.key === "ArrowUp" ? field.scale[2] : -field.scale[2]);
 typed(field, String(Number(Math.min(field.max ?? Infinity, Math.max(field.min ?? -Infinity, next)).toFixed(6))));
 };

 const primary = result?.primary ?? initialResult.primary;
 const computeLoading = !compute && !computeFailed;
 // 범위는 맞는데 계산할 수 없는 입력(0 나눗셈 등)의 안내 — 새 줄을 끼우지 않고 note 자리에 보인다 (B08 IVT-05).
 const zeroFieldStatus = !resultValid && result && rawValid && result.status !== "invalid"
 ? zeroFieldLabels.length > 0
 ? `0으로 입력된 항목(${zeroFieldLabels.join(", ")})이 있어 계산할 수 없습니다. 0보다 큰 값을 입력해 주세요.`
 : "이 입력 조합으로는 결과를 계산할 수 없습니다. 값을 확인해 주세요."
 : null;
 // 마지막 정상 결과에 없던 안내(0 나눗셈 안내, 입력 조건 확인 설명, 고친 입력에만 붙는 note)는 결과 칸을 늘리지 않는다
 // (2026-11-02 2단계 스윕 수리, 2026-12-27 그림 칸으로 옮김) — 값 바로 아래의 그림 자리(72px)에 그림 대신 적고, 나머지 줄은
 // '—' 로 남는다. 안내가 그 자리보다 길 때만 카드가 늘어난다.
 const noteText = zeroFieldStatus ?? result?.note;
 const messageText = !resultValid && noteText && (zeroFieldStatus || noteText !== shownShape.note) ? noteText : null;
 /** 그림은 마지막 정상 결과로 그린다 — 고치는 동안 사라지지 않는다 */
 const lastValidInputs = useRef(inputs);
 if (resultValid) lastValidInputs.current = inputs;
 const shownInputs = lastValidInputs.current;
 const drawing = useMemo(() => {
 const items = picture && picture.kind !== "curve" ? (picture.kind === "gauge" ? picture.marks : picture.parts) : [];
 const values = items.map(({ k }) => pick(k, shownShape, shownInputs));
 const texts = values.map((v, i) => formatNumber(v, unitOf(items[i].k, shownShape, fields)));
 // 조건이 바뀌어 다른 것을 답하거나 몫이 음수면 나눈 막대가 거짓말이 된다 → 선으로 그린다. 그림이 큰 답을 쓰지 않으면 큰 답의 이름은 달라도 된다
 const lead = usesAnswer(items.map(({ k }) => k));
 const fits = items.length > 0 && values.every((v) => Number.isFinite(v)) &&
 (picture?.kind === "gauge" || rowsOf(shownShape, lead) === rowsOf(initialResult, lead)) && (picture?.kind !== "split" || values.every((v) => v > -1));
 if (fits) return { values, texts, curve: null };
 const field = fields.find((f) => f.name === axis);
 if (!field?.scale) return { values, texts, curve: null };
 const [from, to, step] = [field.scale[0], reach[field.name] ?? field.scale[1], field.scale[2]];
 const line = compute ? draw((x) => compute({ ...shownInputs, [field.name]: x }), [from, to, step], shownInputs[field.name], shownShape) : initialPlot;
 const end = (n: number) => (field.suffix === "원" ? `${n ? compactKo(n) ?? n.toLocaleString("ko-KR") : 0}원` : `${n.toLocaleString("ko-KR")}${/^원\//.test(field.suffix ?? "") ? "원" : field.suffix ?? ""}`);
 return { values, texts, curve: line && { plot: line, name: field.label.replace(/\s*\([^()]*\)$/, ""), ends: [end(from), end(to)] as [string, string] } };
 }, [picture, shownShape, shownInputs, initialResult, axis, reach, compute, fields, initialPlot]);
 /** 바꾸기 전보다 얼마나 */
 const moved = resultValid && before && before.primary.suffix === primary.suffix && before.primary.label === primary.label && !/^시/.test(primary.suffix ?? "") ? primary.value - before.primary.value : 0;
 const movedBy = (primary.suffix === "원" && Math.abs(moved) >= 1_000_000 && compactKo(Math.abs(moved)) !== null ? `${compactKo(Math.abs(moved))}원` : formatNumber(Math.abs(moved), primary.suffix)).replace(/%$/, "%p");
 // 휴대폰에서는 답(28px)과 바뀐 값(13px)이 한 줄에 선다. 둘이 들어가지 않는 폭에서는 바뀐 값을 그리지 않는다 — 1억 500만원의 끝자리를 덮고 있었다
 const movedFrom = 4.75 + 2.07 * (room(formatNumber(primary.value, primary.suffix)) - 1.4) + 0.95 * (room(`${movedBy} 늘었어요`) - 1.4);
 useShow(resultCardRef, resultValid ? `${primary.value}` : "");

 return (
 <div className="min-h-screen bg-background pb-16 pt-24 text-foreground sm:pt-28">
 <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
 {header}

 <section {...measurement.inputProps} className={`ms-surface ms-panel sm:mb-6 ${fields.length > 1 ? "mb-6" : "mb-4"}`} aria-labelledby={`${fieldIdPrefix}input-heading`}>
 {restoreState === "failed" && <p role="status" className="ms-status-warning mb-4 rounded-xl p-3 text-sm">공유 링크의 입력값을 확인할 수 없어 기본값을 표시합니다. 입력값과 범위를 확인해 주세요.</p>}
 {computeFailed && <p role="alert" className="ms-status-warning mb-4 rounded-xl p-3 text-sm">계산 모듈을 불러오지 못했습니다. 네트워크를 확인하고 페이지를 새로고침해 주세요.</p>}
 <h2 id={`${fieldIdPrefix}input-heading`} className="mb-2 flex items-center gap-2 text-xl font-bold text-foreground">
 <Calculator className="w-4 h-4 text-electric" />
 내 조건 입력
 </h2>
 <div className="mb-4 flex items-center justify-between gap-3 text-sm leading-6 text-muted-foreground">
 <p>{touched && !inputsAreDefault ? "내 조건으로 계산했습니다." : intro}</p>
 {touched && !inputsAreDefault && <button type="button" onClick={reset} className="-my-2.5 -mr-2 min-h-11 shrink-0 rounded-lg px-2 font-bold text-link">예시 값으로</button>}
 </div>
 {/* 칸을 만지기 직전의 답을 적어 둔다 — "11만원 늘었어요"의 기준 */}
 <div onFocusCapture={() => { if (resultValid) setBefore(result); }} onPointerDownCapture={() => { if (resultValid) setBefore(result); }}
 className={halves ? "grid grid-cols-2 gap-x-3 gap-y-7 min-[528px]:items-end min-[528px]:gap-x-6" : `grid gap-x-6 gap-y-7 ${fields.length > 1 ? "min-[528px]:grid-cols-2 min-[528px]:items-end" : ""}`}>
 {fields.map((field, index) => {
 const { name, suffix, min, max, hint, scale, choices, half, beside, monthDay } = field;
 if (beside) return null; // 그 칸의 이름줄에 함께 그린다
 const label = nameOf(field);
 const id = `${fieldIdPrefix}${name}`, raw = rawInputs[name] ?? "";
 const box = halves && !half ? "max-[539px]:col-span-2" : undefined;
 if (choices && !half) return (
 <div key={name} className={box}>
 <p id={id} className="mb-1.5 flex items-baseline justify-between gap-2 text-base font-semibold leading-6 text-foreground">{label}{hint && <span className="text-[13px] font-medium text-muted-foreground">{hint}</span>}</p>
 <ChoiceRow label={label} labelId={id} value={inputs[name]} choices={choices} onChange={choose(name)} />
 </div>
 );
 if (choices) return (
 <div key={name}>
 <label htmlFor={id} className="mb-1.5 block text-base font-semibold leading-6 text-foreground">{label}</label>
 <select id={id} value={raw} onChange={(e) => choose(name)(choices.find((c) => String(c.value) === e.target.value)!)} className="ms-field font-semibold" style={{ height: "3.25rem", paddingInline: "0.625rem 0.25rem", fontSize: "clamp(0.9375rem, 4.4vw, 1.125rem)" }}>
 {choices.map((c) => <option key={c.value} value={c.value}>{c.label}{c.caption ? ` (${c.caption})` : ""}</option>)}
 </select>
 </div>
 );
 if (monthDay) return (
 <div key={name} className={box}>
 <label htmlFor={id} className="mb-1.5 block text-base font-semibold leading-6 text-foreground">{label}</label>
 <input id={id} type="date" required value={raw.replace(/^(\d{4})(\d{2})(\d{2})$/, "$1-$2-$3")} aria-invalid={raw.length !== 8} onChange={(e) => handleChange(name, e.target.value.replace(/-/g, ""))}
 className="ms-field min-w-0 appearance-none font-semibold tabular-nums" style={{ height: "3.25rem", paddingInline: "0.75rem" }} />
 </div>
 );
 const valid = isValidCalculationNumber(raw, min, max);
 // 반 칸은 좁아 말로 되읽지 않고 단위만 적는다
 const say = !valid ? rangeMessage(field) : half ? suffix ?? "" : readBack(inputs[name], suffix);
 const [tight, away] = (half && valid && LONG[Math.min(11, formatNumberDraft(raw).length)]) || ["", ""];
 const side = fields.find((f) => f.beside === name);
 const title = <label htmlFor={id} className={`${side ? "" : "mb-1.5 "}block text-base font-semibold leading-6 text-foreground`}>
 {label}{suffix && <span className="sr-only"> ({suffix})</span>}
 </label>;
 return (
 <div key={name} className={box}>
 {side?.choices ? <div className="mb-1.5 flex items-center justify-between gap-2">{title}<ChoiceRow small label={side.label} value={inputs[side.name]} choices={side.choices} onChange={choose(side.name)} /></div> : title}
 {hint && <p id={`${id}-hint`} className="mb-2 text-[13px] leading-5 text-muted-foreground">{hint}</p>}
 <div className="relative">
 <NumberInput
 id={id}
 type="text"
 // decimal: 모바일 키패드에 소수점 키가 나온다(numeric 은 정수 전용이라
 // 금리 3.5 를 입력할 방법이 아예 없었다).
 inputMode="decimal"
 value={raw}
 min={min}
 max={max}
 // 하한이 0 이상인 필드는 '-' 자체를 받지 않는다 (음수 금액·수량 차단)
 allowNegative={min === undefined || min < 0}
 aria-invalid={!valid}
 aria-describedby={[hint && `${id}-hint`, say && `${id}-help`].filter(Boolean).join(" ") || undefined}
 enterKeyHint={fields.slice(index + 1).some((f) => !f.choices) ? "next" : "done"}
 onKeyDown={onKey(index)}
 onFocus={suffix === "원" ? learnMoney : undefined}
 readText={suffix === "원" && scale && readAmount ? readAmount(scale[1]) : undefined}
 // 예시가 0원인 칸(수수료·이전 비용)은 뺀다 — 몇천 원짜리도 적는 칸이라 "3000" 이 3,000만원이 되면 안 된다
 manwonTo={suffix === "원" && scale && scale[1] >= 5_000_000 && field.defaultValue > 0 ? scale[1] * 5 : undefined}
 onChange={(e) => typed(field, e.target.value)}
 className={`ms-field w-full text-lg font-semibold tabular-nums ${tight}`}
 style={{ paddingRight: `${room(say)}rem` }}
 placeholder={half ? undefined : `예: ${field.defaultValue.toLocaleString("ko-KR")}`}
 />
 {scale && <Slider edge quiet hint={index === 0} label={label} value={inputs[name]} min={scale[0]} max={reach[name] ?? scale[1]} step={scale[2]} text="" onChange={(v) => handleChange(name, String(v))} />}
 <p id={`${id}-help`} className={`pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-[13px] font-semibold ${away} ${valid ? "text-muted-foreground" : "text-destructive"}`}>{say}</p>
 </div>
 </div>
 );
 })}
 </div>
 </section>

 <LiveAnswer to="calc-answer" label={primary.label} text={resultValid ? formatNumber(primary.value, primary.suffix) : "입력값 확인"} />
 <section ref={setResultRef} className="relative mb-6 rounded-2xl bg-primary p-5 text-primary-foreground sm:p-8" aria-label="현재 조건의 계산 결과" aria-busy={computeLoading && !result}>
 <p role="status" aria-live="polite" aria-atomic="true" className="sr-only" data-calculation-announcement="simple">{resultValid ? `${primary.label}: ${formatNumber(primary.value, primary.suffix)}` : ""}</p>
 <p className="ms-ask mb-2 text-sm font-medium text-primary-foreground sm:mr-52 md:mr-[17.5rem]" data-ask={question(primary.suffix)}>{primary.label}</p>
 <p id="calc-answer" data-ms-still="" className="scroll-mt-44 break-words text-[clamp(1.75rem,6vw,2.75rem)] font-bold leading-tight tracking-tight text-primary-foreground tabular-nums sm:mr-52 md:mr-[17.5rem]">
 {resultValid ? <AnimatedNumber value={primary.value} format={(v) => formatNumber(v, primary.suffix)} /> : result ? "입력값 확인" : computeFailed ? "계산을 불러오지 못했습니다" : "계산 준비 중…"}
 </p>
 {/* 정확값 아래에 억/만 감각 표기 — 정확값을 대체하지 않는 보조 표기. 결과가 없을 때는 같은 자리를 '—' 로 남긴다 (B08) */}
 {!exact && shownShape.primary.suffix === "원" && compactKo(shownShape.primary.value) && (resultValid ? (
 <p className="mt-2 text-sm text-primary-foreground">
 ≈ <AnimatedNumber value={primary.value} format={(v) => compactKo(v) ?? ""} />원
 </p>
 ) : <p className="mt-2 text-sm text-primary-foreground" aria-hidden="true">—</p>)}
 {/* 그림 한 칸 — 휴대폰에서는 숫자 아래, 640px 부터는 숫자 오른쪽 빈자리. 계산할 수 없을 때는 이 자리에 까닭을 적는다.
     이미지로 저장하는 카드에는 넣지 않는다(잘라 그린 막대를 html2canvas 가 그리지 못한다) */}
 <div data-html2canvas-ignore="" className="relative my-3 min-h-[4.5rem] sm:absolute sm:right-8 sm:top-8 sm:m-0 sm:w-48 md:w-64">
 {messageText
 ? <p role={zeroFieldStatus ? "status" : undefined} className="text-xs leading-relaxed text-white/85">{messageText}</p>
 : picture && <div className={`h-[4.5rem] ${resultValid ? "" : "opacity-40"}`}><ResultPicture picture={picture} values={drawing.values} curve={drawing.curve} text={(i) => drawing.texts[i]} fine={exact} /></div>}
 {moved !== 0 && <p aria-hidden="true" key={movedBy} className="ms-moved absolute bottom-[calc(100%+0.75rem)] right-0 overflow-hidden whitespace-nowrap text-[13px] font-bold leading-5 sm:bottom-auto sm:top-[calc(100%+0.25rem)]" style={{ maxWidth: `max(0px, (100vw - ${movedFrom.toFixed(2)}rem) * 999)` }}>{`${movedBy} ${moved > 0 ? "늘었어요" : "줄었어요"}`}</p>}
 </div>
 {shownShape.secondary && shownShape.secondary.length > 0 && (
 // 결과가 없을 때: 마지막 정상 결과와 같은 라벨·같은 줄 수로 값만 '—' (읽을 값이 없어 보조기기에는 숨긴다)
 <div className="border-t border-white/20 pt-4 space-y-2 sm:mt-7" aria-hidden={resultValid ? undefined : "true"}>
 {shownShape.secondary.map((item, idx) => (
 <div key={idx} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
 <span className="text-sm text-white/80">{item.label}</span>
 <span className="font-bold tabular-nums text-white">
 {resultValid ? <AnimatedNumber value={item.value} format={(v) => formatNumber(v, item.suffix)} /> : "—"}
 </span>
 </div>
 ))}
 </div>
 )}
 {shownShape.note && (
 <p className={`mt-5 pt-5 border-t border-white/20 text-xs text-white/85 leading-relaxed${resultValid || noteText === shownShape.note ? "" : " invisible"}`}>
 {shownShape.note}
 </p>
 )}
 </section>

 {/* ★수익 우선: CalcResultAd는 "결과 직하 viewability 최상위" 슬롯 —
     반드시 결과 바로 아래 유지. 공유 섹션은 광고 아래 배치 (2026-08-16
     광고 수익 급락 대응 — 공유 섹션이 광고를 밀어내면 RPM 하락) */}
 <CalcResultAd />

 {resultValid ? <ResultSharePanel
 resultKey={resultSnapshot}
 pageUrl={`${SITE}/calc/${slug}`}
 pageTitle={`${calc.title} | 머니샐러리`}
 pageDescription={calc.description}
 previewDescription="아래 결과 문구와 이미지에 표시된 내용을 공개해도 되는지 확인해 주세요. 이미지는 이 기기에서 준비하며, 링크와 링크 미리보기 이미지에는 입력값을 넣지 않습니다. 링크로 입력 조건을 복원할 수 없습니다."
 contentType="calc_result"
 title={`${calc.title} — ${primary.label} ${formatNumber(primary.value, primary.suffix)}`}
 description={calc.description}
 url={shareUrl}
 getShareImage={getShareImage}
 className="mb-6"
 /> : result === null ? <p role="status" className="mb-6 rounded-xl p-4 text-sm text-muted-foreground">{computeFailed ? "현재 입력의 계산 결과를 불러오지 못해 공유할 수 없습니다. 네트워크를 확인하고 페이지를 새로고침해 주세요." : "계산 모듈을 불러오는 중입니다. 잠시 후 결과와 공유 링크가 표시됩니다."}</p> : <p role="status" className="ms-status-warning mb-6 rounded-xl p-4 text-sm">입력값과 허용 범위를 확인하면 현재 결과를 공유할 수 있습니다.</p>}

 {children}
 </div>
 </div>
 );
}
