/** 비교용 글자 — 소문자, 띄어쓰기와 이음 기호를 뺀다("퇴직금 계산기" = "퇴직금계산기"). 낱말 목록이 든 searchMatch.ts 를 받지 않고도 쓰게 따로 둔다 */
export const normalizeSearch = (text: string): string => text.toLowerCase().replace(/[\s·,()/&—–-]/g, "");
