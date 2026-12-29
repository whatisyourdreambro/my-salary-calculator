import type { Metadata } from "next";
import Link from "@/components/AppLink";

// 404 전용 메타 (2026-09-25 B1) — 종전에는 metadata 가 없어 루트 layout 의 홈 <title> 과
// robots 'index, follow' 를 그대로 물려받아, Next 가 자동 주입하는 noindex 와 상충하는 robots 메타가 둘 나갔다.
// robots 는 최상위 키 단위로 덮어써져 layout 의 googleBot 'index, follow' 도 함께 빠진다.
// 정적 객체만 둔다 — 여기서 클라이언트 컴포넌트를 import 하면 Edge 라우트 매니페스트에서 빠져 500(2026-09-11).
export const metadata: Metadata = {
  title: { absolute: "페이지를 찾을 수 없습니다 | 머니샐러리" },
  robots: { index: false, follow: true },
};

// 그림은 글자 하나로 적는다 — 이 파일의 내용은 찾지 못한 쪽의 대비로 모든 쪽의 HTML 에 함께 실린다. 선 그림 아홉 개를 그리던 때에는
// 쪽마다 2.6KB(gzip)를 더 실었다(2026-12-28).
const SUGGESTED_LINKS = [
  { href: "/", label: "연봉 계산기", icon: "🧮", description: "세후 실수령액 즉시 계산" },
  { href: "/calc", label: "계산기 모음", icon: "🗂️", description: "세금·대출·투자·부동산" },
  { href: "/guides", label: "금융 가이드", icon: "📖", description: "직장인 절세·재테크" },
  { href: "/salary-db", label: "회사별 연봉", icon: "🏢", description: "회사 이름으로 연봉 찾기" },
  { href: "/calc/january-bonus", label: "13월의 월급", icon: "🎁", description: "연말정산 환급 미리보기" },
  { href: "/calc/year-end-bonus", label: "성과급 세금", icon: "🧾", description: "직급별 보너스 실수령액" },
  { href: "/tools/finance/severance", label: "퇴직금 계산", icon: "💼", description: "환산급여 방식 예상 세액" },
  // 11~2월 성과급 성수기 대표 착지 — 종전 /fire-calculator 자리(2026-11-15). 카드 수 8개 그대로(404 는 광고 요청 보류 화면)
  { href: "/calc/samsung-bonus", label: "삼성전자 성과급", icon: "🏆", description: "OPI·TAI 세후 계산" },
];

export default function NotFound() {
  return (
    <main data-page-state="not-found" className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20 sm:pt-20 sm:pb-28 text-center bg-canvas dark:bg-canvas-950 min-h-[80vh]">
      {/* 404 화면에는 광고 요청을 보류한다 — Google 게시자 정책 '콘텐츠 없는 화면·알림/내비게이션 목적 화면' 광고 금지.
          인라인 스크립트가 layout 의 afterInteractive 로더보다 먼저 실행돼 자동광고·수동 유닛 요청을 모두 보류하고,
          루트 layout 의 NotFoundAdPause 가 data-page-state 마커를 보고 SPA 이탈 시 보류를 해제한다(여기서 클라이언트
          컴포넌트를 직접 import 하면 Edge 라우트 매니페스트에서 빠져 500 — 2026-09-11). 슬롯·ID·광고 코드는 변경하지 않는다. */}
      <script dangerouslySetInnerHTML={{ __html: "(window.adsbygoogle=window.adsbygoogle||[]).pauseAdRequests=1;" }} />
      {/* 빈 월급봉투 그림이 들어올 자리(글이 아닌 그림이라 스크립트가 있을 때만) — 채우는 것은 아래 찾기 자리와 같은 조각이다.
          이 파일의 내용은 모든 쪽의 HTML 에 함께 실린다(찾지 못한 쪽의 대비). 그림을 여기에 그리면 2,600쪽이 저마다 1KB 를 더 싣는다 */}
      <div data-missing-scene="" aria-hidden="true" className="mx-auto mb-5 h-44 w-[260px] max-w-full" />
      <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-navy dark:text-canvas-50">
        페이지를 찾을 수 없습니다
      </h1>
      <p className="mt-4 text-base sm:text-lg leading-7 text-muted-blue dark:text-canvas-300 max-w-xl mx-auto">
        요청하신 페이지가 존재하지 않거나, 주소가 변경되었습니다.{" "}
        <br className="hidden sm:block" />
        아래 인기 계산기에서 원하시는 도구를 찾아보세요.
      </p>

      {/* 주소와 비슷한 쪽 셋과 찾기 단추가 들어올 자리 — 채우는 것은 Header 의 MissingPageHelp. 찾는 동안 회색 줄 셋이 같은 높이로 자리를 지킨다 */}
      <div data-missing-page="" className="mx-auto mt-8 max-w-xl">
        <div data-missing-wait="" aria-hidden="true">
          <div className="skeleton-shimmer mx-auto mb-2 h-5 w-44 rounded-md" />
          {[0, 1, 2].map((n) => <div key={n} className="skeleton-shimmer mb-2 h-16 rounded-2xl" />)}
          <div className="skeleton-shimmer h-12 rounded-xl" />
        </div>
      </div>
      <noscript><style dangerouslySetInnerHTML={{ __html: "[data-missing-page],[data-missing-scene]{display:none}" }} /></noscript>

      <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-3 max-w-3xl mx-auto">
        {SUGGESTED_LINKS.map(({ href, label, icon, description }) => (
          <Link key={href} href={href} className="flex flex-col items-center rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary">
            <span aria-hidden="true" className="text-3xl leading-10">{icon}</span>
            <b className="mt-3 text-sm text-foreground">{label}</b>
            <small className="mt-2 text-xs text-muted-foreground">{description}</small>
          </Link>
        ))}
      </div>

      <Link
        href="/"
        className="mt-12 inline-flex items-center px-6 py-3 bg-electric text-white rounded-xl font-bold hover:bg-blue-600 transition-colors"
      >
        홈으로 돌아가기
      </Link>
    </main>
  );
}
