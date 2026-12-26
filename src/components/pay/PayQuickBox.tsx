"use client";

// PayQuick 의 움직이는 부분만 — 마크업은 서버가 그리고(PayQuick.tsx), 여기서는 막대를 밀 때 숫자·드럼·막대만 고쳐 쓴다 (2026-12-27).
// 모든 금액은 서버가 미리 계산해 넘긴다(칸마다 실수령·4대보험, 만원) → 이 쪽은 세금 계산기를 받지 않는다.
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { formatManwonKorean } from "@/lib/manwonFormat";
import { ANNUAL_SCALE, nearestIndex } from "@/lib/payScale";
import { pickedSalary, pickSalary } from "@/lib/pickedSalary";

interface PayQuickBoxProps {
  /** 칸 번호마다 한 달 실수령(만원) */
  nets: number[];
  /** 칸 번호마다 4대보험(만원) */
  insurance: number[];
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

/** 지난번에 홈 계산기에 넣은 연봉(만원) — 직장인으로 계산했을 때만 */
function lastSalary(): number | null {
  try {
    const saved = JSON.parse(localStorage.getItem("moneysalary-user-input")!);
    const manwon = (Number(saved.salaryInput.replace(/,/g, "")) * (saved.payBasis === "monthly" ? 12 : 1)) / 10_000;
    return saved.incomeType === "regular" && manwon > 0 ? manwon : null;
  } catch { return null; } // 처음 온 사람이거나, 저장소가 막혔거나, 모양이 다른 옛 기록
}

export default function PayQuickBox({ nets, insurance, className, style, children }: PayQuickBoxProps) {
  const box = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const paint = (index: number) => {
    const root = box.current!;
    const all = (selector: string) => Array.from(root.querySelectorAll<HTMLElement>(selector));
    const manwon = ANNUAL_SCALE.amounts[index];
    const words = formatManwonKorean(manwon);
    const net = nets[index].toLocaleString("ko-KR");
    const input = root.querySelector("input")!;
    input.value = String(index);
    input.setAttribute("aria-valuetext", `연봉 ${words}, 한 달에 약 ${net}만원`);
    input.parentElement!.style.setProperty("--v", String(index / (nets.length - 1)));
    all("[data-q=annual],.ms-slide-run > b").forEach((el) => { el.textContent = words; });
    // 드럼: 자리 수가 그대로면 돌리기만 하고, 바뀌면 새로 깐다
    const [drums] = all(".ms-reels");
    if (drums.children.length !== net.length) drums.innerHTML = net.replace(/\d/g, "<i></i>").replace(",", "<span>,</span>");
    Array.from(net, (char, i) => (drums.children[i] as HTMLElement).style.setProperty("--d", char));
    drums.previousElementSibling!.textContent = net;
    // 나눈 막대와 그 아래 %: 실수령 · 4대보험 · 세금
    const ends = [0, nets[index], nets[index] + insurance[index], manwon / 12].map((sum) => sum / (manwon / 12));
    all(".ms-split > span").forEach((el, i) => { el.style.setProperty("--from", String(ends[i])); el.style.setProperty("--v", String(ends[i + 1])); });
    all("[data-q=share]").forEach((el, i) => { el.textContent = `${Math.round((ends[i + 1] - ends[i]) * 100)}%`; });
  };

  useEffect(() => {
    // 돌아온 사람에게는 지난번 연봉으로, 이 탭에서 이미 고른 값이 있으면 그 값으로 시작한다
    const manwon = pickedSalary() ?? lastSalary();
    if (manwon) paint(nearestIndex(ANNUAL_SCALE, manwon));
    return () => clearTimeout(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 처음 한 번만
  }, []);

  return (
    <div ref={box} role="group" aria-label="연봉으로 한 달 실수령액 보기" data-ms-live="" data-ms-enter="each" className={className} style={style}
      onInput={(event) => {
        const index = Number((event.target as HTMLInputElement).value);
        paint(index);
        // 손을 멈추면 아래 계산기에도 같은 연봉을 넣어 둔다
        clearTimeout(timer.current);
        timer.current = setTimeout(() => pickSalary(ANNUAL_SCALE.amounts[index]), 250);
      }}>
      {children}
    </div>
  );
}
