// 움직임의 말투(길이·속도 곡선·거리)와 광고 안전장치 — 움직이는 코드는 모두 여기 것을 쓴다 (2026-12-26).
//
// 지키는 것
//  - 광고(자리·제휴 상자·자동광고가 끼워 넣은 것)와 그 조상, 그리고 40px 안쪽 이웃은 움직이지 않는다.
//  - 옮기는 것은 translate·scale·opacity·clip-path·선 그리기·배경 자리·색뿐이다. 높이와 자리는 바뀌지 않는다.
//  - 끝난 자리는 언제나 CSS 가 정한 원래 모습이다(fill 은 backwards, 끝 값은 none).
//  - 한꺼번에 12개까지. 넘치면 움직이지 않고 그대로 보인다.
//  - "동작 줄이기" 설정이면 아무것도 움직이지 않는다.
// 같은 값이 globals.css 의 --motion-* 에도 있다(motionLimits.test.ts 가 두 곳을 견준다).
// 이 폴더는 모든 쪽에 실린다 — 기본 매개변수·?.·템플릿 글은 옛 브라우저용으로 풀리며 커지므로 적게 쓴다.

export const MS = {
  /** 카드가 화면에 들어올 때 */
  enter: 520,
  /** 표·목록의 한 줄 */
  row: 360,
  /** 막대가 자라고, 선이 그려지고, 처음 본 숫자가 올라갈 때 */
  grow: 760,
  /** 누른 뒤 되돌아올 때 */
  press: 260,
  /** 접힌 칸이 열릴 때·닫힐 때 */
  open: 280,
  close: 200,
  /** 고른 표시가 옆 칸으로 미끄러질 때 */
  slide: 260,
  /** 밝은 화면 ↔ 어두운 화면 */
  theme: 460,
} as const;

/** 들어와서 자리 잡는 곡선 — 처음은 빠르고 끝은 부드럽다 */
export const EASE = "cubic-bezier(0.2, 0.7, 0.2, 1)";
/** 살짝 넘쳤다가 돌아오는 곡선 — 누른 것이 되돌아올 때만 쓴다 */
export const SPRING = "cubic-bezier(0.34, 1.5, 0.64, 1)";
/** 카드가 올라오는 거리·줄이 올라오는 거리(px) */
export const RISE = 24;
export const ROW_RISE = 10;
/** 나란한 것 사이의 간격(ms)과 한꺼번에 움직이는 최대 개수 */
export const STAGGER = 60;
export const MAX_RUNNING = 12;

/** 광고로 보는 것 — 우리가 둔 자리, 제휴 상자, 애드센스가 끼워 넣은 것. iframe 은 모두 광고로 친다 */
export const AD =
  ".ad-container,ins.adsbygoogle,.adsbygoogle-noablate,.google-auto-placed,[data-affiliate-offer],[data-msy-ad],.coupang-banner-wrapper,iframe";
/** 광고에서 이만큼 안쪽에 있는 것은 이웃으로 보고 움직이지 않는다(올라오는 24px 을 빼도 16px 넘게 떨어져 있다) */
export const AD_GAP = 40;

export type Box = Pick<DOMRect, "top" | "bottom" | "left" | "right">;

export const rect = (el: Element) => el.getBoundingClientRect();

/** 광고이거나, 광고 안이거나, 광고를 품고 있다 */
export const holdsAd = (el: Element) => !!(el.closest(AD) || el.querySelector(AD));

/** 지금 자리를 차지한 광고의 네모들(화면 좌표) */
export const adBoxes = (): DOMRect[] => Array.from(document.querySelectorAll(AD), rect).filter((r) => r.width > 0 && r.height > 0);

/** 네모가 광고에 닿거나 gap 안쪽으로 가깝다 */
export const nearAd = (box: Box, ads: readonly Box[], gap: number) =>
  ads.some((ad) => box.bottom > ad.top - gap && box.top < ad.bottom + gap && box.right > ad.left - gap && box.left < ad.right + gap);

let query: MediaQueryList | undefined;
/** 방문자가 동작 줄이기를 켰다(켜고 끄는 즉시 따른다) */
export const calm = () => (query = query || matchMedia("(prefers-reduced-motion: reduce)")).matches;

let running = 0;
/** 지금 움직이는 개수 */
export const runningCount = () => running;
/** CSS 로 움직이는 것(scene.ts)도 같은 12개 안에서 센다 — 시작할 때 더하고 끝나면 뺀다 */
export const hold = (count: number) => { running += count; };

/** 하나를 움직인다. 이미 12개가 움직이거나 동작 줄이기면 null 을 돌려주고 그대로 둔다. */
export function move(el: Element, frames: PropertyIndexedKeyframes, ms: number, options?: KeyframeAnimationOptions): Animation | null {
  if (running >= MAX_RUNNING || calm()) return null;
  const animation = el.animate(frames, { duration: ms, easing: EASE, fill: "backwards", ...options });
  let counted = 1;
  running++;
  animation.onfinish = animation.oncancel = () => {
    running -= counted;
    counted = 0;
  };
  return animation;
}
