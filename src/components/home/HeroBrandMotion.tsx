"use client";

// 홈 히어로 오른쪽 위 장식 — 새 로고 타일이 한 번 떠오르고 동전이 한 바퀴 도는 5초 그림(Higgsfield 로 제작, 2026-12-25).
//  - 자리를 차지하지 않는다(position: absolute). 제목·버튼·아래 HomeTopAd 의 위치와 높이는 이 장식이 있든 없든 같다.
//  - 처음에는 7KB 정지 그림만 둔다. 움직이는 그림(95KB)은 페이지가 다 열리고 한가해진 뒤에 한 번만 받는다.
//  - 한 번 돌고 멈춘다(WCAG 2.2.2 — 5초 넘게 저절로 움직이는 것 금지). 넓은 화면에서 마우스를 올리면 다시 돈다.
//  - 움직임 줄이기·데이터 절약 설정이면 정지 그림만 보인다. 내용이 없는 장식이라 화면 읽기 도구에는 숨긴다.
import { useCallback, useEffect, useRef, useState } from "react";
import "./hero-mark.css";

const STILL_SRC = new URL("../../assets/brand/mark-still.webp", import.meta.url).toString();
const MOTION_SRC = new URL("../../assets/brand/mark-motion.avif", import.meta.url).toString();
/** 81장 × 62ms 의 마지막 장(정지 그림과 같은 자세)이 보일 때 바꾼다. 저절로 움직이는 시간은 5초를 넘기지 않는다 */
const PLAY_MS = 5000;

function motionAllowed(): boolean {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  if (connection?.saveData || /(^|-)2g$/.test(connection?.effectiveType ?? "")) return false;
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

async function loadMotion(): Promise<Blob> {
  const response = await fetch(MOTION_SRC);
  if (!response.ok) throw new Error(`motion ${response.status}`);
  return response.blob();
}

export default function HeroBrandMotion() {
  const [playUrl, setPlayUrl] = useState<string | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const blobRef = useRef<Blob | null>(null);
  const urlRef = useRef<string | null>(null);
  const timerRef = useRef<number | undefined>(undefined);
  const busyRef = useRef(false);

  const releaseUrl = useCallback(() => {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = null;
    busyRef.current = false;
  }, []);

  const play = useCallback(async () => {
    if (busyRef.current || !motionAllowed()) return;
    busyRef.current = true;
    try {
      // 재생할 때마다 새 blob 주소를 준다 — 같은 주소는 브라우저가 멈췄던 장면부터 이어서 튼다.
      const blob = blobRef.current ?? (await loadMotion());
      blobRef.current = blob;
      if (!boxRef.current) return; // 받는 사이 화면을 떠났다 — 치울 사람이 없는 주소를 만들지 않는다
      const url = URL.createObjectURL(blob);
      urlRef.current = url;
      const probe = new Image();
      probe.src = url;
      await probe.decode(); // AVIF 를 못 읽는 브라우저는 여기서 끝나고 정지 그림이 남는다
      if (!boxRef.current || urlRef.current !== url) return; // 그사이 화면을 떠났다
      setPlayUrl(url);
      timerRef.current = window.setTimeout(() => {
        setPlayUrl(null);
        releaseUrl();
      }, PLAY_MS);
    } catch {
      releaseUrl();
    }
  }, [releaseUrl]);

  useEffect(() => {
    const box = boxRef.current;
    if (!box || !motionAllowed()) return;
    let idle: number | undefined;
    let started = false;
    const observer = new IntersectionObserver((entries) => {
      if (started || !entries.some((entry) => entry.isIntersecting)) return;
      started = true;
      observer.disconnect();
      void play();
    }, { threshold: 0.6 });
    const arm = () => {
      const begin = () => observer.observe(box);
      idle = "requestIdleCallback" in window
        ? window.requestIdleCallback(begin, { timeout: 4000 })
        : (globalThis.setTimeout(begin, 1200) as unknown as number);
    };
    if (document.readyState === "complete") arm();
    else window.addEventListener("load", arm, { once: true });
    return () => {
      window.removeEventListener("load", arm);
      observer.disconnect();
      if (idle !== undefined) {
        if ("cancelIdleCallback" in window) window.cancelIdleCallback(idle);
        else globalThis.clearTimeout(idle);
      }
      window.clearTimeout(timerRef.current);
      releaseUrl();
    };
  }, [play, releaseUrl]);

  return (
    <div
      ref={boxRef}
      aria-hidden="true"
      className="ms-hero-mark"
      onPointerEnter={(event) => { if (event.pointerType === "mouse") void play(); }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- 장식용 고정 파일(해시 이름), 최적화 라우트를 거치지 않는다 */}
      <img src={STILL_SRC} alt="" width={320} height={320} decoding="async" fetchPriority="low" className={playUrl ? "opacity-0" : undefined} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {playUrl && <img src={playUrl} alt="" width={320} height={320} />}
    </div>
  );
}
