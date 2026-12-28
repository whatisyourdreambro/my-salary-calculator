// /fun/tetris 점수판·보드 색과 휴대폰 배치 가드 (2026-11-15 감사 app-tools-fun-b02-F01·F02, N2-app-tools-fun-03)
//
// - bg-electric/80·/50·/90 은 그때 빌드 CSS 에 없어 투명했다(2026-12-25 부터는 생기지만 파랑 위 파랑이라 쓰지 않는다).
//   점수판 글자 2.8:1, 빈 칸이 파란 보드(#0145F2) 위로 비쳐 T·Z·J 블록이 1.7~1.8:1 이었다 → 원래 slate 색으로.
// - 보드 바깥 .bg-electric 은 그대로 둔다: 게임 오버 오버레이 글자(야근 확정·점수 공유하기)의 밝은 --content-muted 를
//   이 클래스가 정한다. 300x600 격자가 덮어 파랑은 보이지 않는다.
// 소스 문자열만 읽는다(렌더·광고 요청 없음). 광고 거리 가드는 gameControlAdDistance.test.ts 몫(여기서 고치지 않음).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { spellOut } from "./siteCss";

const src = spellOut(readFileSync("src/app/fun/tetris/page.tsx", "utf8").replace(/\r\n/g, "\n"), "src/app/fun/tetris/tetris.css");

describe("/fun/tetris readable colours", () => {
  it("uses no bg-electric opacity variant (too weak on the game board)", () => {
    expect(src).not.toMatch(/bg-electric\/\d+/);
  });

  it("keeps the solid board container that scopes the overlay text colour", () => {
    expect(src).toContain('<div className="relative bg-electric border-4 border-canvas rounded-lg shadow-2xl overflow-hidden">');
  });

  it("score panels use slate fills with light text, empty cells are slate", () => {
    expect(src).toContain('<div className="bg-slate-900/80 backdrop-blur-md border border-canvas p-6 rounded-2xl shadow-xl">');
    expect(src.match(/<div className="bg-slate-800\/50 border-canvas\/50 p-4 rounded-xl border[ "]/g)).toHaveLength(3);
    expect(src).toContain('<p className="text-3xl font-bold text-white">{score.toLocaleString(\'ko-KR\')}</p>');
    expect(src).toContain('<p className="text-2xl font-bold text-white">{level}</p>');
    expect(src).toContain('<p className="text-xl font-bold text-white">{highScore.toLocaleString(\'ko-KR\')}</p>');
    expect(src).toContain('className="grid grid-cols-10 grid-rows-20 gap-[1px] bg-slate-800"');
    expect(src).toContain(": 'bg-slate-900'");
    expect(src.match(/aspect-square bg-slate-900\/80 border border-canvas/g)).toHaveLength(4);
  });
});

// 휴대폰·태블릿(lg 미만)은 보드 -> 방향 버튼 -> 점수판. 예전에는 점수판(약 443px)이 보드와 버튼 사이에 있어
// 버튼을 화면에 올리면 보드가 밀려 나갔다. 세 블록 높이 합은 그대로라 아래 공통 광고 위치는 변하지 않는다.
// 방향 버튼 클래스 'lg:hidden order-3' 은 gameControlAdDistance.test.ts 가 찾는 표지라 그대로 둔다.
describe("/fun/tetris phone order: board, d-pad, score panel", () => {
  const classOf = (marker: RegExp) => {
    const m = marker.exec(src);
    expect(m, String(marker)).not.toBeNull();
    return m![1].split(/\s+/);
  };
  const orderBelowLg = (classes: string[]) => Number(classes.find((c) => /^order-\d+$/.test(c))!.split("-")[1]);
  const orderLg = (classes: string[]) => Number(classes.find((c) => /^lg:order-\d+$/.test(c))?.split("-")[1] ?? NaN);

  const stats = classOf(/<div className="(w-full lg:w-64 flex flex-col gap-4[^"]*)"/);
  const board = classOf(/<div className="(relative order-1 lg:order-2)"/);
  const dpad = classOf(/<div className="([^"]*\blg:hidden order-3\b[^"]*)"/);

  it("keeps the class markers the guards read", () => {
    expect(stats).toEqual(expect.arrayContaining(["order-4", "lg:order-1"]));
    expect(board).toEqual(expect.arrayContaining(["order-1", "lg:order-2"]));
    expect(dpad).toEqual(expect.arrayContaining(["lg:hidden", "order-3"]));
  });

  it("puts the d-pad right under the board below lg and the score panel last", () => {
    expect(orderBelowLg(board)).toBeLessThan(orderBelowLg(dpad));
    expect(orderBelowLg(dpad)).toBeLessThan(orderBelowLg(stats));
  });

  it("keeps the desktop order: score panel left, board right", () => {
    expect(orderLg(stats)).toBeLessThan(orderLg(board));
  });

  it("keeps the OF4 A2 bottom padding", () => {
    expect(src).toMatch(/<main className="[^"]*\bpb-20 lg:pb-24\b[^"]*"/);
    expect(src).toContain('<div className="relative z-10 max-w-5xl mx-auto px-4 py-8 flex flex-col lg:flex-row gap-8');
  });
});
