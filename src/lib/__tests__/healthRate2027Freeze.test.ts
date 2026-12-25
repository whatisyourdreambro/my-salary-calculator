// src/lib/__tests__/healthRate2027Freeze.test.ts
//
// 2027 건강보험료율 동결 확정 반영 가드 (2026-09-25, 키트 docs/drafts/health-rate-2027-kit.md 분기 B).
// 근거: 보건복지부 보도자료 2026-09-08(보험정책과) — 2026년 제15차 건정심이 2027년도 건강보험료율을
// 올해와 같은 7.19%로 동결 의결. 2027 장기요양보험료율은 보건복지부 보도자료 2026-10-30 — 2026년 제5차
// 장기요양위원회가 소득 대비 0.9994%(건강보험료의 13.90%, 2026년 0.9448%)로 의결.
//
// 지키는 것
// 1) 정본 값: 동결이므로 NET_SALARY_RATES_2027.health 는 2026 정본(0.03595)을 그대로 참조한다.
//    이 값이 바뀌면(예: 착오 인상 반영) 아래 페이지들의 "동결" 문구와 어긋나므로 함께 고쳐야 한다.
// 2) 문구: 2027 요율표·실수령액 표 4종·공통 배너에 "건강보험 미확정/2026 준용" 계열 옛 문구가 남지 않는다.
// 3) 장기요양은 2026-10-30 확정(13.90%) — 정본·상태 플래그·요율표 카드가 확정을 담고, 미확정(준용)
//    목록에서 빠진다(2026-11-01). 산재는 미확정 고지를 유지한다(12월 고시 전까지).
// 4) 고용보험: 2026-09-01 고용노동부가 2027 실업급여 요율 2.0%(근로자 0.9%→1.0%) 인상안을 발표
//    (고용보험위원회 심의, moel.go.kr news_seq=19866 — 법령 개정 전). "인상 발표 없음·현행 유지"나
//    "2027 인상은 국민연금뿐" 같은 문구가 되살아나지 않고, 미확정(준용) 목록에 고용보험이 남는다.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

// 광고·공유·탭의 브라우저 효과만 분리한다. 4개 표가 상속하는 실제 공통 배너는 렌더해서 검증한다.
vi.mock("@/components/AdPlacement", () => ({ GuideMidAd: () => null }));
vi.mock("@/components/PageFooterAds", () => ({ default: () => null }));
vi.mock("@/components/AutoShareSection", () => ({ default: () => null }));
vi.mock("@/app/table/2027/TableTabsNav", () => ({ default: () => null }));

import { NET_SALARY_RATES_2027 } from "@/lib/generateData2027";
import { INSURANCE_RATES_2026 } from "@/lib/taxConstants2026";
import { INSURANCE_RATES_2027_STATUS } from "@/lib/taxConstants2027";
import Table2027Layout from "@/app/table/2027/layout";

const read = (rel: string) => readFileSync(join(process.cwd(), rel), "utf8");
// JSX 줄바꿈으로 문장이 쪼개져도 잡히도록 공백을 한 칸으로 접는다
const flat = (rel: string) => read(rel).replace(/\s+/g, " ");

const RATES_PAGE = "src/app/social-insurance-rates-2027/page.tsx";
const TABLE_LAYOUT = "src/app/table/2027/layout.tsx";
const TABLE_PAGES = ["annual", "monthly", "weekly", "hourly"].map(
  (k) => `src/app/table/2027/${k}/page.tsx`
);
const ALL_FILES = [RATES_PAGE, TABLE_LAYOUT, ...TABLE_PAGES, "src/lib/generateData2027.ts"];

// 동결 확정 전(2026-08-30~09-24)에 쓰던 "건강보험 = 미확정·준용" 문구들
const STALE_HEALTH_PHRASES = [
  "건강보험은 확정 전",
  "7.19% (2026 준용)",
  "건강보험(통상",
  "건보는 통상",
  "건강보험·장기요양 요율",
  "건강보험·장기요양은",
  "건강보험·장기요양보험 요율",
  "건강보험·장기요양·산재",
  "건강보험·장기요양 —",
  "건강보험 등 미확정",
  "건강보험은 2026 기준 준용",
  "건강보험·고용보험·소득세(2026 기준 준용)",
  "건보 3.595%=2026 준용",
  "건정심 발표 시 갱신",
];

