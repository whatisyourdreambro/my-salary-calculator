"use client";

// 용어 카드의 공유 버튼 — 카드 본문은 서버 렌더링을 유지하고
// navigator.share가 필요한 이 버튼만 클라이언트 아일랜드로 분리.
// v2: alert() → 토스트, GA4 trackShare 계측 추가 (공유 코어와 UX 통일).
import { useEffect, useRef, useState } from "react";
import { Check, Share2 } from "lucide-react";
import { usePresence } from "@/hooks/usePresence";
import { trackShare } from "@/lib/analytics";
import { withUtm } from "@/lib/shareChannels";

export default function ShareTermButton({ title }: { title: string }) {
  const [toast, setToast] = useState<string | null>(null);
  const { shown, leaving } = usePresence(toast);

  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clearToastTimer = () => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
  };
  useEffect(() => clearToastTimer, []);

  const showToast = (msg: string) => {
    clearToastTimer(); // 연달아 눌러도 앞선 타이머가 새 안내를 일찍 지우지 않게
    setToast(msg);
    toastTimer.current = setTimeout(() => setToast(null), 2800);
  };

  const handleShare = async () => {
    const canShare = typeof navigator.share === "function";
    const url = withUtm(window.location.pathname, canShare ? "webshare" : "copy");
    if (canShare) {
      trackShare("webshare", "glossary_term");
      try {
        await navigator.share({
          title: `머니샐러리 용어사전: ${title}`,
          text: `${title}에 대해 알아보세요!`,
          url,
        });
      } catch {
        // 공유 시트 닫음 — 무시
      }
      return;
    }
    trackShare("copy", "glossary_term");
    try {
      await navigator.clipboard.writeText(url);
      showToast("🔗 링크가 복사됐어요!");
    } catch {
      showToast("복사에 실패했습니다.");
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleShare}
        // 손가락이 닿는 크기는 44px, 카드 안에서 차지하는 자리는 종전 그대로 32px
        className="-m-1.5 inline-flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-primary"
        aria-label={`${title} 공유하기`}
      >
        {toast?.startsWith("🔗") ? <Check data-ms-enter="pop" size={18} strokeWidth={3} aria-hidden="true" className="text-emerald-600" /> : <Share2 size={16} />}
      </button>
      {/* 용어 카드의 backdrop-blur 가 fixed 의 기준 상자가 되어 안내가 카드 아래쪽(휴대폰에서는 화면 밖)에
          떴다. 누른 버튼 바로 옆, 카드 위쪽에 띄운다 — 광고를 가리지 않는다. */}
      {shown && (
        <div
          role="status"
          aria-live="polite"
          data-leaving={leaving ? "" : undefined}
          className="share-toast absolute top-0 left-1/2 -translate-x-1/2 bg-navy text-white px-4 py-2 rounded-full text-sm font-bold shadow-xl z-20 whitespace-nowrap"
        >
          {shown}
        </div>
      )}
    </>
  );
}
