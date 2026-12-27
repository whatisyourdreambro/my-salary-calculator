// 퇴사 플랜·밈코인 알림 가운데 정렬 회귀 가드 (2026-11-15 감사 components-b06-F02 의 같은 버그, n2 leftovers, R4 FUN)
//
// framer-motion 이 인라인 transform 으로 Tailwind -translate-x-1/2 를 덮어 휴대폰에서 알림의 오른쪽이 잘렸다. 2026-12-27 에 두 쪽 모두 framer 를
// 걷어내고 공유 알림과 같은 상자(components/play/Toast)를 쓴다 — 그 상자의 가운데 정렬은 funToastAndDutyDates.test.ts 가 본다. 소스 문자열만 읽는다.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const readSrc = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8").replace(/\r\n/g, "\n");

describe("퇴사 플랜·밈코인의 알림은 함께 쓰는 상자다", () => {
  it.each(["src/app/fun/escape-plan/page.tsx", "src/app/fun/meme-coin/page.tsx"])("%s", (file) => {
    const src = readSrc(file);
    expect(src).toContain('import Toast from "@/components/play/Toast";');
    expect(src).toContain("<Toast text={toast} />");
    expect(src).not.toMatch(/framer-motion|fixed bottom-|-translate-x-1\/2 [^"]*fixed/);
  });
});
