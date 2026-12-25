// 짧은 가이드 보강 2026-12 — 본문이 1,000자 안팎이던 글에 조건표·계산 예·신청 순서·자주 묻는 질문을 광고 아래에 더한다.
// 주제별 파일(a~j)에 나눠 쓰고 여기서 모은다. 같은 슬러그가 두 파일에 있으면 로드할 때 바로 실패한다.
import { guideSupplements202612A } from "./supplements-2026-12-a";
import { guideSupplements202612B } from "./supplements-2026-12-b";
import { guideSupplements202612C } from "./supplements-2026-12-c";
import { guideSupplements202612D } from "./supplements-2026-12-d";
import { guideSupplements202612E } from "./supplements-2026-12-e";
import { guideSupplements202612F } from "./supplements-2026-12-f";
import { guideSupplements202612G } from "./supplements-2026-12-g";
import { guideSupplements202612H } from "./supplements-2026-12-h";
import { guideSupplements202612I } from "./supplements-2026-12-i";
import { guideSupplements202612J } from "./supplements-2026-12-j";

export const guideSupplements202612: Record<string, string> = {};
for (const part of [guideSupplements202612A, guideSupplements202612B, guideSupplements202612C, guideSupplements202612D, guideSupplements202612E, guideSupplements202612F, guideSupplements202612G, guideSupplements202612H, guideSupplements202612I, guideSupplements202612J]) {
  for (const [slug, html] of Object.entries(part)) {
    if (slug in guideSupplements202612) throw new Error(`[guideSupplements] 2026-12 보강 슬러그 중복: ${slug}`);
    guideSupplements202612[slug] = html;
  }
}
