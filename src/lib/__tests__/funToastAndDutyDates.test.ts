// /fun 토스트 가운데 정렬·당직 추첨기 날짜 중복 회귀 가드 (2026-11-15 감사 components-b06-F02·F04, N2-components-09)
//
// - framer-motion 이 y 애니메이션으로 인라인 transform 을 써서 Tailwind -translate-x-1/2 를 덮었다. 토스트 왼쪽 끝이 화면 50% 에
//   붙어 360px 휴대폰에서 '⚠️ 날짜와 인원을 입력해주세요!' 뒤쪽이 잘렸다. 가로 이동도 framer 가 갖게 x: "-50%" 를 준다.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const readSrc = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8").replace(/\r\n/g, "\n");

describe("motion 토스트는 framer 가 가로 -50% 를 갖는다 (components-b06-F02)", () => {
  it.each([
    "src/components/WeekendDutyGame.tsx",
    "src/app/fun/reincarnation/page.tsx",
  ])("%s", (file) => {
    const src = readSrc(file);
    const toast = src.match(/<motion\.div\s+initial=\{\{ opacity: 0, y: 30, x: "-50%" \}\}\s+animate=\{\{ opacity: 1, y: 0, x: "-50%" \}\}\s+exit=\{\{ opacity: 0, y: 30, x: "-50%" \}\}\s+className="fixed bottom-8 left-1\/2 ([^"]*)"/);
    expect(toast, "toast motion.div").not.toBeNull();
    expect(toast![1]).not.toContain("-translate-x-1/2");
  });
});

describe("framer 를 걷어낸 쪽의 알림은 공유 알림과 같은 상자다 (2026-12-27)", () => {
  it("가운데 정렬은 .share-toast 의 키프레임이 가진다", () => {
    expect(readSrc("src/components/play/Toast.tsx")).toContain('className="share-toast fixed bottom-20 left-1/2 z-[100] -translate-x-1/2 ');
    expect(readSrc("src/app/globals.css")).toMatch(/@keyframes share-toast-in \{ from \{ opacity: 0; transform: translate\(-50%, /);
  });
  it.each(["src/app/fun/spending-test/page.tsx"])("%s", (file) => {
    expect(readSrc(file)).toContain("<Toast text={toast} />");
    expect(readSrc(file)).not.toMatch(/framer-motion|fixed bottom-/);
  });
});

describe("당직 추첨기 날짜 중복 제거 (components-b06-F04)", () => {
  it("parseDates 는 Set 으로 중복 날짜를 한 번만 남기고, 이름 파서는 그대로", () => {
    const src = readSrc("src/components/WeekendDutyGame.tsx");
    const line = "const parseDates  = (s: string) => [...new Set(s.split(/[\\n,]/).map(d => d.trim()).filter(Boolean))];";
    expect(src).toContain(line);
    const peopleLine = "const parsePeople = (s: string) => s.split(/[\\n,]/).map(p => p.trim()).filter(Boolean);";
    expect(src).toContain(peopleLine);
    // 컴포넌트에 있는 것으로 확인한 그 줄의 식을 꺼내 돌려 본다(복사본이 아님)
    const run = (code: string, input: string) => new Function("s", `return ${code.slice(code.indexOf("=> ") + 3)}`)(input) as string[];
    expect(run(line, "11/23, 11/30\n11/23")).toEqual(["11/23", "11/30"]);
    expect(run(peopleLine, "김민수, 이영희\n김민수,")).toEqual(["김민수", "이영희", "김민수"]); // 동명이인은 남긴다
  });
});
