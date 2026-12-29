"use client";

// 아래에서 올라오는 입력 칸(비과세액 설정). 2026-12-27: framer-motion 을 빼고 CSS 로 오르내린다(BottomSheet.css .ms-sheet) —
// 닫을 때 내려가는 모습은 종전 코드에서는 한 번도 보이지 않았다(자리 정보를 지우며 곧바로 사라졌다).
// 앵커 광고 자리를 피하는 규칙(observeBottomSheetSpace)과 초점 가두기(activateModalFocus)는 그대로다.
import { useEffect, useId, useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import { observeBottomSheetSpace, type BottomSheetSpace } from "@/lib/bottomSheetLayout";
import { activateModalFocus } from "@/lib/modalFocus";
import { usePresence } from "@/hooks/usePresence";
import "./BottomSheet.css";

interface BottomSheetProps {
 isOpen: boolean;
 onClose: () => void;
 children: React.ReactNode;
 title?: string;
}

/** 이만큼(px) 끌어내리면 닫는다 */
const DROP = 100;

export default function BottomSheet({ isOpen, onClose, children, title }: BottomSheetProps) {
 const [space, setSpace] = useState<BottomSheetSpace | null>(null);
 // 자리를 잴 수 없거나 앵커 광고가 덮일 수 있으면 내려가는 모습 없이 그 자리에서 없앤다
 const [unsafe, setUnsafe] = useState(false);
 const closeRef = useRef(onClose);
 const sheetRef = useRef<HTMLDivElement>(null);
 const backdropRef = useRef<HTMLDivElement>(null);
 const openerRef = useRef<Element | null>(null);
 const grab = useRef<number | null>(null);
 const titleId = useId();
 useEffect(() => { closeRef.current = onClose; }, [onClose]);
 useLayoutEffect(() => {
 if (isOpen && !sheetRef.current?.contains(document.activeElement)) {
 openerRef.current = document.activeElement;
 }
 }, [isOpen]);

 useEffect(() => {
 if (!isOpen) { setSpace(null); return; }
 setUnsafe(false);
 return observeBottomSheetSpace((next) => {
 setSpace((old) => old && old.bottom === next.bottom && old.maxHeight === next.maxHeight &&
 old.paddingBottom === next.paddingBottom ? old : next);
 }, () => {
 setUnsafe(true);
 setSpace(null);
 closeRef.current();
 });
 }, [isOpen]);

 const visible = isOpen && space !== null;
 useEffect(() => {
 if (!visible || !sheetRef.current) return;
 // Passive cleanup runs after React restores focus to any retained exit DOM.
 return activateModalFocus(sheetRef.current, { onEscape: () => closeRef.current(), opener: openerRef.current, focusRoot: true, backdrop: backdropRef.current });
 }, [visible]);

 // 닫은 뒤 0.2초 동안 마지막 자리 그대로 내려간다. 그동안은 누를 수 없다
 const { shown, leaving } = usePresence(isOpen ? space : null);
 // On unsafe geometry remove controls immediately, without an exit animation
 // leaving a clickable layer over an anchor. The parent closes the sheet too.
 if (!shown || unsafe) return null;

 // 손잡이와 제목 줄을 잡고 내린다. 안의 입력 칸·스크롤과 다투지 않게 그 줄에서만 받는다
 const pull = (event: PointerEvent<HTMLDivElement>) => {
 const style = sheetRef.current?.style;
 if (grab.current === null || !style) return;
 const down = Math.max(0, event.clientY - grab.current);
 if (event.type === "pointermove") { style.transition = ""; style.translate = `0 ${down}px`; return; }
 const close = event.type === "pointerup" && down > DROP;
 grab.current = null;
 style.transition = "translate 200ms ease-out";
 style.translate = close ? "0 100%" : "";
 if (close) onClose();
 };

 const gone = leaving ? "" : undefined;
 return (
 <>
 {/* Backdrop */}
 <div
 ref={backdropRef}
 onClick={onClose}
 aria-hidden="true"
 data-leaving={gone}
 className="ms-shade fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
 />

 {/* Sheet */}
 <div
 ref={sheetRef}
 role="dialog"
 aria-modal="true"
 aria-labelledby={title ? titleId : undefined}
 aria-label={title ? undefined : "입력 설정"}
 tabIndex={-1}
 data-leaving={gone}
 className="ms-sheet fixed bottom-0 left-0 right-0 z-50 bg-card rounded-t-[20px] shadow-2xl border-t border-white/10 flex flex-col"
 style={shown}
 >
 <div className="shrink-0 cursor-grab touch-none active:cursor-grabbing"
 onPointerDown={(event) => { if ((event.target as Element).closest("button")) return; grab.current = event.clientY; event.currentTarget.setPointerCapture(event.pointerId); }}
 onPointerMove={pull} onPointerUp={pull} onPointerCancel={pull}>
 {/* Handle */}
 <div className="w-full flex justify-center pt-4 pb-2">
 <div className="w-12 h-1.5 bg-muted-foreground/30 rounded-full" />
 </div>

 {/* Title */}
 <div className="px-6 pb-4 border-b border-border flex items-center gap-3">
 {title && <h3 id={titleId} className="text-lg font-bold flex-1">{title}</h3>}
 <button type="button" onClick={onClose} className="ml-auto min-h-11 rounded-lg px-3 py-2 text-sm font-semibold">닫기</button>
 </div>
 </div>

 {/* Content */}
 <div className="p-6 min-h-0 overflow-y-auto overscroll-contain pb-[calc(1.5rem_+_env(safe-area-inset-bottom))]">
 {children}
 </div>
 </div>
 </>
 );
}
