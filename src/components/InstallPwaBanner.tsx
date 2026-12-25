// src/components/InstallPwaBanner.tsx
//
// PWA "홈 화면에 추가" 유도 배너.
// - beforeinstallprompt 이벤트 캡처 → 원하는 타이밍에 prompt 표시
// - 3 PV 이상 + 모바일에서만 노출 (UX 보호)
// - 거부 시 30일간 안 보임 (localStorage 플래그)
//
// A convenience shortcut for returning visitors; no assumed revenue uplift.

"use client";

import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";
import { usePathname } from "next/navigation";
import {
  BOTTOM_AD_CHECK_INTERVAL_MS,
  BOTTOM_AD_GRACE_MS,
  isBottomAdPresent,
} from "@/lib/bottomAdDetect";

const PV_KEY = "msy_pv_count";
const DISMISS_KEY = "msy_pwa_dismissed_until";
const MIN_PV = 3;
const DISMISS_DAYS = 30;

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export default function InstallPwaBanner() {
  const path = usePathname();
  const english = path === "/en" || path.startsWith("/en/");
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [visible, setVisible] = useState(false);
  // 하단 앵커 광고 양보(2026-09-05, §12-2 ⑪): 이 배너는 fixed bottom-4 z-50 이라 앵커 광고와
  // 겹치면 광고 가림·우발 클릭 정책 위반 소지. FloatingShareBar 와 같은 3중 감지를 공유 유틸로
  // 적용 — 로드 4초 유예 후 1초마다 재평가, 광고를 한 번이라도 보면 이 페이지뷰에선 영구 양보.
  // fail-closed: 감지 확정 전·감지 예외 시에는 숨김.
  const [adBlocked, setAdBlocked] = useState(true);

  // A captured install prompt belongs to the manifest of the language that created it.
  useEffect(() => {
    setDeferred(null);
    setVisible(false);
  }, [english]);

  useEffect(() => {
    if (!deferred) return;
    const startedAt = Date.now();
    const evaluate = () => {
      try {
        if (Date.now() - startedAt < BOTTOM_AD_GRACE_MS) {
          setAdBlocked(true);
          return;
        }
        const adPresent = isBottomAdPresent();
        setAdBlocked(adPresent);
        // 한 번 양보하면 되돌리지 않으므로 더 확인할 것이 없다.
        if (adPresent) clearInterval(interval);
      } catch {
        setAdBlocked(true);
      }
    };
    setAdBlocked(true);
    const interval = setInterval(evaluate, BOTTOM_AD_CHECK_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [deferred]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // 1) PV 카운트 증가 (페이지 단위)
    try {
      const current = Number(window.localStorage.getItem(PV_KEY) ?? "0");
      window.localStorage.setItem(PV_KEY, String(current + 1));
    } catch {
      return;
    }

    // 2) 거부 플래그 확인
    try {
      const dismissedUntil = Number(window.localStorage.getItem(DISMISS_KEY) ?? "0");
      if (dismissedUntil > Date.now()) return;
    } catch {
      return;
    }

    // 3) PV 임계 + 모바일 체크
    const pv = Number(window.localStorage.getItem(PV_KEY) ?? "0");
    if (pv < MIN_PV) return;
    const isMobile = window.matchMedia("(max-width: 768px)").matches;
    if (!isMobile) return;

    // 4) beforeinstallprompt 캡처
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
      setVisible(true);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, [english]);

  const handleInstall = async () => {
    if (!deferred) return;
    await deferred.prompt();
    const { outcome } = await deferred.userChoice;
    setVisible(false);
    setDeferred(null);
    if (outcome === "dismissed") rememberDismiss();
  };

  const handleDismiss = () => {
    setVisible(false);
    setDeferred(null); // 닫은 뒤에는 하단 광고 확인(1초 주기)도 멈춘다
    rememberDismiss();
  };

  if (!visible || adBlocked) return null;

  return (
    <div
      data-pwa-install-banner
      role="region"
      aria-label={english ? "Add to home screen" : "홈 화면에 추가"}
      className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-md p-4 rounded-2xl bg-navy text-white shadow-2xl flex items-center gap-3 animate-fade-in-up"
    >
      <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-electric flex items-center justify-center">
        <Download className="w-5 h-5" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold leading-tight mb-0.5">
          {english ? "Keep Moneysalary handy" : "홈 화면에 머니샐러리 추가"}
        </p>
        <p className="text-xs opacity-80">{english ? "Add a shortcut for your next visit" : "다음 방문을 위한 바로가기"}</p>
      </div>
      <button
        type="button"
        onClick={handleInstall}
        className="min-h-11 px-3 py-2 bg-electric text-white text-xs font-bold rounded-lg hover:bg-blue-600 transition-colors focus-visible:ring-2 focus-visible:ring-white"
      >
        {english ? "Add" : "추가"}
      </button>
      <button
        type="button"
        onClick={handleDismiss}
        aria-label={english ? "Dismiss installation prompt" : "설치 안내 닫기"}
        className="min-h-11 min-w-11 flex items-center justify-center p-1.5 rounded-full hover:bg-white/10 transition-colors flex-shrink-0 focus-visible:ring-2 focus-visible:ring-white"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

function rememberDismiss() {
  try {
    const until = Date.now() + DISMISS_DAYS * 24 * 60 * 60 * 1000;
    window.localStorage.setItem(DISMISS_KEY, String(until));
  } catch {
    // ignore
  }
}
