// 직업·업종·지역 쪽의 광고 위 금액 표기 — 종전 다섯 자리("13,500만원")보다 넓어지면 광고가 내려간다
import { describe, expect, it } from "vitest";
import { jobsData } from "@/data/jobsData";
import { industriesData } from "@/data/industriesData";
import { regionsData } from "@/data/regionsData";
import { formatManwonKorean, formatManwonShort, formatManwonShortRange } from "@/lib/manwonFormat";

/** 글자 폭 어림 — 한글 1, 숫자 0.62, 쉼표·점 0.3, 빈칸 0.25 */
const width = (s: string) => [...s].reduce((n, c) => n + (/[가-힣]/.test(c) ? 1 : /\d/.test(c) ? 0.62 : c === " " ? 0.25 : 0.3), 0);

describe("formatManwonShort", () => {
  it("1억 미만은 그대로, 1억 이상은 소수 억, 10만원 단위가 아니면 긴 표기", () => {
    expect(formatManwonShort(9000)).toBe("9,000만원");
    expect(formatManwonShort(10_000)).toBe("1억원");
    expect(formatManwonShort(10_500)).toBe("1.05억원");
    expect(formatManwonShort(13_000)).toBe("1.3억원");
    expect(formatManwonShort(21_850)).toBe("2.185억원"); // 메타 신입 총보상 — 긴 표기는 768~835px 에서 두 줄이 되어 광고가 32px 내려갔다
    expect(formatManwonShort(28_518)).toBe(formatManwonKorean(28_518));
    expect(formatManwonShortRange(5500, 9000)).toBe("5,500~9,000만원");
    expect(formatManwonShortRange(8000, 13_000)).toBe("8,000만~1.3억원");
    expect(formatManwonShortRange(10_000, 18_000)).toBe("1억~1.8억원");
  });

  it("쓰는 자료의 모든 금액이 종전 글자보다 넓지 않다", () => {
    for (const { id, salary } of [...jobsData, ...industriesData, ...regionsData]) {
      for (const n of [salary.overall ?? 0, salary.entry.avg, salary.junior.avg, salary.senior.avg])
        expect(width(formatManwonShort(n)), `${id} ${n}`).toBeLessThanOrEqual(width(`${n.toLocaleString("ko-KR")}만원`) + 1e-9);
      for (const { min, max } of [salary.entry, salary.junior, salary.senior])
        expect(width(formatManwonShortRange(min, max)), `${id} ${min}~${max}`).toBeLessThanOrEqual(width(`${min.toLocaleString("ko-KR")}~${max.toLocaleString("ko-KR")}만원`) + 1e-9);
    }
  });
});
