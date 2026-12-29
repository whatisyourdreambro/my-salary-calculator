"use client";

// 막대(MoneySlider)를 밀면 상자 안의 글·드럼·나눈 막대를 "미리 만들어 둔 값"으로 바꾼다 (2026-12-27).
//
// 마크업도 값도 서버가 만든다. 여기서는 칸 번호 하나로 골라 쓰기만 하므로 스크립트가 0.6KB 쯤이고, 세금 계산기를 받지 않는다.
//   data-q="이름"   그 요소의 글을 texts.이름[칸] 으로 (a 는 href, .ms-reels 는 드럼을 돌린다)
//   data-q="share"  나눈 막대의 i 번째 몫(%)
import { useRef, type CSSProperties, type ReactNode } from "react";

interface SlideBoxProps {
  /** data-q 이름 → 칸마다의 글 */
  texts: Record<string, string[]>;
  /** 막대를 읽어 줄 말 — texts 의 이름이면 그 칸의 글로 바꿔 잇는다: ["연봉 ", "annual", ", 한 달에 약 ", "net", "만원"] */
  say: string[];
  /** 칸마다 나눈 막대의 끝(0~1). 마지막 몫의 끝 1 은 적지 않는다 */
  cuts?: number[][];
  label: string;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

export default function SlideBox({ texts, say, cuts, label, className, style, children }: SlideBoxProps) {
  const box = useRef<HTMLDivElement>(null);
  const paint = (input: HTMLInputElement) => {
    const root = box.current!;
    const i = Number(input.value);
    const slide = input.parentElement!;
    slide.style.setProperty("--v", String(i / Number(input.max)));
    input.setAttribute("aria-valuetext", say.map((word) => (texts[word] ? texts[word][i] : word)).join(""));
    const ends = cuts ? [0, ...cuts[i], 1] : [];
    root.querySelectorAll<HTMLElement>(".ms-split > span").forEach((part, n) => {
      part.style.setProperty("--from", String(ends[n]));
      part.style.setProperty("--v", String(ends[n + 1]));
    });
    let share = 0;
    root.querySelectorAll<HTMLElement>("[data-q]").forEach((el) => {
      const name = el.dataset.q!;
      if (name === "share") { el.textContent = Math.round((ends[share + 1] - ends[share]) * 100) + "%"; share++; return; }
      const text = texts[name][i];
      if (el instanceof HTMLAnchorElement) { el.setAttribute("href", text); return; }
      const drums = el.querySelector(".ms-reels");
      if (!drums) { el.textContent = text; return; }
      // 자리 수가 그대로면 돌리기만 하고, 바뀌면 드럼을 새로 깐다
      if (drums.children.length !== text.length) drums.innerHTML = text.replace(/\d/g, "<i></i>").replace(/,/g, "<span>,</span>");
      Array.from(text, (char, n) => (drums.children[n] as HTMLElement).style.setProperty("--d", char));
      drums.previousElementSibling!.textContent = text;
    });
  };
  return (
    <div ref={box} role="group" aria-label={label} data-ms-live="" className={className} style={style}
      onInput={(event) => paint(event.target as HTMLInputElement)}>
      {children}
    </div>
  );
}
