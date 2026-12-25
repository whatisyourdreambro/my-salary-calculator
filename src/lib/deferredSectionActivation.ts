/** Optional below-the-fold tools can mount near the viewport without blocking primary inputs. */
export function watchDeferredSectionActivation(target: Element, id: string, activate: () => void) {
  let settled = false;
  let observer: IntersectionObserver | undefined;
  const stop = () => {
    observer?.disconnect();
    window.removeEventListener("hashchange", onHash);
  };
  const enable = () => {
    if (settled) return;
    settled = true;
    stop();
    activate();
  };
  function onHash() {
    if (window.location.hash === `#${id}`) enable();
  }

  // Direct deep links must not depend on an observer callback arriving first.
  onHash();
  if (!settled) {
    if (typeof IntersectionObserver === "undefined") {
      enable();
    } else {
      window.addEventListener("hashchange", onHash);
      observer = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.target === target && entry.isIntersecting)) enable();
      // 아래로 2,800px 앞에서 미리 연다(종전 800px, 2026-12-25). 자리표시(560px)와 실제 계산기(휴대폰 1,300~3,400px)의 높이가 달라,
      // 화면에 들어온 뒤에 열리면 보고 있던 글·광고가 그만큼 밀렸다(느린 휴대폰 실측 홈 1.0, 삼성 계산기 0.11~0.21).
      // 첫 화면에서는 열리지 않는 거리다(가장 가까운 자리가 y 4,391 — 화면 높이 1,500px 까지).
      }, { rootMargin: "800px 0px 2800px 0px", threshold: 0 });
      observer.observe(target);
    }
  }

  return () => { settled = true; stop(); };
}

/**
 * Mount a heavy below-the-fold widget (e.g. a recharts chart) only once its fixed-size box nears the
 * viewport. Unlike watchDeferredSectionActivation there is no hash deep link and no "open" UI; the
 * caller keeps the box geometry, so a late mount never shifts content or ads.
 */
export function watchNearViewport(target: Element, activate: () => void, rootMargin = "300px 0px") {
  let settled = false;
  let observer: IntersectionObserver | undefined;
  const enable = () => {
    if (settled) return;
    settled = true;
    observer?.disconnect();
    activate();
  };

  if (typeof IntersectionObserver === "undefined") {
    enable();
  } else {
    observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.target === target && entry.isIntersecting)) enable();
    }, { rootMargin, threshold: 0 });
    observer.observe(target);
  }

  return () => { settled = true; observer?.disconnect(); };
}
