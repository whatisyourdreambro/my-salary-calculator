"use client";

import { useEffect, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { isSharePageContextPending, isSharePageReady, type SharePageContext } from "@/lib/sharePolicy";

/** 사이트 안에서 쪽을 옮긴 뒤 새 쪽의 head 를 기다리는 시간과, 그 기다림이 끝나는 때. 처음 열린 쪽은 head 가 이미 다 와 있어 기다리지 않는다 */
const SETTLE_MS = 1500;
let settled = 0;
let last: string | undefined;
let snapshot: SharePageContext | null = null;
const listeners = new Set<() => void>();
let observer: MutationObserver | undefined;

const tell = () => listeners.forEach((listener) => listener());
/** 이 파일은 거의 모든 쪽에 실린다 — ?. 와 ?? 는 옛 브라우저용으로 풀리며 길어져 쓰지 않는다 */
const read = (selector: string, name: "href" | "content"): string | null => {
  const el = document.querySelector<HTMLLinkElement & HTMLMetaElement>(selector);
  return el && el[name];
};

function refresh() {
  if (typeof document === "undefined") return;
  const next: SharePageContext = {
    pathname: window.location.pathname,
    canonical: read('link[rel="canonical"]', "href"),
    title: document.title,
    notFound: !!document.querySelector('[data-page-state="not-found"]'),
    // Build-time head metadata; sharePolicy.safePageOgImage decides whether it may become the Kakao card (B38).
    ogImage: read('meta[property="og:image"]', "content"),
  };
  if (last && last !== next.pathname) {
    settled = Date.now() + SETTLE_MS;
    // 끝까지 맞지 않은 쪽에서는 이때 자리를 거둔다
    setTimeout(() => { snapshot = snapshot && { ...snapshot }; tell(); }, SETTLE_MS + 20);
  }
  last = next.pathname;
  if (JSON.stringify(next) === JSON.stringify(snapshot)) return;
  snapshot = next;
  tell();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    // One observer shared by inline, compact, fallback and floating controls.
    observer = new MutationObserver(refresh);
    // content: a route change may update the og:image meta in place instead of replacing it.
    observer.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["href", "data-page-state", "content"] });
    window.addEventListener("popstate", refresh);
  }
  refresh();
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      observer!.disconnect();
      window.removeEventListener("popstate", refresh);
      snapshot = null;
    }
  };
}

/**
 * SSR and the first hydration render both omit share controls until route/head agree.
 * pending: head 를 아직 읽지 못한 동안 true — 인라인 버튼이 같은 크기의 보이지 않는 자리만 잡는다(OPP-21).
 * context 판정은 종전과 같다(pending 은 추가 신호일 뿐, 이를 읽지 않는 호출부는 동작 불변).
 * 2026-12-28: 링크로 쪽을 옮긴 직후에도 자리를 잡는다 — 앞 쪽의 head 가 남아 있는 동안 버튼이 사라졌다가 나타나 아래 글과 광고가 42px 튀었다.
 * 새 head 가 1.5초 안에 맞지 않으면(공유할 수 없는 쪽) 자리를 거둔다.
 */
export function useSharePageContext() {
  const pathname = usePathname() || "/";
  const context = useSyncExternalStore(subscribe, () => snapshot, () => null);
  useEffect(refresh, [pathname]);
  const ready = isSharePageReady(context, pathname);
  // 앞 쪽의 것이 남아 있거나 새 쪽의 head 를 기다리는 동안은 아직 읽지 못한 것과 같다
  const known = context && context.pathname === pathname && Date.now() > settled ? context : null;
  return { pathname, context: ready ? context : null, pending: !ready && isSharePageContextPending(known, pathname) };
}
