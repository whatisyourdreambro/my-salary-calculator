// src/components/header/MobileDropdown.tsx
//
// 모바일 헤더의 드롭다운 컴포넌트. description + badge 지원.
//
// 아코디언 골격·id는 항상 렌더하고 열림/닫힘은 hidden 속성으로 제어한다.
// Header의 데스크톱 메뉴는 정적 페이지에서 모든 목적지를 SSR한다.
// 따라서 동일 링크가 반복되는 모바일 dialog는 처음 열기 전까지 deferPanel로 내용만 미룬다.
// Edge SSR 경로의 초기 지연도 같은 prop을 사용한다. 묶음을 열면 그 묶음의
// 링크가 모두 렌더되므로 카테고리 전환·키보드 탐색·현재 경로 표시는 그대로 유지된다.
//
// 2026-12-27: 한 번에 한 묶음만 열린다(open·onToggle 을 Header 가 넘긴다). 묶음마다 그림을 붙여 글을 다 읽지 않아도 찾게 했다.
// 높이가 바뀌는 순간은 한 번이고, 아래 묶음들은 제자리로 미끄러진다(Header 의 flip).

"use client";

import { useEffect, useId, useState, type CSSProperties } from "react";
import Link from "@/components/AppLink";
import { ChevronDown, ChevronRight } from "lucide-react";
import BadgePill from "./BadgePill";
import type { CategoryLook } from "./categoryLook";
import type { DropdownItem } from "./navConfig";

interface MobileDropdownProps {
  item: DropdownItem;
  pathname: string | null;
  onClose: () => void;
  locale?: "ko" | "en";
  /** 이 묶음을 처음 열기 전 또는 Edge SSR 초기 상태에서는 중복 패널 내용만 렌더하지 않는다. */
  deferPanel?: boolean;
  look?: CategoryLook;
  /** 열림을 밖에서 정한다. 없으면 지금 쪽이 든 묶음만 열린 채로 시작한다 */
  open?: boolean;
  onToggle?: (name: string, button: HTMLElement, open?: boolean) => void;
  /** 지금 쪽이 든 묶음은 저절로 열려 있다 → 다섯 줄만 보이고 "모두 보기"를 단다. 다른 묶음들이 한 화면 안에 남게 */
  brief?: boolean;
  /** 손으로 연 뒤에만 안의 줄이 차례로 들어온다(메뉴가 펼쳐질 때는 묶음들이 들어온다) */
  cascade?: boolean;
}

/** 저절로 열린 묶음에 보이는 줄 수 */
const BRIEF = 5;

export default function MobileDropdown({ item, pathname, onClose, locale = "ko", deferPanel = false, look, open, onToggle, cascade = false, brief = false }: MobileDropdownProps) {
  const currentSection = item.items.some(link => link.href === pathname);
  const [ownOpen, setOwnOpen] = useState(currentSection);
  const isOpen = open ?? ownOpen;
  const panelId = useId();
  useEffect(() => { setOwnOpen(currentSection); }, [pathname, currentSection]);
  const Icon = look?.[0];
  const cut = brief && item.items.length > BRIEF + 2;

  return (
    <div className="border-b border-border last:border-b-0">
      <button
        type="button"
        onClick={(event) => (onToggle ? onToggle(item.name, event.currentTarget) : setOwnOpen(!isOpen))}
        aria-expanded={isOpen}
        aria-controls={panelId}
        className={`ms-interactive hover:!translate-y-0 hover:!shadow-none flex min-h-16 w-full cursor-pointer items-center gap-3 border-0 bg-transparent px-4 py-3 text-left ${isOpen ? "text-link" : "text-foreground"}`}
      >
        {Icon && <span aria-hidden="true" className="ms-tile" style={{ "--c": `var(${look![1]})` } as CSSProperties}><Icon size={20} /></span>}
        <span className="min-w-0 flex-1">
          <span className="block text-base font-semibold leading-6">{item.name}</span>
          {item.description && <span className="block text-xs font-medium leading-5 text-muted-foreground">{item.description}</span>}
        </span>
        <ChevronDown size={18} aria-hidden="true" className={`shrink-0 transition-transform duration-200 motion-reduce:transition-none ${isOpen ? "rotate-180 text-link" : "text-muted-foreground"}`} />
      </button>

      {/* 패널 골격과 id는 유지하며 묶음이 열리면 내용도 DOM에 함께 존재한다. */}
      <div id={panelId} hidden={!isOpen}>
        {deferPanel ? null : (
          <div data-ms-cascade={cascade ? "4" : undefined} className="grid grid-cols-1 gap-0.5 px-2 pb-3 sm:grid-cols-2">
            {(cut ? item.items.slice(0, BRIEF) : item.items).map((subItem) => {
              const active = pathname === subItem.href;
              return (
                <Link
                  key={subItem.href}
                  href={subItem.href}
                  onClick={onClose}
                  aria-current={active ? "page" : undefined}
                  className={`ms-interactive hover:!translate-y-0 hover:!shadow-none group flex min-h-12 items-center gap-2 rounded-xl px-3 py-2.5 no-underline hover:bg-secondary ${active ? "bg-secondary ring-1 ring-border" : ""}`}
                >
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className={`text-[15px] leading-6 ${active ? "font-bold text-link" : "font-semibold text-foreground group-hover:text-link"}`}>{subItem.name}</span>
                      {subItem.badge && <BadgePill badge={subItem.badge} locale={locale} />}
                    </span>
                    {subItem.description && <span className="block text-xs leading-5 text-muted-foreground">{subItem.description}</span>}
                  </span>
                  <ChevronRight size={14} aria-hidden="true" className={`shrink-0 ${active ? "text-link" : "text-muted-foreground"}`} />
                </Link>
              );
            })}
            {cut && (
              <button type="button" onClick={(event) => onToggle?.(item.name, event.currentTarget, true)} className="min-h-11 rounded-xl bg-secondary text-sm font-semibold text-link sm:col-span-2">
                {locale === "en" ? `Show all ${item.items.length}` : `${item.items.length}개 모두 보기`}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
