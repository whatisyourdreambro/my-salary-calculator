// 짧은 가이드 보강(2026-12) — 글마다 쓸 만한 길이인지, 출처가 있는지, 새해에 틀려질 말이 없는지, 태그와 링크가 성한지 지킨다.
import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { koGuides } from "@/lib/guidesContent";
import { guideSupplements202612 } from "@/lib/guides/supplements-2026-12";

const entries = Object.entries(guideSupplements202612);
const text = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/&[a-z]+;/g, " ").replace(/\s+/g, " ").trim();
const VOID = new Set(["br", "hr", "wbr"]);

function unbalanced(html: string): string | null {
  const stack: string[] = [];
  for (const m of html.matchAll(/<(\/?)([a-z][a-z0-9]*)\b[^>]*>/g)) {
    if (VOID.has(m[2])) continue;
    if (!m[1]) stack.push(m[2]);
    else if (stack.pop() !== m[2]) return `닫는 </${m[2]}> 짝이 맞지 않음`;
  }
  return stack.length ? `닫히지 않은 <${stack.join(">, <")}>` : null;
}

function internalRouteExists(href: string): boolean {
  const path = href.split(/[?#]/)[0];
  const guide = path.match(/^\/guides\/([a-z0-9-]+)$/)?.[1];
  if (guide) return koGuides.some((g) => g.slug === guide);
  return existsSync(`src/app${path}/page.tsx`);
}

describe("짧은 가이드 보강 2026-12", () => {
  it("모든 슬러그가 실제 한국어 글이다", () => {
    const slugs = new Set(koGuides.map((g) => g.slug));
    expect(entries.map(([slug]) => slug).filter((slug) => !slugs.has(slug))).toEqual([]);
  });

  it.each(entries)("%s", (_slug, html) => {
    const plain = text(html);
    expect(plain.length).toBeGreaterThanOrEqual(700);
    expect(plain.length).toBeLessThanOrEqual(2_600);
    expect(unbalanced(html)).toBeNull();
    expect(html).toMatch(/<h2>/);
    expect(html).not.toMatch(/<(script|iframe|img|style|h1)\b|\son[a-z]+=|style=/i);
    // 공식 출처 링크 하나 이상
    expect(html).toMatch(/출처[^<]*(<[^>]+>[^<]*)*<a href="https:\/\/[^"]+" target="_blank" rel="noopener noreferrer">/);
    // 해가 바뀌면 틀려지는 말을 쓰지 않는다
    expect(plain).not.toMatch(/올해|내년|작년|이번 달|(?<!달의 )다음 달|최근 개정|곧 시행/);
    for (const [, href] of html.matchAll(/<a href="(\/[^"]*)"/g)) expect(internalRouteExists(href), href).toBe(true);
    // 표는 휴대폰에서 옆으로 밀리지 않게 세 칸까지
    for (const [row] of html.matchAll(/<tr>[\s\S]*?<\/tr>/g)) expect((row.match(/<t[hd]\b/g) ?? []).length).toBeLessThanOrEqual(3);
  });

  it("같은 문장을 여러 글에 되풀이하지 않는다", () => {
    const seen = new Map<string, string>();
    const repeated: string[] = [];
    for (const [slug, html] of entries) {
      for (const [, p] of html.matchAll(/<(?:p|li|td)>([\s\S]*?)<\/(?:p|li|td)>/g)) {
        const s = text(p);
        if (s.length < 60 || s.startsWith("출처")) continue;
        if (seen.has(s)) repeated.push(`${seen.get(s)} = ${slug}: ${s.slice(0, 40)}`);
        else seen.set(s, slug);
      }
    }
    expect(repeated).toEqual([]);
  });
});
