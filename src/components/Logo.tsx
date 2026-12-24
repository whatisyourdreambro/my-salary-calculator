// src/components/Logo.tsx
//
// 머니샐러리 로고 — 원화 기호(₩)를 뒤집은 M. 파란 둥근 타일 위에 흰 M 과 가로 두 줄(2026-12-25 새 로고).
// 같은 좌표를 scripts/brand/gen-brand-assets.mjs 가 파비콘·앱 아이콘·공유 그림에 쓴다. 한쪽만 바꾸지 말 것(brandMark.test.ts).
// SSR 친화 (정적 SVG 첫 렌더 → CSS 애니메이션). viewBox·타일 칸(28×28)·글자 자리는 종전과 같아 머리글 크기가 변하지 않는다.
// 2026-08-26 Phase 4: framer-motion → CSS 키프레임(globals.css .ms-logo-*) 전환 —
// Logo 는 Header 를 통해 전 페이지 셸에 실리므로 framer import 금지.

"use client";

import React, { useId } from "react";

interface LogoProps {
  className?: string;
  showText?: boolean;
  style?: React.CSSProperties;
}

export default function Logo({
  className = "h-8",
  showText = false,
  style,
}: LogoProps) {
  const viewBox = showText ? "0 0 180 36" : "0 0 32 32";
  // linearGradient id 인스턴스 고유화 — 한 페이지에 로고가 여러 개 렌더될 때
  // 중복 id 로 그라데이션 참조가 꼬이는 것 방지 (useId 의 ':' 는 url(#) 참조 안전하게 제거)
  const uid = useId().replace(/:/g, "");
  const iconGradId = `ms-icon-grad-${uid}`;
  const salaryGradId = `ms-salary-grad-${uid}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={viewBox}
      fill="none"
      className={`ms-logo ${className}`}
      preserveAspectRatio="xMinYMid meet"
      style={{ overflow: "visible", ...style }}
    >
      <defs>
        {/* M 아이콘 그라데이션 — 일렉트릭 블루 → 라이트 인디고 */}
        <linearGradient id={iconGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0145F2" />
          <stop offset="100%" stopColor="#2F62FF" />
        </linearGradient>
        {/* Salary 텍스트 그라데이션 — 일렉트릭 → 인디고 */}
        <linearGradient id={salaryGradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#0145F2" />
          <stop offset="100%" stopColor="#6366F1" />
        </linearGradient>
      </defs>

      {/* 파란 타일 + 흰 M + 원화 두 줄 — 줄은 처음 열릴 때 왼쪽에서 그려진다(globals.css .ms-logo-bar) */}
      <g className="ms-logo-icon">
        <rect
          x="0"
          y="2"
          width="28"
          height="28"
          rx="8"
          fill={`url(#${iconGradId})`}
          className="ms-logo-rect"
        />
        <g
          transform="translate(0 2)"
          fill="none"
          stroke="#ffffff"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M7.5 20.7V7.5L14 19L20.5 7.5V20.7" strokeWidth="2.7" className="ms-logo-path" />
          <path d="M4.4 12.1H23.6" strokeWidth="1.35" className="ms-logo-bar" />
          <path d="M4.4 15.6H23.6" strokeWidth="1.35" className="ms-logo-bar ms-logo-bar-2" />
        </g>
      </g>

      {showText && (
        <g transform="translate(36, 24)">
          {/* Money — 딥 네이비 단색. 호버 시 미세 lift */}
          <text
            x="0"
            fontFamily="var(--font-pretendard), -apple-system, sans-serif"
            fontWeight="900"
            fontSize="20"
            fill="#0A1829"
            letterSpacing="-0.04em"
            className="ms-logo-word ms-logo-word-money"
          >
            Money
          </text>
          {/* Salary — 그라데이션. 호버 시 미세 하강 (split 효과) */}
          <text
            x="68"
            fontFamily="var(--font-pretendard), -apple-system, sans-serif"
            fontWeight="600"
            fontSize="20"
            fill={`url(#${salaryGradId})`}
            letterSpacing="-0.02em"
            className="ms-logo-word ms-logo-word-salary"
          >
            Salary
          </text>
        </g>
      )}
    </svg>
  );
}
