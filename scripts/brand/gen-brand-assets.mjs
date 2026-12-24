// 머니샐러리 로고·아이콘·기본 공유 그림을 한 도형에서 다시 만드는 도구(수동 실행, 빌드와 무관).
// 실행: node scripts/brand/gen-brand-assets.mjs            (public/ 에 씀)
//       node scripts/brand/gen-brand-assets.mjs --out <폴더> (미리보기)
// 도형: 원화 기호(₩)를 뒤집으면 머니의 M 이 된다 — 흰 M + 가로 두 줄, 파란 둥근 타일.
// 같은 좌표를 src/components/Logo.tsx 가 인라인 SVG 로 쓴다. 한쪽을 바꾸면 다른 쪽도 바꾼다(brandMark.test.ts 가 확인).
// 파일 이름과 주소는 바꾸지 않는다 — 네이버는 파비콘 주소를 자주 바꾸지 말라고 안내한다.
// 그림이 달라진 채 다시 만들었다면 함께 할 일(이름이 같아 CDN 과 휴대폰에 옛 그림이 남는다):
//   ① public/manifest.webmanifest · manifest.en.webmanifest 의 아이콘 주소 ?v= 숫자를 올린다.
//   ② 게시한 뒤 public/ 의 아이콘·로고·og-default.png 주소만 골라 Cloudflare 캐시를 비운다(전체 비우기 아님).
//   ③ 공유 카드에 박힌 로고도 다시 그린다: scripts/build-pages-og-atlas.py(brand_mark 좌표를 먼저 맞춤) → build-pages-og-strips.py, 둘 다 --templates-only.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..", "..");
const outFlag = process.argv.indexOf("--out");
if (outFlag > 0 && !process.argv[outFlag + 1]) throw new Error("--out 뒤에 폴더를 적어야 합니다.");
const OUT = outFlag > 0 ? path.resolve(process.argv[outFlag + 1]) : path.join(ROOT, "public");
fs.mkdirSync(OUT, { recursive: true });

const MARK = {
  letter: "M7.5 20.7V7.5L14 19L20.5 7.5V20.7",
  letterWidth: 2.7,
  bars: "M4.4 12.1H23.6M4.4 15.6H23.6",
  barWidth: 1.35,
};
// 16px 에서는 두 줄이 뭉개져 글자만 굵게 쓴다.
const SMALL = { letter: "M7 21.2V7.2L14 17.6L21 7.2V21.2", letterWidth: 3.5 };
const BLUE = ["#0145F2", "#2F62FF"];

const stroke = (d, w) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const gradient = (id) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${BLUE[0]}"/><stop offset="1" stop-color="${BLUE[1]}"/></linearGradient>`;
const markPaths = stroke(MARK.letter, MARK.letterWidth) + stroke(MARK.bars, MARK.barWidth);
const smallPaths = stroke(SMALL.letter, SMALL.letterWidth);

/** 28 격자 타일. radius 0 = 꽉 찬 정사각형(마스크·애플), scale = 글자 크기 배율 */
function tile({ radius = 8, scale = 1, paths = markPaths } = {}) {
  const t = scale === 1 ? paths : `<g transform="translate(14 14) scale(${scale}) translate(-14 -14)">${paths}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 28 28"><defs>${gradient("g")}</defs><rect width="28" height="28" rx="${radius}" fill="url(#g)"/>${t}</svg>`;
}
const png = (svg, size) => sharp(Buffer.from(svg), { density: Math.min(2400, Math.ceil((72 * size) / 28) * 2) }).resize(size, size).png({ compressionLevel: 9, palette: false });

/** PNG 를 그대로 담는 ICO */
function ico(images) {
  const head = Buffer.alloc(6 + 16 * images.length);
  head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(images.length, 4);
  let offset = head.length;
  images.forEach(({ size, data }, i) => {
    const at = 6 + 16 * i;
    head.writeUInt8(size === 256 ? 0 : size, at); head.writeUInt8(size === 256 ? 0 : size, at + 1);
    head.writeUInt8(0, at + 2); head.writeUInt8(0, at + 3);
    head.writeUInt16LE(1, at + 4); head.writeUInt16LE(32, at + 6);
    head.writeUInt32LE(data.length, at + 8); head.writeUInt32LE(offset, at + 12);
    offset += data.length;
  });
  return Buffer.concat([head, ...images.map((i) => i.data)]);
}

