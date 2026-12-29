"use client";

// 읽기 진행 바 — framer-motion(useScroll/useSpring, 청크 40KB br)을 passive scroll + rAF 로 대체 (2026-09-11 번들 감사).
// 가이드 341쪽이 3px 바 하나 때문에 framer 청크를 첫 로드에 실었다. CSS transition 이 스프링 감쇠를 대신한다.
// 마운트 상태를 이 부품 안에 둔다 — 글 전체가 화면이 뜬 직후 한 번 더 그려지지 않게 (2026-12-25).
// 2026-12-27: 글(GuidePageClient)이 서버 컴포넌트가 되면서 이 조각만 방문자에게 간다. 따라오는 목차(ReadingBar)는 쪽이 한가해지거나
// 방문자가 처음 만질 때 따로 받는다.
import { useEffect, useRef, useState } from "react";
import type { GuideHeading } from "@/lib/guideHeadings";
import type { Term } from "@/lib/motion/terms";
import { whenIdle } from "@/lib/whenIdle";

const NO_TERMS: readonly Term[] = [];

export default function ReadingProgressBar({ headings, minutes = 0, terms = NO_TERMS }: { headings: readonly GuideHeading[]; minutes?: number; terms?: readonly Term[] }) {
  const progressRef = useRef<HTMLDivElement | null>(null);
  const [mounted, setMounted] = useState(false);
  const [Bar, setBar] = useState<typeof import("./ReadingBar").default | null>(null);

  useEffect(() => {
    setMounted(true);
    // import() 는 서버·엣지 묶음에 들어가지 않게 typeof window 의 참 분기에만 둔다(HeaderSearch 와 같은 이유)
    return whenIdle(() => { if (typeof window !== "undefined") import("./ReadingBar").then((module) => setBar(() => module.default), () => {}); });
  }, []);

  // 진행 바 갱신 — passive scroll + rAF (framer useScroll/useSpring 대체). mounted 뒤에만 DOM 이 있다.
  useEffect(() => {
    const el = progressRef.current;
    if (!mounted || !el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      el.style.transform = `scaleX(${p})`;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [mounted]);

  if (!mounted) return null;
  return (
    <>
      <div
        ref={progressRef}
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-blue-500 via-[#0145F2] to-primary/80 z-50 origin-left transition-transform duration-150 ease-out"
        style={{ transform: "scaleX(0)" }}
      />
      {Bar && <Bar headings={headings} minutes={minutes} terms={terms} />}
    </>
  );
}
