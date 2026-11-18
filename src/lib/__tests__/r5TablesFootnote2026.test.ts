// R5 TABLES — 2026 연봉·월급 표 각주 (N2-app-data-pages-10, 2026-11-18)
//
//  - 1/1 현행 요율 포인터 전환 전후 모두 참인 문구 — 상세 페이지는 현행 요율로 계산.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const read = (rel: string) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");

describe("2026 연봉·월급 표 각주 — 1/1 현행 요율 전환 전후 모두 참인 문구 (app-data-pages-b04-M01)", () => {
  // 표는 2026 요율 고정, 행이 링크하는 /salary/[amount] 는 현행 요율 포인터 — 전환 뒤 '같은 계산 모델' 은 거짓이 된다.
  // verify:tax 는 경로에 2026 이 든 파일을 건너뛰므로(switch_scan 로 잡을 수 없음) 여기서 고정한다.
  for (const t of ["annual", "monthly"]) {
    it(`/table/2026/${t}`, () => {
      const src = read(`src/app/table/2026/${t}/page.tsx`);
      expect(src).not.toContain("같은 계산 모델");
      expect(src).toContain("{SALARY_MODEL_2026.defaultConditions} 기준이며, 각 행의 상세 페이지는 현행 요율로 계산합니다.");
    });
  }
});
