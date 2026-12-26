"use client";

// 값이 바뀌면 앞 값에서 새 값으로 구르는 숫자 (2026-12-26, react-countup 을 대신한다).
//
//   <AnimatedNumber value={monthlyNet} suffix="원" />
//   <AnimatedNumber value={manwon} format={formatManwonKorean} />      // "7억 2,685만원"
//
//  - 서버 HTML 과 첫 화면은 마지막 글·마지막 숫자다. 이미 보인 숫자를 0 부터 다시 세지 않는다(계산을 눌러 새로 생긴 카드는 한 번 올라온다).
//  - 구르는 동안 자리 수·쉼표·단위가 그대로라 상자가 움직이지 않는다(같은 폭 숫자).
//  - 구르는 도중 값이 또 바뀌면 보이는 값에서 이어진다. 리액트는 다시 그리지 않는다(글자만 바뀐다).
//  - 화면 읽기 도구: 낭독 구역(aria-live·role=status·alert·output) 안에서는 구르지 않고 마지막 값만 넣는다.
//    따로 낭독하려면 SimpleCalculatorView 처럼 sr-only 구역에 마지막 값을 한 번 적는다.
import { useLayoutEffect, useRef, useSyncExternalStore } from "react";
import { calm } from "@/lib/motion/core";
import { canRoll, roll } from "@/lib/motion/roll";

const LIVE = "[aria-live]:not([aria-live=off]),[role=status],[role=alert],[role=log],output";
const subscribe = () => () => {};

interface AnimatedNumberProps {
  value: number;
  /** 숫자를 글로 — 없으면 반올림한 원 단위 쉼표 표기 */
  format?: (value: number) => string;
  prefix?: string;
  suffix?: string;
  className?: string;
  /** 구르는 시간(ms) */
  ms?: number;
}

/** 화면에 남는 마지막 글 */
export const numberText = ({ value, format, prefix = "", suffix = "" }: AnimatedNumberProps) =>
  `${prefix}${format ? format(value) : Math.round(value).toLocaleString("ko-KR")}${suffix}`;

export default function AnimatedNumber(props: AnimatedNumberProps) {
  const { value, className, ms } = props;
  const text = numberText(props);
  const box = useRef<HTMLSpanElement>(null);
  const last = useRef<{ text: string; value: number } | null>(null);
  // 서버가 그린 화면을 이어받는 첫 그리기인가 — 그때는 이미 보인 숫자다
  const adopted = useSyncExternalStore(subscribe, () => false, () => true);

  useLayoutEffect(() => {
    const before = last.current;
    last.current = { text, value };
    const node = box.current?.firstChild;
    if (!(node instanceof Text) || before?.text === text || (!before && adopted)) return;
    if (calm() || !canRoll(text) || box.current?.closest(LIVE)) return;
    roll(node, text, before?.text ?? null, ms, before !== null && value < before.value);
    // adopted 는 첫 그리기에서만 뜻이 있다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, value, ms]);

  return <span ref={box} className={className} data-ms-number="">{text}</span>;
}
