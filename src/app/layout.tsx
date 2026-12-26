// src/app/layout.tsx

import type { Metadata, Viewport } from "next";
import LiveServices from "@/components/LiveServices";
import AdConnectionHints from "@/components/AdConnectionHints";
import { siteFontVariables } from "./fonts/siteFonts.generated";
import "./globals.css";
import { NextThemesProvider } from "@/app/providers";
import { HOME_META_DESCRIPTION, HOME_META_TITLE } from "@/lib/homeContent";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import JsonLd from "@/components/JsonLd";
import InstallPwaBanner from "@/components/InstallPwaBanner";
import RegisterServiceWorker from "@/components/RegisterServiceWorker";
import WebVitals from "@/components/WebVitals";
import NotFoundAdPause from "@/components/NotFoundAdPause";
import InternalLinkTracker from "@/components/InternalLinkTracker";
import KakaoScript from "@/components/KakaoScript";
import CopyAttribution from "@/components/CopyAttribution";
import CalcFunnelTracker from "@/components/CalcFunnelTracker";
import NavTypeTracker from "@/components/NavTypeTracker";
import AutoAdsSeenTracker from "@/components/AutoAdsSeenTracker";
import MotionRuntime from "@/components/motion/MotionRuntime";
import SkipToContent from "@/components/SkipToContent";
import { organizationLd, webSiteLd } from "@/lib/structuredData";
import { RSS_FEED_ALTERNATES } from "@/lib/seo";

