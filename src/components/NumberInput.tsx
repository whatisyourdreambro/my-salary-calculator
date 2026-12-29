"use client";

import { forwardRef, useCallback, useEffect, useLayoutEffect, useRef, useState, type ChangeEvent, type InputHTMLAttributes, type SyntheticEvent } from "react";
import { deleteNumberAtSeparator, equivalentNumberDraft, formatNumberDraft, normalizeNumberDraft, numberCaretPosition, numberDraftValue, numberInputDraft, shortManwon } from "@/lib/numberInput";

/** 짧게 친 금액을 만원으로 읽기까지 기다리는 시간 — 여덟 자리를 이어서 치는 사람의 손보다 길다 */
const SHORT_WAIT = 450;

export interface NumberInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  type?: "text" | "number";
  allowDecimal?: boolean;
  allowNegative?: boolean;
  onValueChange?: (rawValue: string) => void;
  /** "5천"·"1억2천" 처럼 글로 적은 금액을 숫자로 읽는다. 없으면 종전대로 숫자만 받는다. 적은 글은 칸을 떠날 때까지 그대로 보인다 */
  readText?: (text: string) => string | null;
  /**
   * 연봉·대출처럼 큰 금액 칸 — 숫자를 다섯 자리 안쪽으로 치고 멈추거나 칸을 떠나면 만원으로 읽는다("9500" → 95,000,000).
   * 값은 이렇게 읽은 뜻이 닿지 않는 위 끝(원). 읽기 전에는 부모에게 알리지 않는다: "9,500원"으로 셈한 답이 스쳐 가지 않게.
   * 5만원처럼 다섯 자리 금액을 정말로 적는 칸에는 1억까지만 준다 — 네 자리까지만 만원으로 읽힌다.
   */
  manwonTo?: number;
}

/** Keep the DOM grouped while existing Number(event.target.value) consumers receive raw digits. */
function numericEvent<T extends SyntheticEvent<HTMLInputElement>>(event: T, raw: string, input: HTMLInputElement = event.currentTarget): T {
  const target = new Proxy(input, {
    get(element, key) {
      if (key === "value") return numberDraftValue(raw);
      if (key === "valueAsNumber") return numberDraftValue(raw) === "" ? NaN : Number(raw);
      const result = Reflect.get(element, key, element);
      return typeof result === "function" ? result.bind(element) : result;
    },
    set(element, key, next) { return Reflect.set(element, key, next, element); },
  });
  return new Proxy(event, {
    get(original, key) {
      if (key === "target" || key === "currentTarget") return target;
      const result = Reflect.get(original, key, original);
      return typeof result === "function" ? result.bind(original) : result;
    },
  });
}

const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * A controlled/uncontrolled number field with a separate editing draft.
 * Formatting changes neither calculator state nor precision. Native number
 * callers keep raw event values, refs, range constraints and arrow stepping.
 */
