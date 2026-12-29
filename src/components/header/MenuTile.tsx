// 메뉴의 그림 자리 — 그림이 도착하기 전에도 같은 크기로 비워 둔다(Header.tsx, MobileDropdown.tsx)
import type { CSSProperties } from "react";
import type { Look } from "./categoryLook";

export default function MenuTile({ look }: { look?: Look }) {
  const Icon = look?.[0];
  return <span aria-hidden="true" className="ms-tile" style={look && ({ "--c": `var(${look[1]})` } as CSSProperties)}>{Icon && <Icon size={20} />}</span>;
}
