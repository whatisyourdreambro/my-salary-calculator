/** 목록 안 검색용 글자 맞춤 — 대소문자, 띄어쓰기, 이음 기호를 무시한다("경정 청구" = "경정청구"). 데이터 import 없음 */
export function normalizeSearch(text: string): string {
  return text.toLowerCase().replace(/[\s·,()/&—–-]/g, "");
}
