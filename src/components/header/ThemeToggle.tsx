"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Sun, Moon } from "lucide-react";
import { usePathname } from "next/navigation";

type Spread = typeof import("@/lib/motion/theme").spreadTheme;
let spread: Promise<Spread | null> | undefined;
/** 번지는 움직임은 단추에 손이 닿을 때 받는다(동작 줄이기면 받지 않는다). import() 는 서버 묶음에 들어가지 않게 typeof window 의 참 분기에만 둔다 */
const loadSpread = () => {
  if (typeof window !== "undefined" && !matchMedia("(prefers-reduced-motion: reduce)").matches) spread ??= import("@/lib/motion/theme").then((module) => module.spreadTheme, () => null);
  return spread ?? Promise.resolve(null);
};
/** 늦으면 기다리지 않고 바로 바꾼다 */
const soon = () => Promise.race([loadSpread(), new Promise<null>((done) => { setTimeout(done, 200, null); })]);

export default function ThemeToggle() {
  const { setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  /** 누른 뒤에만 해와 달이 돌며 바뀐다 — 쪽을 열 때는 가만히 */
  const [turned, setTurned] = useState(false);
  const pathname = usePathname();
  const isEn = pathname === "/en" || pathname.startsWith("/en/");

  useEffect(() => {
    setMounted(true);
  }, []);

  // hydration mismatch 방지: mount 전에는 빈 자리만 차지
  if (!mounted) {
    return <div style={{ width: 44, height: 44 }} aria-hidden="true" />;
  }

  const dark = resolvedTheme === "dark";
  const Icon = dark ? Moon : Sun;
  const label = dark
    ? (isEn ? "Dark theme: switch to light" : "다크 모드 (라이트로 전환)")
    : (isEn ? "Light theme: switch to dark" : "라이트 모드 (다크로 전환)");

  return (
    <button
      type="button"
      onPointerEnter={loadSpread}
      onPointerDown={loadSpread}
      onFocus={loadSpread}
      onClick={(event) => {
        const button = event.currentTarget;
        const next = dark ? "light" : "dark";
        // 고른 화면은 누른 순간에 적는다(next-themes 의 저장 칸) — 번지는 움직임을 기다리는 사이에 쪽을 떠나도 남는다
        try { localStorage.setItem("theme", next); } catch { /* 저장소가 막힌 화면 */ }
        const change = () => { setTurned(true); setTheme(next); };
        void soon().then((run) => (run ? run(button, change) : change()));
      }}
      aria-label={label}
      title={label}
      className="ms-interactive hover:!translate-y-0 hover:!shadow-none flex items-center justify-center cursor-pointer w-11 h-11 p-2 rounded-xl bg-transparent border border-border text-foreground hover:bg-secondary"
    >
      <Icon key={dark ? "moon" : "sun"} size={17} aria-hidden="true" className={turned ? "ms-turn" : undefined} />
    </button>
  );
}
