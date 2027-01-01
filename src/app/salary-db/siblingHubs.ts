import type { ArtName } from "@/lib/art/names";

// 회사 DB 인덱스의 형제 허브 — 회사 검색 후 다른 차원(직업/산업/지역)으로
// 한 번 더 분기해 트래픽 엔진 간 PageRank를 양방향으로 흘려보낸다.
// 아래 글은 360px 휴대폰의 반 폭 칸(65px)에 다 들어가는 길이로 — 종전에는 "공시 평균 TOP 1…"처럼 잘렸다(2026-12-28)
export const SIBLING_HUBS: Array<{ href: string; label: string; sub: string; art: ArtName }> = [
 { href: "/salary-db/ranking", label: "대기업 연봉 순위", sub: "평균 1~100위", art: "podium" },
 // 상장사 공시 lite 허브 (2026-08-23 신설) — DB 미등재 상장사 공시 연봉 진입로
 { href: "/salary-db/listed", label: "공시기업 공시 연봉", sub: "DART 공시", art: "chart" },
 { href: "/public-institutions", label: "공기업·공공기관 연봉", sub: "521곳 초봉", art: "gov" },
 { href: "/job", label: "직업별 연봉", sub: "평균과 초봉", art: "hardhat" },
 { href: "/industry", label: "산업별 연봉", sub: "업종 순위", art: "factory" },
 { href: "/region", label: "지역별 연봉", sub: "17개 시도", art: "map" },
 { href: "/salary-db/compare/naver-vs-kakao", label: "회사 비교", sub: "네이버·카카오", art: "scales" },
 // 유입 #2(회사 검색) → 수익 #3(홈 계산기)로 가는 유일한 상단 동선
 { href: "/", label: "연봉 실수령액 계산기", sub: "세후 월급", art: "envelope" },
];
