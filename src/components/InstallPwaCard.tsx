// src/components/InstallPwaCard.tsx
//
// "홈 화면에 추가" 배너의 모습과 단추 — 브라우저가 설치할 수 있다고 알린 방문에서만 받는다(InstallPwaBanner.tsx).
// - 거부 시 30일간 안 보임 (localStorage 플래그)
//
// A convenience shortcut for returning visitors; no assumed revenue uplift.

"use client";

import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";
import {
  BOTTOM_AD_CHECK_INTERVAL_MS,
  BOTTOM_AD_GRACE_MS,
  isBottomAdPresent,
} from "@/lib/bottomAdDetect";
import { DISMISS_KEY } from "./InstallPwaBanner";

const DISMISS_DAYS = 30;

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export default function InstallPwaCard({ deferred, english, onClose }: { deferred: BeforeInstallPromptEvent; english: boolean; onClose: () => void }) {
  // 하단 앵커 광고 양보(2026-09-05, §12-2 ⑪): 이 배너는 fixed bottom-4 z-50 이라 앵커 광고와
  // 겹치면 광고 가림·우발 클릭 정책 위반 소지. FloatingShareBar 와 같은 3중 감지를 공유 유틸로
  // 적용 — 4초 유예 후 1초마다 재평가, 광고를 한 번이라도 보면 이 페이지뷰에선 영구 양보.
  // fail-closed: 감지 확정 전·감지 예외 시에는 숨김.
  const [adBlocked, setAdBlocked] = useState(true);

  useEffect(() => {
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

  const handleInstall = async () => {
    await deferred.prompt();
    const { outcome } = await deferred.userChoice;
    onClose();
    if (outcome === "dismissed") rememberDismiss();
  };

  // 닫으면 이 조각이 통째로 내려가 하단 광고 확인(1초 주기)도 멈춘다
  const handleDismiss = () => {
    onClose();
    rememberDismiss();
  };

  if (adBlocked) return null;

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
