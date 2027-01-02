// 사이트 그림(입체 장난감)의 표를 폴더에서 다시 쓴다 — src/assets/art 에 파일을 더하거나 뺀 뒤에 한 번 돌린다.
//   node scripts/brand/gen-site-art.mjs
// 쓰는 것: src/lib/art/names.ts(이름), stills.ts(정지 그림 주소, 서버용), moves.ts(움직이는 그림 주소, 나중에 받는 조각).
// 파일 이름: <이름>-big.avif · <이름>.webp(머리 부분, 240px) / <이름>-s.avif · <이름>-s.webp(목록, 128px) / <이름>.avif(3초 움직임, 있는 것만).
// 그림을 만든 방법과 원본은 docs/site-art.md.
import { existsSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../..", import.meta.url));
const folder = path.join(root, "src/assets/art");
const names = readdirSync(folder).filter((file) => file.endsWith("-big.avif")).map((file) => file.slice(0, -"-big.avif".length)).sort();
const moving = names.filter((name) => existsSync(path.join(folder, `${name}.avif`)));
for (const name of names) for (const file of [`${name}.webp`, `${name}-s.avif`, `${name}-s.webp`]) if (!existsSync(path.join(folder, file))) throw new Error(`없는 파일: ${file}`);

/** 윈도에서는 다른 소스와 같은 줄 끝(CRLF)으로 쓴다 — 저장소에는 LF 로 들어간다 */
const write = (file, text) => writeFileSync(path.join(root, file), process.platform === "win32" ? text.replaceAll("\n", "\r\n") : text);
const made = "node scripts/brand/gen-site-art.mjs 가 쓴다 — 손으로 고치지 않는다";

const rows = [];
for (let line = "", i = 0; i < names.length; i++) {
  line += `${line ? " " : "  "}"${names[i]}",`;
  if (line.length > 124 || i === names.length - 1) { rows.push(line); line = ""; }
}
write("src/lib/art/names.ts", `// 사이트 그림(입체 장난감 모양)의 이름. 그림은 src/assets/art 에 있다 — Higgsfield 로 만든 우리 그림이다(2027-01-01, 목록과 만든 방법은 docs/site-art.md).
// ${made}
export const ART_NAMES = [
${rows.join("\n")}
] as const;

export type ArtName = (typeof ART_NAMES)[number];
`);

const id = (name) => name.replace(/-(\w)/g, (_, letter) => letter.toUpperCase());
write("src/lib/art/stills.ts", `// 정지 그림의 주소 — 서버에서 그리는 부품만 읽는다. 눌러서 바뀌는 부품(use client)은 이 표를 통째로 방문자에게 보내게 되므로,
// 서버가 만든 <Art /> 나 주소 몇 개(artUrls)를 넘겨받는다(src/lib/__tests__/siteArt.test.ts 가 지킨다).
// 큰 그림 240px(머리 부분), 작은 그림 128px(목록). 둘은 같은 자리에 같은 크기로 놓이게 잘랐다.
// ?art 를 떼지 않는다: Next 는 서버 부품이 가져온 그림 파일(이름이 .avif·.webp 로 끝나는 것)을 모두 방문자 스크립트에도 싣는다.
//   444개의 미리보기까지 320KB 가 쪽마다 실렸다(2027-01-02 실측). 물음표가 붙으면 그 대상이 아니고, 파일 주소는 그대로 해시 이름이다.
// ${made}
import type { ArtName } from "./names";
${names.map((n) => `import ${id(n)}BigAvif from "@/assets/art/${n}-big.avif?art";
import ${id(n)}Big from "@/assets/art/${n}.webp?art";
import ${id(n)}SmallAvif from "@/assets/art/${n}-s.avif?art";
import ${id(n)}Small from "@/assets/art/${n}-s.webp?art";`).join("\n")}

type Picture = { src: string } | string;
/** 빌드에서는 { src }, 시험에서는 주소 글자로 들어온다 */
const url = (picture: Picture) => (typeof picture === "string" ? picture : picture.src);
const pair = (avif: Picture, webp: Picture) => ({ avif: url(avif), webp: url(webp) });

export type ArtStill = { avif: string; webp: string };
export const ART_STILLS: Record<ArtName, { big: ArtStill; small: ArtStill }> = {
${names.map((n) => `  ${n}: { big: pair(${id(n)}BigAvif, ${id(n)}Big), small: pair(${id(n)}SmallAvif, ${id(n)}Small) },`).join("\n")}
};
`);

write("src/lib/art/moves.ts", `// 움직이는 그림(AVIF, 3초)의 주소. src/lib/motion/art.ts 만 읽는다 — 쪽이 다 열리고 한가해진 뒤에 받는 조각이라 첫 화면을 늦추지 않는다.
// ${made}
import type { ArtName } from "./names";

export const ART_MOVES: Partial<Record<ArtName, string>> = {
${moving.map((n) => `  ${n}: new URL("../../assets/art/${n}.avif", import.meta.url).toString(),`).join("\n")}
};
`);
console.log(`그림 ${names.length}개, 움직이는 것 ${moving.length}개`);
