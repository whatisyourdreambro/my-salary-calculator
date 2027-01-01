// 눌러서 바뀌는 목록(use client)에 넘기는 그림 주소 — 그 목록에 나오는 것만 한 번씩. 서버에서만 부른다(stills.ts 머리말).
import type { ArtName } from "./names";
import { ART_STILLS, type ArtStill } from "./stills";

export type { ArtStill };
export type ArtUrls = Partial<Record<ArtName, ArtStill>>;

/** 작은 그림(128px)의 주소를 이름으로 찾는 표 */
export const artUrls = (names: Iterable<ArtName>): ArtUrls => Object.fromEntries([...new Set(names)].map((name) => [name, ART_STILLS[name].small]));