// 기본 OG 카드 — 종전 /opengraph-image 엣지 렌더 결과를 1회 저장한 정적 파일(1200×630).
// 2026-12-25 새 로고 그림으로 교체(연도 문구 없음). 파일 이름은 그대로 두었다 — SNS 스크래퍼는 URL 단위로 캐시하므로
// 그림을 바꾼 게시 뒤에는 카카오 공유 미리보기 캐시만 홈 주소로 비운다.
const OG_DEFAULT_IMAGE = "https://www.moneysalary.com/og-default.png";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#EDF1F5" },
    { media: "(prefers-color-scheme: dark)", color: "#0A1829" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL("https://www.moneysalary.com"),
  title: {
    default: HOME_META_TITLE,
    template: "%s | 머니샐러리",
  },
  // Keep the same task and model limits in search and social descriptions.
  description: HOME_META_DESCRIPTION,
  keywords: [
    "연봉 계산기",
    "실수령액 계산기",
    "2026 연봉 계산기",
    "세후 월급 계산기",
    "연봉 실수령액",
    "4대보험 계산기",
    "국민연금 계산",
    "건강보험 계산",
    "소득세 계산기",
    "연봉 3000 실수령액",
    "연봉 5000 실수령액",
    "연봉 1억 실수령액",
    "연말정산 계산기",
    "퇴직금 계산기",
    "FIRE 계산기",
  ].join(", "),
  // 2026-09-23 CPU 한도(1102) 대응: /icon·/apple-icon·/opengraph-image 엣지 생성 라우트를
  // public/ 정적 파일로 교체. 매 요청 satori 렌더가 Worker CPU 10ms 한도를 넘겨 503(1102)·
  // 빈 파비콘을 내던 최고 빈도 경로였다. 정적 파일은 _routes.json exclude 로 Worker 를 우회한다.
  // 구 URL(/icon·/apple-icon·/opengraph-image)은 next.config redirects() 가 308 로 연결.
  // 2026-09-26 NAVER-01: 네이버 모바일·통합검색 파비콘이 파란 사각형+흰 네모(구 /icon 의 ₩ 글리프 누락)로
  // 굳어 있었다. 네이버 파비콘 가이드(searchadvisor.naver.com/guide/markup-favicon)는 href 절대 경로 필수,
  // 우선순위 shortcut icon > icon > /favicon.ico > apple-touch-icon — 그래서 shortcut icon 을 절대 URL 로 한 개
  // 두고 icon·apple 도 절대 URL 로 바꾼다. favicon.ico 주소는 바꾸지 않는다(네이버: 파비콘 URL 을 자주 바꾸지 말 것).
  // favicon.svg·apple-touch-icon.png 의 ?v= 는 새 로고(2026-12-25)용 — 종전 응답이 1년 불변이라 이미 저장한 브라우저는
  // 같은 주소로는 옛 그림을 계속 쓴다. 그림을 다시 바꿀 때만 날짜를 올린다.
  icons: {
    // Local QA must not fetch canonical icons; ordinary visitor URLs stay absolute.
    shortcut: [{ url: process.env.MSY_QA_MODE === "1" ? "/favicon.ico" : "https://www.moneysalary.com/favicon.ico" }],
    icon: [
      { url: process.env.MSY_QA_MODE === "1" ? "/favicon.ico" : "https://www.moneysalary.com/favicon.ico", sizes: "any" },
      { url: process.env.MSY_QA_MODE === "1" ? "/favicon.svg" : "https://www.moneysalary.com/favicon.svg?v=20261225", type: "image/svg+xml" },
    ],
    // 아이폰 홈 화면은 투명 모서리를 검게 칠한다 → 모서리까지 파란 180×180 파일을 가리킨다(2026-12-25).
    apple: [{ url: process.env.MSY_QA_MODE === "1" ? "/apple-touch-icon.png" : "https://www.moneysalary.com/apple-touch-icon.png?v=20261225", sizes: "180x180", type: "image/png" }],
  },
  // src/app/manifest.json(매 요청 Worker 경유) → public/manifest.webmanifest 정적
  // 서빙 전환(2026-08-10, 요청 한도 대응). _routes.json 에서 Worker 우회 처리.
  manifest: "/manifest.webmanifest",
  authors: [{ name: "머니샐러리", url: "https://www.moneysalary.com" }],
  creator: "머니샐러리",
  publisher: "머니샐러리",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    url: "https://www.moneysalary.com",
    siteName: "머니샐러리",
    title: HOME_META_TITLE,
    description: HOME_META_DESCRIPTION,
    // 종전 src/app/opengraph-image.tsx(파일 규약, 엣지 렌더)가 주던 기본 og:image 를 정적 PNG 로.
    // 자체 openGraph.images 를 선언한 페이지(buildPageMetadata → /api/og)는 이 값을 덮어쓴다.
    images: [
      {
        url: OG_DEFAULT_IMAGE,
        width: 1200,
        height: 630,
        alt: "머니샐러리 - 연봉 실수령액 계산기",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_META_TITLE,
    description: HOME_META_DESCRIPTION,
    images: [OG_DEFAULT_IMAGE],
  },
  // canonical/hreflang은 홈 전용 값이라 src/app/page.tsx로 이동(2026-07-06) —
  // layout에 두면 alternates 미정의 페이지 전부가 "canonical: 홈"을 상속하는 사고 위험.
  // RSS 자동발견 링크만 전역 유지. alternates를 자체 정의한 페이지에는 미상속이므로
  // buildPageMetadata(src/lib/seo.ts)가 같은 상수를 다시 넣는다(2026-09-05).
  alternates: {
    types: RSS_FEED_ALTERNATES,
  },
  verification: {
    google: "1yqyEwZxIAcqg8XFd2AjmAfEEJ4R9Es3tuqaQKerI1A",
    other: {
      "naver-site-verification": "34115e50f205aed3725f94e2400aaddef8c1b691",
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" suppressHydrationWarning className={siteFontVariables}>
      <head>
        <AdConnectionHints />
        <JsonLd data={[organizationLd(), webSiteLd()]} />
      </head>
      <body className="antialiased bg-canvas text-navy dark:bg-canvas-950 dark:text-canvas-50">
        <SkipToContent />
        <NextThemesProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={true}
          disableTransitionOnChange
        >
          {/* AutoBreadcrumb 전역 주입은 2026-07-06 감사에서 제거 — 페이지 자체
              breadcrumbLd와 잎 이름이 다른 BreadcrumbList가 1,443쪽에 2중 주입돼
              구글이 영문 슬러그 잎("bmi quick" 류)을 임의 선택하는 문제.
              ("중복 OK"였던 기존 주석은 이름 충돌 시 성립하지 않음) */}
          <div className="flex flex-col min-h-screen">
            <Header />
            <main id="main-content" className="flex-grow w-full">
              {children}
            </main>
            <Footer />
          </div>
          <InstallPwaBanner />
          <RegisterServiceWorker />
        </NextThemesProvider>

        {/* 실사용자 Core Web Vitals → GA4 (속도 개선 효과 측정) */}
        <WebVitals />

        {/* 404 화면 광고 요청 보류/해제 — 루트에서 마운트해야 Edge 라우트 매니페스트에 포함된다 (2026-09-11) */}
        <NotFoundAdPause />

        {/* 서버 컴포넌트 링크 모듈([data-msy-module]) 클릭 → guide_cta_click(position=모듈) 위임 계측 */}
        <InternalLinkTracker />
        {/* Version 2 calculation scopes share one page-visit boundary across all routes. */}
        <CalcFunnelTracker />
        {/* nav_type must be initialized before LiveServices queues the first page_view. */}
        <NavTypeTracker />
        {/* 착지 뷰 자동광고 자리·요청·채움 관측 → GA4 autoads_seen 1회(읽기 전용·무렌더, DOM 노드 0개) */}
        <AutoAdsSeenTracker />
        {/* 카드·줄·막대·숫자의 움직임, 누름 반응, 접힌 칸, 다음 쪽 진행 줄 — 한가할 때 받는 무렌더 엔진(DOM 노드 0개, 광고는 움직이지 않는다) */}
        <MotionRuntime />

        {/* 본문 100자+ 복사 시 출처 링크 자동 첨부 (펌글 → 자연 유입) */}
        <CopyAttribution />

        {/* The client gate runs before any advertising/analytics loader exists. */}
        <LiveServices />

        {/* Kakao 공유 SDK — NEXT_PUBLIC_KAKAO_JS_KEY 있을 때만 로드 (없으면 null) */}
        <KakaoScript />
      </body>
    </html>
  );
}
