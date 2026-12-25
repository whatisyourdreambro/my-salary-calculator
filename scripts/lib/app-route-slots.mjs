// Next.js 병렬 라우트 폴더(@이름) 판별 — src/app 을 돌며 폴더를 주소로 바꾸는 스크립트·시험이 함께 쓴다.
// src/app/guides/@below/page.tsx 같은 파일은 주소가 아니라 layout 이 받는 조각이다(2026-12-25 WP-08·09).

/** 폴더 이름 하나가 병렬 라우트인가 */
export const isRouteSlotDir = (name) => name.startsWith("@");

/** 파일·폴더 경로에 병렬 라우트 폴더가 끼어 있는가 (윈도·리눅스 구분자 모두) */
export const isInRouteSlot = (file) => String(file).split(/[\\/]/).some(isRouteSlotDir);
