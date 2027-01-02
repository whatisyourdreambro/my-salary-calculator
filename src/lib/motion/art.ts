// 그림을 움직인다 — 그림은 가만히 있다가, 방문자가 누르면 한 번 움직인다(2027-01-02 운영자가 견본을 보고 고른 방식). 저절로 움직이는 그림은 없다.
//  - 누르면(data-art-tap): 통통 튀고 작은 불꽃이 나고, 3초 동안 움직인 뒤 정지 그림으로 돌아온다(WCAG 2.2.2).
//  - 마우스로는 그림을 품은 링크·단추에 올려도 움직인다.
//  - 움직이는 파일과 불꽃은 그때 처음 받는다. 이 파일은 움직일 그림이 있는 쪽에서만 엔진(runtime.ts)이 받고, 동작 줄이기·데이터 절약이면 받지 않는다.
//  - 광고에서 ART_AD_GAP 안쪽에서는 반응하지 않는다 — 광고를 누르게 이끄는 것으로 보이지 않게. 그보다 가까이 서는 그림에는 처음부터 tap 을 달지 않는다
//    (직업·업종 쪽. 2027-01-02 에 여덟 폭에서 잰 가장 가까운 거리: 회사 305px, 계산기 370px, 지역 206px).
//  - 그림 상자에 <img> 하나를 잠시 얹었다 뗀다. 자리와 높이는 바뀌지 않는다.
import { ART_MOVES } from "@/lib/art/moves";
import type { ArtName } from "@/lib/art/names";
import { adBoxes, calm, move, nearAd, rect, SPRING } from "./core";

/** 움직이는 그림 한 편의 길이 — 49장 × 62ms. 마지막 장은 정지 그림과 같다 */
export const ART_MS = 3040;
export const ART_AD_GAP = 120;
const AT_ONCE = 2;

const files = new Map<string, Promise<Blob>>();
const busy = new WeakSet<Element>();
let playing = 0;

function file(src: string): Promise<Blob> {
  let found = files.get(src);
  if (!found) {
    found = fetch(src).then((response) => {
      if (!response.ok) throw new Error(`art ${response.status}`);
      return response.blob();
    });
    found.catch(() => files.delete(src)); // 끊긴 것은 다음에 다시 받는다
    files.set(src, found);
  }
  return found;
}

const byAd = (art: Element) => nearAd(rect(art), adBoxes(), ART_AD_GAP);

/** 한 번 움직인다. 움직였으면 끝난 뒤 true */
export async function play(art: HTMLElement): Promise<boolean> {
  const src = ART_MOVES[art.dataset.art as ArtName];
  if (!src || busy.has(art) || playing >= AT_ONCE || calm() || byAd(art)) return false;
  busy.add(art);
  playing++;
  let url = "";
  let picture: HTMLImageElement | undefined;
  let hidden: Animation | undefined;
  try {
    // 재생할 때마다 새 blob 주소를 준다 — 같은 주소는 브라우저가 멈췄던 장면부터 이어서 튼다
    url = URL.createObjectURL(await file(src));
    picture = new Image();
    picture.alt = "";
    picture.src = url;
    await picture.decode(); // 움직이는 AVIF 를 못 읽는 브라우저는 여기서 끝나고 정지 그림이 남는다
    if (!art.isConnected) return false;
    const still = art.firstElementChild!;
    art.append(picture);
    // 정지 그림은 움직이는 동안만 비쳐 보이지 않게 한다 — 끝나면 저절로 원래 모습이다
    hidden = still.animate({ opacity: [0, 0] }, ART_MS + 1000);
    await new Promise((done) => setTimeout(done, ART_MS));
    return true;
  } catch {
    return false;
  } finally {
    if (hidden) hidden.cancel();
    if (picture) picture.remove();
    if (url) URL.revokeObjectURL(url);
    busy.delete(art);
    playing--;
  }
}

/** 그림, 또는 그림을 품은 링크·단추에서 그림을 찾는다 */
const artOf = (target: Element) => {
  const host = target.closest("[data-art],a[href],button,summary");
  return host && (host.matches("[data-art]") ? host : host.querySelector("[data-art]")) as HTMLElement | null;
};

export function startArt() {
  let over: Element | null = null;
  document.addEventListener("pointerover", ({ target, pointerType }) => {
    if (pointerType !== "mouse" || !(target instanceof Element)) return;
    const art = artOf(target);
    if (art && art !== over) void play(art);
    over = art;
  });
  document.addEventListener("click", ({ target }) => {
    const art = target instanceof Element ? target.closest<HTMLElement>("[data-art-tap]") : null;
    if (!art || calm() || byAd(art)) return;
    move(art, { scale: ["0.88", "1.06", "none"] }, 420, { easing: SPRING });
    import("./burst").then(({ burst }) => burst(art, rect(art).width * 0.9), () => {});
    void play(art);
  });
}