const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(function NumberInput({
  value, defaultValue, onChange, onInput, onBlur, onFocus, onKeyDown,
  onCompositionStart, onCompositionEnd, onValueChange, type = "text", inputMode,
  allowDecimal = type === "number" || inputMode !== "numeric", allowNegative: negativeOption,
  min, max, step, maxLength, className, readText, manwonTo, ...props
}, forwardedRef) {
  const external = numberInputDraft(value);
  const allowNegative = negativeOption ?? (type === "number" || inputMode !== "numeric" || (min !== undefined && Number(min) < 0));
  const [draft, setDraft] = useState(() => numberInputDraft(value ?? defaultValue));
  const [focused, setFocused] = useState(false);
  const [words, setWords] = useState<string | null>(null);
  const lastExternal = useRef(external);
  const lastEmitted = useRef<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const composing = useRef(false);
  const compositionBase = useRef("");
  const selection = useRef<{ start: number; end: number } | null>(null);
  const currentDraft = useRef(draft);
  currentDraft.current = draft;
  /** 짧게 친 채 멈추기를 기다리는 금액 */
  const held = useRef<{ won: string; event: SyntheticEvent<HTMLInputElement>; timer: ReturnType<typeof setTimeout> } | null>(null);
  const report = useRef({ onChange, onValueChange });
  report.current = { onChange, onValueChange };
  useEffect(() => () => clearTimeout(held.current?.timer), []);

  const attachRef = useCallback((element: HTMLInputElement | null) => {
    inputRef.current = element;
    if (typeof forwardedRef === "function") {
      const cleanup: unknown = forwardedRef(element);
      // React 19 may detach callback refs by calling their returned cleanup.
      // Preserve that contract while also releasing this component's own ref.
      if (typeof cleanup === "function") return () => { inputRef.current = null; cleanup(); };
    }
    else if (forwardedRef) forwardedRef.current = element;
  }, [forwardedRef]);

  useBrowserLayoutEffect(() => {
    if (value === undefined || external === lastExternal.current) return;
    lastExternal.current = external;
    if (focused && lastEmitted.current !== null && equivalentNumberDraft(external, lastEmitted.current)) return;
    setDraft(external);
    lastEmitted.current = null;
  }, [external, focused, value]);

  const display = words ?? (composing.current ? draft : formatNumberDraft(draft));
  useBrowserLayoutEffect(() => {
    const element = inputRef.current;
    if (element && selection.current && document.activeElement === element) {
      element.setSelectionRange(selection.current.start, selection.current.end);
      selection.current = null;
    }
  });

  useEffect(() => {
    const element = inputRef.current;
    if (!element || type !== "number") return;
    const numeric = numberDraftValue(draft);
    const number = Number(numeric);
    const message = draft !== "" && numeric === "" ? "숫자를 입력해 주세요."
      : numeric !== "" && min !== undefined && number < Number(min)
      ? `최솟값 ${formatNumberDraft(String(min))} 이상을 입력해 주세요.`
      : numeric !== "" && max !== undefined && number > Number(max)
        ? `최댓값 ${formatNumberDraft(String(max))} 이하를 입력해 주세요.` : "";
    element.setCustomValidity(message);
  }, [draft, min, max, type]);

  /** 기다리던 짧은 금액을 만원으로 읽어 알린다. 친 글은 칸을 떠날 때까지 그대로 보인다 */
  const readHeld = () => {
    const input = inputRef.current;
    if (!held.current || !input) return;
    const { won, event, timer } = held.current;
    clearTimeout(timer);
    held.current = null;
    setWords(input.value);
    lastEmitted.current = won;
    currentDraft.current = won;
    setDraft(won);
    report.current.onValueChange?.(won);
    report.current.onChange?.(numericEvent(event, won, input) as ChangeEvent<HTMLInputElement>);
  };

  const commit = (text: string, event: SyntheticEvent<HTMLInputElement>, caret = event.currentTarget.selectionStart ?? text.length, end = event.currentTarget.selectionEnd ?? caret) => {
    const written = readText && /[^\d.,\s-]/.test(text) ? readText(text) : undefined;
    if (readText || manwonTo) setWords(written === undefined ? null : text);
    clearTimeout(held.current?.timer);
    held.current = null;
    if (written === null) return; // 아직 다 적지 않은 글("5백ㅁ")
    const cleaned = written ?? normalizeNumberDraft(text, { allowDecimal, allowNegative });
    if (cleaned === null || (maxLength !== undefined && cleaned.length > maxLength)) {
      event.currentTarget.value = formatNumberDraft(currentDraft.current);
      setDraft(currentDraft.current);
      return;
    }
    const won = manwonTo && !written ? shortManwon(cleaned, manwonTo) : "";
    if (won) held.current = { won, event, timer: setTimeout(readHeld, SHORT_WAIT) };
    else lastEmitted.current = cleaned;
    currentDraft.current = cleaned;
    setDraft(cleaned);
    if (!written) {
      const formatted = formatNumberDraft(cleaned);
      selection.current = { start: numberCaretPosition(text, caret, formatted), end: numberCaretPosition(text, end, formatted) };
      // React may bail out for the same draft (e.g. deleting an inserted comma).
      event.currentTarget.value = formatted;
      event.currentTarget.setSelectionRange(selection.current.start, selection.current.end);
    }
    if (won) return;
    onValueChange?.(numberDraftValue(cleaned));
    onChange?.(numericEvent(event, cleaned) as ChangeEvent<HTMLInputElement>);
  };

  return <input
    {...props}
    ref={attachRef}
    type="text"
    inputMode={allowDecimal && inputMode === "numeric" ? "decimal" : inputMode ?? (allowDecimal ? "decimal" : "numeric")}
    data-number-input="grouped"
    value={display}
    className={className}
    min={min}
    max={max}
    step={step}
    role={props.role ?? (type === "number" ? "spinbutton" : undefined)}
    aria-valuemin={type === "number" && min !== undefined ? Number(min) : undefined}
    aria-valuemax={type === "number" && max !== undefined ? Number(max) : undefined}
    aria-valuenow={type === "number" && numberDraftValue(draft) !== "" ? Number(draft) : undefined}
    onChange={event => {
      if (composing.current) { if (words !== null) setWords(event.target.value); setDraft(event.target.value); return; }
      commit(event.target.value, event);
    }}
    onInput={event => {
      if (composing.current) return;
      const cleaned = normalizeNumberDraft(event.currentTarget.value, { allowDecimal, allowNegative });
      if (cleaned !== null) onInput?.(numericEvent(event, cleaned));
    }}
    onFocus={event => { setFocused(true); onFocus?.(numericEvent(event, currentDraft.current)); }}
    onBlur={event => {
      readHeld();
      setFocused(false);
      setWords(null);
      onBlur?.(numericEvent(event, currentDraft.current));
      // Restore the parent's accepted/clamped value only after editing has ended.
      if (value !== undefined) setDraft(numberInputDraft(value));
      lastEmitted.current = null;
    }}
    onKeyDown={event => {
      if (event.key === "Enter") readHeld(); // 뒤따르는 제출이 새 금액을 쓴다
      onKeyDown?.(numericEvent(event, currentDraft.current));
      if (event.defaultPrevented || props.readOnly || props.disabled || composing.current) return;
      const input = event.currentTarget;
      const start = input.selectionStart ?? 0;
      const end = input.selectionEnd ?? start;
      if (start === end && (event.key === "Backspace" || event.key === "Delete")) {
        const edit = deleteNumberAtSeparator(input.value, start, event.key === "Backspace" ? "backward" : "forward");
        if (edit) { event.preventDefault(); commit(edit.text, event, edit.caret, edit.caret); }
      }
      if (type === "number" && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
        event.preventDefault();
        const increment = step === "any" || step === undefined ? 1 : Number(step);
        if (!Number.isFinite(increment) || increment <= 0) return;
        let next = Number(numberDraftValue(currentDraft.current)) + (event.key === "ArrowUp" ? increment : -increment);
        if (min !== undefined) next = Math.max(Number(min), next);
        if (max !== undefined) next = Math.min(Number(max), next);
        const precision = Math.max(String(increment).split(".")[1]?.length ?? 0, currentDraft.current.split(".")[1]?.length ?? 0);
        const raw = numberInputDraft(Number(next.toFixed(Math.min(precision, 12))));
        commit(raw, event, raw.length, raw.length);
      }
    }}
    onCompositionStart={event => { compositionBase.current = currentDraft.current; composing.current = true; onCompositionStart?.(event); }}
    onCompositionEnd={event => { composing.current = false; currentDraft.current = compositionBase.current; commit(event.currentTarget.value, event); onCompositionEnd?.(numericEvent(event, currentDraft.current)); }}
  />;
});

export default NumberInput;
