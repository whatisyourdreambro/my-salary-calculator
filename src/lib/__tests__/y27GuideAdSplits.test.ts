// 가이드 본문의 광고 두 자리는 글 길이와 제목 위치로 정해진다(GuidePageClient.splitContentByH2: 4,000자 미만이면 한 곳, 이상이면 두 곳, 각각 가까운 H2 앞).
// 문장 몇 개만 고쳐도 기준을 넘나들어 광고가 화면 몇 장만큼 옮겨 가거나 두 개가 붙는다 — 2026-12-25 발전 5사 가이드가 4,067자에서 3,997자로 줄며 2,690px 내려간 것을 측정에서 찾았다.
// 운영판(6121c9485)의 제목 수와 나뉘는 제목 순번을 고정한다. 일부러 구조를 바꾸면 광고 위치를 모든 폭에서 잰 뒤 이 목록을 새 값으로 고친다.
// 2026-12-26 연봉 통계로 새로 쓴 세 편(big-corp-vs-mid-2026·career-change-mid-level·industry-best-jobs-2026)은 4,000자를 넘어 본문 광고가 두 곳이 됐다.
//   종전에는 둘째 광고가 글 끝 상자 아래에 있었다 — 광고 수와 순서는 같고, 320~1442px 모든 폭에서 어느 광고도 내려가지 않는다(docs/ad-experiments.md 2026-12-26).
// 2026-12-26 새로 쓴 두 글: 이직 인상률(6개, 3 → 2·4 — 4,000자를 넘겨 본문 속 광고가 두 곳이 되고, 글 끝에서 두 광고가 이어지던 것이 풀렸다),
// 협상 결렬(제목 11 → 7개, 3·7 → 2·4). 320~1442px 모든 폭에서 모든 광고가 위로 갔다(docs/ad-experiments.md).
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { koGuides } from "@/lib/guidesContent";
import pins from "./fixtures/guideAdSplits-6121c9485.json";

const PINS = pins as unknown as Record<string, [h2: number, split: number[]]>;

/** GuidePageClient.splitContentByH2 와 같은 계산 — 나뉘는 H2 의 순번(0부터) */
function splits(html: string): { h2: number; split: number[] } {
  const at = [...html.matchAll(/<h2[\s>]/gi)].map((m) => m.index ?? 0);
  const candidates = at.filter((i) => i > 0);
  const nearest = (target: number, pool: number[]) => pool.reduce((best, cur) => (Math.abs(cur - target) < Math.abs(best - target) ? cur : best));
  let points: number[] = [];
  if (at.length >= 2 && candidates.length) {
    if (html.length < 4000 || candidates.length === 1) points = [nearest(html.length / 2, candidates)];
    else {
      const p1 = nearest(html.length / 3, candidates);
      const after = candidates.filter((i) => i > p1);
      points = after.length ? [p1, nearest((html.length * 2) / 3, after)] : [p1];
    }
  }
  return { h2: at.length, split: points.map((p) => at.indexOf(p)) };
}

describe("가이드 본문의 광고 자리", () => {
  it("분할 함수가 이 시험의 계산과 같은 코드다", () => {
    const src = readFileSync("src/app/guides/[slug]/GuidePageClient.tsx", "utf8").replace(/\r\n/g, "\n");
    const start = src.indexOf("function splitContentByH2(");
    const fn = src.slice(start, src.indexOf("\n}\n", start) + 2);
    expect(createHash("sha256").update(fn).digest("hex").slice(0, 16)).toBe("4d42b3f5b6e0f4e9"); // guideBonusYearSplitPins.test.ts 와 같은 값
  });

  it("모든 글의 제목 수와 광고가 들어가는 제목이 운영판과 같다", () => {
    const moved: string[] = [];
    for (const g of koGuides) {
      const pin = PINS[g.slug];
      if (!pin) continue; // 새 글
      const now = splits(g.content);
      if (now.h2 !== pin[0] || JSON.stringify(now.split) !== JSON.stringify(pin[1])) {
        moved.push(`${g.slug}: 제목 ${pin[0]}→${now.h2}, 광고 앞 제목 ${JSON.stringify(pin[1])}→${JSON.stringify(now.split)}, ${g.content.length}자`);
      }
    }
    expect(moved).toEqual([]);
  });

  it("4,000자 기준에서 20자 안에 있는 글이 없다 — 다음 수정 한 번에 자리가 바뀐다", () => {
    expect(koGuides.filter((g) => Math.abs(g.content.length - 4000) < 20).map((g) => `${g.slug} ${g.content.length}`)).toEqual([]);
  });
});
