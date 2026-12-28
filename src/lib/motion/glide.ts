// 목록이 제자리로 미끄러지는 움직임(flip.ts)을 쪽이 한가해진 뒤에 받아 두고 쓴다 (2026-12-28).
//
//   useEffect(warmGlide, []);                                   쪽에 한 번
//   glide(list.current, () => flushSync(() => setBy("senior")));
//
// 처음 받는 묶음에는 이 몇 줄만 실린다. 아직 못 받았으면 움직임 없이 바로 바뀐다.
import { whenIdle } from "@/lib/whenIdle";

type Flip = typeof import("./flip").flip;
let flip: Flip | undefined;

/** 돌려주는 함수로 그만둔다 */
export const warmGlide = () => whenIdle(() => {
  // import() 는 서버 묶음에 들어가지 않게 typeof window 의 참 분기에만 둔다(HeaderSearch 와 같은 이유)
  if (!flip && typeof window !== "undefined") import("./flip").then((module) => { flip = module.flip; }, () => {});
});

export const glide = (...how: Parameters<Flip>) => { if (flip) flip(...how); else how[1](); };
