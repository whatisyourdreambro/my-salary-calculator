// 새 로고(2026-12-25) — 머리글 로고와 아이콘 파일이 같은 도형을 쓰는지, 첫 화면 장식이 자리를 차지하지 않는지 확인한다.
import { existsSync, readFileSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { siteCss } from "./siteCss";

const read = (file: string) => readFileSync(file, "utf8").replace(/\r\n/g, "\n");
const generator = read("scripts/brand/gen-brand-assets.mjs");
const logo = read("src/components/Logo.tsx");
const css = siteCss;
const hero = read("src/components/home/HeroBrandMotion.tsx");

const mark = (name: string) => generator.match(new RegExp(`${name}: "([^"]+)"`))?.[1] ?? "";

describe("브랜드 마크", () => {
  it("머리글 로고·파비콘·가로 로고가 같은 M 과 두 줄을 쓴다", () => {
    const letter = mark("letter");
    const bars = mark("bars");
    expect(letter).toBe("M7.5 20.7V7.5L14 19L20.5 7.5V20.7");
    expect(bars.match(/M[^M]+/g)).toHaveLength(2);
    expect(logo).toContain(`d="${letter}"`);
    for (const bar of bars.match(/M[^M]+/g) ?? []) expect(logo).toContain(`d="${bar}"`);
    for (const file of ["public/favicon.svg", "public/logo.svg"]) {
      expect(read(file)).toContain(letter);
      expect(read(file)).toContain(bars);
      expect(read(file)).not.toMatch(/<text|font-family|<script|https?:\/\/(?!www\.w3\.org)/);
    }
  });

  it("머리글 로고의 칸 크기와 글자 자리는 종전과 같다(머리글 높이 불변)", () => {
    expect(logo).toContain('showText ? "0 0 180 36" : "0 0 32 32"');
    expect(logo).toMatch(/x="0"\s+y="2"\s+width="28"\s+height="28"/);
    expect(logo).toContain('transform="translate(36, 24)"');
    expect(logo).not.toMatch(/from "framer-motion"/);
  });

  it("머리글 줄 움직임은 한 가지 키프레임뿐이라 마우스를 떼도 다시 그려지지 않는다", () => {
    expect(css).toContain("@keyframes ms-logo-bar-in");
    // 월급 고리(.ms-ring)는 stroke-dashoffset 으로 채운다 — 로고 규칙에만 없으면 된다 (2026-12-27)
    expect(css).not.toMatch(/ms-logo-draw|ms-logo-redraw|\.ms-logo[^{}]*\{[^}]*stroke-dashoffset/);
    expect(css).not.toMatch(/\.ms-logo:hover \.ms-logo-bar/);
    expect(css).toContain("footer .ms-logo-bar { animation: none; }");
    expect(css.slice(css.indexOf("Accessibility exceptions"))).toContain("animation-delay: 0s !important;");
    expect(css).toContain(".dark .ms-logo-word-salary { fill: hsl(var(--link)); }");
  });

  it("아이콘 파일 이름은 그대로이고 크기가 맞다", () => {
    const png = (file: string) => { const b = readFileSync(file); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
    expect(png("public/icon-192.png")).toEqual([192, 192]);
    expect(png("public/icon-512.png")).toEqual([512, 512]);
    expect(png("public/icon-maskable-192.png")).toEqual([192, 192]);
    expect(png("public/icon-maskable-512.png")).toEqual([512, 512]);
    expect(png("public/apple-touch-icon.png")).toEqual([180, 180]);
    expect(png("public/logo-full.png")).toEqual([512, 512]);
    expect(png("public/og-default.png")).toEqual([1200, 630]);
    const ico = readFileSync("public/favicon.ico");
    expect(Array.from({ length: ico.readUInt16LE(4) }, (_, i) => ico.readUInt8(6 + 16 * i))).toEqual([16, 32, 48]);
  });
});

describe("첫 화면 로고 장식", () => {
  it("흐름 밖(절대 위치)이라 제목과 아래 광고를 밀지 않는다", () => {
    expect(css).toMatch(/\.ms-hero-mark \{ position: absolute; z-index: -1; display: none; pointer-events: none; \}/);
    const home = read("src/app/HomeClient.tsx");
    const at = home.indexOf("<HeroBrandMotion />");
    expect(at).toBeGreaterThan(home.indexOf('id="home-title"'));
    expect(at).toBeLessThan(home.indexOf("<HomeTopAd />"));
    expect(home.slice(at, home.indexOf("<HomeTopAd />"))).toContain("</section>");
    expect(home).toContain('<div className="relative isolate grid items-end');
    // 광고와 글자를 감싸는 칸에는 크기·투명도·잘림 효과를 두지 않는다
    const hero = home.slice(home.lastIndexOf("<section", at), at);
    const wrappers = [...hero.matchAll(/<(?:section|div) className="([^"]+)"/g)].slice(0, 3).map((m) => m[1]);
    expect(wrappers).toHaveLength(3);
    for (const cls of wrappers) expect(cls).not.toMatch(/transform|filter|backdrop|overflow-hidden|will-change|animate-/);
  });

  it("움직임 줄이기·데이터 절약을 지키고 한 번만 돈다", () => {
    expect(hero).toContain("prefers-reduced-motion: reduce");
    expect(hero).toContain("saveData");
    expect(hero).toContain('aria-hidden="true"');
    // 저절로 움직이는 시간은 5초 이하(WCAG 2.2.2), 81장 × 62ms 의 마지막 장(4,960ms)이 나온 뒤에 멈춘다
    const playMs = Number(hero.match(/const PLAY_MS = ([\d_]+);/)?.[1].replaceAll("_", ""));
    expect(playMs).toBeGreaterThanOrEqual(80 * 62);
    expect(playMs).toBeLessThanOrEqual(5000);
    expect(hero).not.toMatch(/googlesyndication|adsbygoogle|data-ad-/);
  });

  it("파일이 작다(정지 10KB, 움직임 110KB 이하)", () => {
    for (const [file, limit] of [["src/assets/brand/mark-still.webp", 10_000], ["src/assets/brand/mark-motion.avif", 110_000]] as const) {
      expect(existsSync(file)).toBe(true);
      expect(statSync(file).size).toBeLessThan(limit);
    }
  });
});