describe("2027 건강보험료율 동결 확정 (건정심 2026-09-08)", () => {
  it("정본: 2027 건보 근로자 요율은 2026 정본 3.595%를 그대로 참조한다", () => {
    expect(NET_SALARY_RATES_2027.health).toBe(INSURANCE_RATES_2026.HEALTH_INSURANCE);
    expect(NET_SALARY_RATES_2027.health).toBe(0.03595);
  });

  it("장기요양 비율은 2027 확정 13.90%(2026-10-30 장기요양위원회) — 고용보험은 시행 중인 시행령의 0.9%", () => {
    expect(NET_SALARY_RATES_2027.ltcRatio).toBe(0.139);
    expect(INSURANCE_RATES_2027_STATUS.LONG_TERM_CARE_RATIO).toBe("confirmed");
    expect(NET_SALARY_RATES_2027.employment).toBe(INSURANCE_RATES_2026.EMPLOYMENT_INSURANCE);
    const provisional = Object.entries(INSURANCE_RATES_2027_STATUS)
      .filter(([, status]) => status === "provisional")
      .map(([key]) => key);
    // 2027 전환판: 고용보험 인상 개정령이 공포되지 않아 0.9% 가 그대로 법정 요율이다 — 결정 전 항목이 없다
    expect(provisional).toEqual([]);
  });

  it("옛 '건강보험 미확정·2026 준용' 문구가 2027 페이지 7곳에 남지 않는다", () => {
    const hits: string[] = [];
    for (const file of ALL_FILES) {
      const text = flat(file);
      for (const phrase of STALE_HEALTH_PHRASES) {
        if (text.includes(phrase)) hits.push(`${file}: ${phrase}`);
      }
    }
    expect(hits).toEqual([]);
  });

  it("요율표와 표 4종의 공통 배너가 동결을 명시하고 각 표의 적용 요율과 일치한다", () => {
    expect(flat(RATES_PAGE)).toContain('totalRate: "7.19% (2027 동결)"');
    // 파일마다 같은 단어를 요구하면 공통 layout 고지를 놓치고, 주석의 '동결'도 통과시킨다.
    // 실제 HTML의 배너가 children 앞에 출력되는지와 각 페이지의 적용 요율을 함께 검사한다.
    const marker = "2027 실수령액 표 본문";
    const html = renderToStaticMarkup(createElement(Table2027Layout, null,
      createElement("main", null, marker),
    ));
    const visible = html.replace(/<[^>]*>/g, "").replace(/\s+/g, " ");
    const notice = "건강보험 3.595%(2027 동결)";
    expect(visible).toContain(notice);
    expect(visible).toContain(marker);
    expect(visible.indexOf(notice)).toBeLessThan(visible.indexOf(marker));
    for (const file of TABLE_PAGES) {
      expect(flat(file), file).toMatch(/건강보험(?:은| 근로자)? 3\.595%/);
    }
  });

  it("요율표 건강보험 카드: 확정 상태·7.19%·근로자/회사 3.595%", () => {
    const text = flat(RATES_PAGE);
    expect(text).toContain('totalRate: "7.19% (2027 동결)"');
    expect(text).toContain('status: "확정 — 2027 동결(2026-09-08 건정심 의결)"');
    expect(text).toMatch(/name: "건강보험", totalRate: "7\.19% \(2027 동결\)", selfRate: "3\.595%", companyRate: "3\.595%"/);
  });

  it("장기요양 카드는 2027 확정(2026-10-30 의결)을 담고, 미확정(준용) 목록에서 빠지며 산재 미확정 고지는 남는다", () => {
    const rates = flat(RATES_PAGE);
    expect(rates).toContain('totalRate: "건강보험료의 13.90% (2027 확정)"');
    expect(rates).toContain('status: "확정 — 2026-10-30 장기요양위원회 의결"');
    expect(rates).toContain("미확정(2026 기준 준용):</strong> 산재·고용보험");
    expect(rates).toContain('status: "미확정 — 2027 요율은 통상 12월 고용노동부 고시, 확정 시 갱신"');
    expect(flat(TABLE_LAYOUT)).toContain("미확정(2026 기준 준용):</strong>{\" \"} 고용보험(인상안 공포 전)");
    // 확정 전(2026-08-30~10-31)에 쓰던 '장기요양 = 미확정·2026 준용' 문구가 2027 페이지 7곳에 남지 않는다
    const staleLtc = [
      "13.14% (2026 준용)",
      "장기요양·산재",
      "장기요양·고용보험",
      "장기요양·고용은",
      "장기요양/고용 2026 준용",
      "통상 10~11월 장기요양위원회",
    ];
    const hits: string[] = [];
    for (const file of ALL_FILES) {
      const text = flat(file);
      for (const phrase of staleLtc) {
        if (text.includes(phrase)) hits.push(`${file}: ${phrase}`);
      }
    }
    expect(hits).toEqual([]);
  });

  it("고용보험 2027 인상안(2026-09-01 고용보험위원회) — '인상 없음·국민연금뿐' 문구 금지, 미확정 고지 유지", () => {
    const stale = [
      "인상 발표 없음",
      "인상 발표는 없습니다",
      "현행 유지 중",
      "국민연금(4.75%→5.0%)뿐",
      "전액 국민연금 인상분",
      "국민연금 인상 효과뿐",
    ];
    const hits: string[] = [];
    for (const file of ALL_FILES) {
      const text = flat(file);
      for (const phrase of stale) {
        if (text.includes(phrase)) hits.push(`${file}: ${phrase}`);
      }
    }
    expect(hits).toEqual([]);

    const rates = flat(RATES_PAGE);
    expect(rates).toContain('status: "인상안 예고 — 2027 실업급여 2.0%(근로자 1.0%), 법령 개정 전"');
    expect(rates).toContain("미확정(2026 기준 준용):</strong> 산재·고용보험");
    expect(rates).toContain("고용보험위원회");
    expect(flat(TABLE_LAYOUT)).toContain("고용보험(인상안 공포 전)");
    // 인상안은 아직 법령 개정 전 — 계산 정본은 현행 0.9% 유지 (위 '2026 준용 유지' 단언과 짝)
    expect(NET_SALARY_RATES_2027.employment).toBe(0.009);
  });

  it("표 4종 dataset dateModified 가 장기요양 확정 반영일로 갱신됐다 (표 값이 바뀐 날)", () => {
    const stale = TABLE_PAGES.filter((file) => !read(file).includes('dateModified: "2026-11-01"'));
    expect(stale).toEqual([]);
  });
});
