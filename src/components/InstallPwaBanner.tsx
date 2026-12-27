// src/components/InstallPwaBanner.tsx
//
// PWA "홈 화면에 추가" 유도 배너의 문지기 — 모든 쪽에 실리므로 짧게 둔다.
// - beforeinstallprompt 이벤트 캡처 → 그때서야 배너(InstallPwaCard.tsx)를 받아 띄운다 (2026-12-27, 종전에는 배너까지 모든 쪽에 실렸다)
// - 3 PV 이상 + 모바일에서만 노출 (UX 보호)
// - 거부 시 30일간 안 보임 (localStorage 플래그)

"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import type { BeforeInstallPromptEvent } from "./InstallPwaCard";

const PV_KEY = "msy_pv_count";
/** 이때까지 다시 묻지 않는다 — InstallPwaCard 의 rememberDismiss 가 적는다 */
export const DISMISS_KEY = "msy_pwa_dismissed_until";
const MIN_PV = 3;

export default function InstallPwaBanner() {
  const path = usePathname();
  const english = path === "/en" || path.startsWith("/en/");
  const [offer, setOffer] = useState<{ event: BeforeInstallPromptEvent; Card: typeof import("./InstallPwaCard").default } | null>(null);

  // A captured install prompt belongs to the manifest of the language that created it.
  useEffect(() => { setOffer(null); }, [english]);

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
    let left = false;
    const handler = (e: Event) => {
      e.preventDefault();
      if (typeof window !== "undefined") import("./InstallPwaCard").then((module) => { if (!left) setOffer({ event: e as BeforeInstallPromptEvent, Card: module.default }); }, () => {});
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => {
      left = true;
      window.removeEventListener("beforeinstallprompt", handler);
    };
  }, [english]);

  return offer && <offer.Card deferred={offer.event} english={english} onClose={() => setOffer(null)} />;
}
