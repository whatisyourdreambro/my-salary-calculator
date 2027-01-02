// 그림 표(src/lib/art/stills.ts)가 쓰는 ?art 가 붙은 그림 주소의 모양 — 까닭은 그 파일의 머리말에 있다.
declare module "*.avif?art" {
  const picture: { src: string; height: number; width: number };
  export default picture;
}
declare module "*.webp?art" {
  const picture: { src: string; height: number; width: number };
  export default picture;
}
