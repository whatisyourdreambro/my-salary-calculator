import type { Metadata } from "next";
import Link from "@/components/AppLink";
import { Home, Trophy, Calculator, BookOpen, Building2, Receipt, Briefcase, Gift } from "lucide-react";

// 404 전용 메타 (2026-09-25 B1) — 종전에는 metadata 가 없어 루트 layout 의 홈 <title> 과
// robots 'index, follow' 를 그대로 물려받아, Next 가 자동 주입하는 noindex 와 상충하는 robots 메타가 둘 나갔다.
// robots 는 최상위 키 단위로 덮어써져 layout 의 googleBot 'index, follow' 도 함께 빠진다.
// 정적 객체만 둔다 — 여기서 클라이언트 컴포넌트를 import 하면 Edge 라우트 매니페스트에서 빠져 500(2026-09-11).
export const metadata: Metadata = {
  title: { absolute: "페이지를 찾을 수 없습니다 | 머니샐러리" },
  robots: { index: false, follow: true },
};

const SUGGESTED_LINKS = [
  { href: "/", label: "연봉 계산기", icon: Home, description: "세후 실수령액 즉시 계산" },
  { href: "/calc", label: "계산기 모음", icon: Calculator, description: "세금·대출·투자·부동산" },
  { href: "/guides", label: "금융 가이드", icon: BookOpen, description: "직장인 절세·재테크" },
  { href: "/salary-db", label: "회사별 연봉", icon: Building2, description: "회사 이름으로 연봉 찾기" },
  { href: "/calc/january-bonus", label: "13월의 월급", icon: Gift, description: "연말정산 환급 미리보기" },
  { href: "/calc/year-end-bonus", label: "성과급 세금", icon: Receipt, description: "직급별 보너스 실수령액" },
  { href: "/tools/finance/severance", label: "퇴직금 계산", icon: Briefcase, description: "환산급여 방식 예상 세액" },
  // 11~2월 성과급 성수기 대표 착지 — 종전 /fire-calculator 자리(2026-11-15). 카드 수 8개 그대로(404 는 광고 요청 보류 화면)
  { href: "/calc/samsung-bonus", label: "삼성전자 성과급", icon: Trophy, description: "OPI·TAI 세후 계산" },
];

export default function NotFound() {
  return (
    <main data-page-state="not-found" className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 text-center bg-canvas dark:bg-canvas-950 min-h-[80vh]">
      {/* 404 화면에는 광고 요청을 보류한다 — Google 게시자 정책 '콘텐츠 없는 화면·알림/내비게이션 목적 화면' 광고 금지.
          인라인 스크립트가 layout 의 afterInteractive 로더보다 먼저 실행돼 자동광고·수동 유닛 요청을 모두 보류하고,
          루트 layout 의 NotFoundAdPause 가 data-page-state 마커를 보고 SPA 이탈 시 보류를 해제한다(여기서 클라이언트
          컴포넌트를 직접 import 하면 Edge 라우트 매니페스트에서 빠져 500 — 2026-09-11). 슬롯·ID·광고 코드는 변경하지 않는다. */}
      <script dangerouslySetInnerHTML={{ __html: "(window.adsbygoogle=window.adsbygoogle||[]).pauseAdRequests=1;" }} />
      <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-electric-10 mb-6">
        <span className="text-4xl font-black text-electric">404</span>
      </div>
      <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-navy dark:text-canvas-50">
        페이지를 찾을 수 없습니다
      </h1>
      <p className="mt-4 text-base sm:text-lg leading-7 text-muted-blue dark:text-canvas-300 max-w-xl mx-auto">
        요청하신 페이지가 존재하지 않거나, 주소가 변경되었습니다.{" "}
        <br className="hidden sm:block" />
        아래 인기 계산기에서 원하시는 도구를 찾아보세요.
      </p>

      <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-3 max-w-3xl mx-auto">
        {SUGGESTED_LINKS.map(({ href, label, icon: Icon, description }) => (
          <Link
            key={href}
            href={href}
            className="group flex flex-col items-center gap-2 p-4 rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-800 hover:border-electric hover:bg-electric-5 transition-all"
          >
            <div className="w-10 h-10 rounded-xl bg-canvas dark:bg-canvas-800 flex items-center justify-center group-hover:bg-electric-10 transition-colors">
              <Icon className="w-5 h-5 text-electric" />
            </div>
            <p className="text-sm font-bold text-navy dark:text-canvas-50 mt-1">{label}</p>
            <p className="text-xs text-faint-blue">{description}</p>
          </Link>
        ))}
      </div>

      <Link
        href="/"
        className="mt-12 inline-flex items-center gap-2 px-6 py-3 bg-electric text-white rounded-xl font-bold hover:bg-blue-600 transition-colors"
      >
        <Home className="w-4 h-4" />
        홈으로 돌아가기
      </Link>
    </main>
  );
}
