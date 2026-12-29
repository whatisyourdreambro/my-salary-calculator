"use client";

// 홈 첫 화면 막대의 기억 (2026-12-27): 돌아온 사람에게는 지난번 연봉으로 시작하고, 고른 연봉을 아래 계산기에도 넣어 둔다.
// 막대 상자(SlideBox) 안에 숨은 표식 하나로 들어가, 값을 바꿀 때는 사람이 민 것과 같은 input 신호를 보낸다.
import { useEffect, useRef } from "react";
import { ANNUAL_SCALE, nearestIndex } from "@/lib/payScale";
import { pickedSalary, pickSalary } from "@/lib/pickedSalary";

/** 지난번에 홈 계산기에 넣은 연봉(만원) — 직장인으로 계산했을 때만 */
function lastSalary(): number | null {
  try {
    const saved = JSON.parse(localStorage.getItem("moneysalary-user-input")!);
    const manwon = (Number(saved.salaryInput.replace(/,/g, "")) * (saved.payBasis === "monthly" ? 12 : 1)) / 10_000;
    return saved.incomeType === "regular" && manwon > 0 ? manwon : null;
  } catch { return null; } // 처음 온 사람이거나, 저장소가 막혔거나, 모양이 다른 옛 기록
}

export default function PayQuickMemory() {
  const mark = useRef<HTMLElement>(null);
  useEffect(() => {
    const input = mark.current!.parentElement!.querySelector("input")!;
    const manwon = pickedSalary() ?? lastSalary();
    if (manwon) {
      input.value = String(nearestIndex(ANNUAL_SCALE, manwon));
      input.dispatchEvent(new Event("input", { bubbles: true }));
    }
    let timer: ReturnType<typeof setTimeout>;
    // 손을 멈추면 넘긴다 — 미는 동안 화면 아래 계산기까지 다시 그리지 않게
    const keep = () => { clearTimeout(timer); timer = setTimeout(() => pickSalary(ANNUAL_SCALE.amounts[Number(input.value)]), 250); };
    input.addEventListener("input", keep);
    return () => { clearTimeout(timer); input.removeEventListener("input", keep); };
  }, []);
  return <i ref={mark} hidden />;
}
