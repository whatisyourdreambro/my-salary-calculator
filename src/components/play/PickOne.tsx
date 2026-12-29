"use client";

// 무엇을 할지 고르기 어려울 때 — 누르면 이 쪽의 놀이 이름들이 돌다가 하나에 선다 (/fun, 2026-12-27).
// 이름과 주소는 아래 카드(a[data-fun])에서 읽는다. 칸의 높이가 늘 같아 아래가 밀리지 않는다.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowRight, Dices } from "lucide-react";
import Link from "@/components/AppLink";
import styles from "./play.module.css";

const SPIN_MS = 1300;

export default function PickOne() {
  const [names, setNames] = useState<string[]>([]);
  const [pick, setPick] = useState<{ name: string; href: string } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const rolling = names.length > 0;
  const roll = () => {
    if (rolling) return;
    const cards = Array.from(document.querySelectorAll<HTMLAnchorElement>("a[data-fun]"), (card) => ({ name: card.dataset.fun!, href: card.getAttribute("href")! })).filter((card) => card.href !== pick?.href);
    if (!cards.length) return;
    const chosen = cards[Math.floor(Math.random() * cards.length)];
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setPick(null);
    setNames(still ? [] : [...Array.from({ length: 11 }, () => cards[Math.floor(Math.random() * cards.length)].name), chosen.name]);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => { setPick(chosen); setNames([]); }, still ? 0 : SPIN_MS);
  };

  return (
    <div className="ms-big-free mx-auto mt-5 flex h-14 max-w-md overflow-hidden rounded-2xl border-2 border-electric bg-white dark:bg-canvas-900">
      <div aria-live="polite" className="min-w-0 flex-1">
        {pick ? (
          <Link href={pick.href} className={`flex h-full items-center justify-center gap-1 px-3 font-black text-electric ${styles.shout}`}><span className="truncate">{pick.name}</span><ArrowRight aria-hidden className="h-5 w-5 shrink-0" /></Link>
        ) : rolling ? (
          <div aria-hidden="true" className="h-full overflow-hidden"><div className={styles.pick} style={{ "--n": names.length - 1 } as CSSProperties}>{names.map((name, i) => <p key={i} className="truncate px-3">{name}</p>)}</div></div>
        ) : (
          <p className="flex h-full items-center justify-center px-3 text-sm font-bold text-muted-blue">뭐 할지 모르겠다면</p>
        )}
      </div>
      {/* disabled 로 막으면 키보드 초점이 달아난다 */}
      <button type="button" onClick={roll} aria-disabled={rolling} className="flex shrink-0 items-center gap-1.5 bg-electric px-4 font-bold text-white transition active:scale-95 aria-disabled:opacity-70">
        <Dices aria-hidden className="h-5 w-5" /> {pick ? "다시" : "골라 줘"}
      </button>
    </div>
  );
}