const outlines = JSON.parse(execFileSync(process.env.PYTHON || "python", [path.join(HERE, "text-outline.py")], {
  input: JSON.stringify({
    money: { text: "Money", wght: 900, size: 20, tracking: -0.04 },
    salary: { text: "Salary", wght: 600, size: 20, tracking: -0.02 },
    ogBrand: { text: "머니샐러리", wght: 700, size: 38, tracking: -0.02 },
    ogTitle1: { text: "연봉 실수령액 계산기", wght: 800, size: 92, tracking: -0.035 },
    ogSub: { text: "세후 월급 · 4대보험 · 연말정산 · 성과급", wght: 600, size: 38, tracking: -0.02 },
    ogUrl: { text: "moneysalary.com", wght: 600, size: 30, tracking: 0 },
  }),
  encoding: "utf8",
  maxBuffer: 1 << 24,
}));

const write = (name, data) => { fs.writeFileSync(path.join(OUT, name), data); console.log(name.padEnd(34), Buffer.byteLength(data)); };

// 1) 아이콘
write("favicon.svg", tile() + "\n");
write("icon-192.png", await png(tile(), 192).toBuffer());
write("icon-512.png", await png(tile(), 512).toBuffer());
write("icon-maskable-192.png", await png(tile({ radius: 0, scale: 0.78 }), 192).toBuffer());
write("icon-maskable-512.png", await png(tile({ radius: 0, scale: 0.78 }), 512).toBuffer());
const apple = await png(tile({ radius: 0, scale: 0.92 }), 180).removeAlpha().toBuffer();
write("apple-touch-icon.png", apple);
write("apple-touch-icon-precomposed.png", apple);
write("favicon.ico", ico([
  { size: 16, data: await png(tile({ radius: 7, paths: smallPaths }), 16).toBuffer() },
  { size: 32, data: await png(tile({ radius: 7.5 }), 32).toBuffer() },
  { size: 48, data: await png(tile(), 48).toBuffer() },
]));

// 2) 가로 로고(글자는 외곽선 — 글꼴 없이 어디서나 같은 모양)
const wordmark = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="${outlines.money.d}" fill="#0A1829"/><path transform="translate(${outlines.money.width + 0.6} 0)" d="${outlines.salary.d}" fill="url(#s)"/></g>`;
const wordWidth = outlines.money.width + 0.6 + outlines.salary.width;
const salaryGradient = `<linearGradient id="s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0145F2"/><stop offset="1" stop-color="#4F46E5"/></linearGradient>`;
const lockupW = Math.ceil(36 + wordWidth + 2);
write("logo.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="${lockupW * 2}" height="72" viewBox="0 0 ${lockupW} 36" role="img" aria-label="MoneySalary"><defs>${gradient("g")}${salaryGradient}</defs><g transform="translate(0 4)"><rect width="28" height="28" rx="8" fill="url(#g)"/>${markPaths}</g>${wordmark(36, 25)}</svg>\n`);

// 3) 검색엔진용 정사각 로고(흰 바탕)
{
  const s = 3.05, w = wordWidth * s;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs>${gradient("g")}${salaryGradient}</defs><rect width="512" height="512" fill="#fff"/><g transform="translate(136 78) scale(${240 / 28})"><rect width="28" height="28" rx="8" fill="url(#g)"/>${markPaths}</g>${wordmark((512 - w) / 2, 414, s)}</svg>`;
  write("logo-full.png", await sharp(Buffer.from(svg), { density: 144 }).resize(512, 512).removeAlpha().png({ compressionLevel: 9 }).toBuffer());
}

// 4) 기본 공유 그림 1200x630 — 해가 바뀌어도 맞도록 연도를 넣지 않는다
{
  const { ogBrand, ogTitle1, ogSub, ogUrl } = outlines;
  const line = (o, x, y, extra = "") => `<path transform="translate(${x} ${y})" d="${o.d}" fill="#fff" ${extra}/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0145F2"/><stop offset="1" stop-color="#0A2FA8"/></linearGradient></defs>
<rect width="1200" height="630" fill="url(#bg)"/>
<g fill="none" stroke="#fff" stroke-opacity=".07" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round" transform="translate(735 70) scale(20)"><path d="${MARK.letter}"/><path d="${MARK.bars}" stroke-width="1.35"/></g>
<g transform="translate(92 96) scale(2.72)"><rect width="28" height="28" rx="8" fill="#fff"/><g fill="none" stroke="#0145F2" stroke-linecap="round" stroke-linejoin="round"><path d="${MARK.letter}" stroke-width="${MARK.letterWidth}"/><path d="${MARK.bars}" stroke-width="${MARK.barWidth}"/></g></g>
${line(ogBrand, 190, 148)}
${line(ogTitle1, 90, 338)}
${line(ogSub, 92, 418, 'fill-opacity=".9"')}
${line(ogUrl, 92, 540, 'fill-opacity=".72"')}
</svg>`;
  write("og-default.png", await sharp(Buffer.from(svg), { density: 144 }).resize(1200, 630).removeAlpha().png({ compressionLevel: 9 }).toBuffer());
}
