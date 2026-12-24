// IndexNow 제출(POST) — 엔드포인트별 독립 전송 모듈 (2026-09-26 NAVER-03a).
//
// 실제 게시에서는 scripts/pages-cloud-verify.mjs(--submit-indexnow)가 쓴다. 로컬 게시용 pages-indexnow.mjs 와
// indexnow-ping.mjs 도 같은 함수를 쓰고, scripts/__tests__/indexnow-naver.test.mjs 가 fetch 스텁으로 검증한다.
// import 만으로는 아무 것도 보내지 않는다(부작용 없음).
//
// 왜 네이버에 직접도 보내나: api.indexnow.org 제출은 참여 엔진(빙·네이버 등)에 공유되지만, 공유 경유로는
// 네이버가 받았는지 알 수 없다. 그래서 같은 payload 를 네이버 IndexNow 엔드포인트에도 한 번 더 보내고
// 엔드포인트별 HTTP 상태를 따로 돌려준다.
//   - 엔드포인트: 네이버 서치어드바이저 IndexNow 가이드(searchadvisor.naver.com/guide/indexnow-request)의
//     POST /indexnow · Host: searchadvisor.naver.com, 그리고 indexnow.org searchengines.json 의 naver meta
//     "api": "https://searchadvisor.naver.com/indexnow" 로 확인(2026-09-26).
//   - 본문 형식은 IndexNow 표준 {host, key, keyLocation, urlList}, 1회 최대 10,000 URL(두 곳 동일).
//   - 응답: 200 성공 · 202 접수(키 확인 중) · 400 형식 오류 · 403 키 무효 · 422 URL-키 불일치 · 429 과다 요청.
//
// 안전 원칙: 엔드포인트마다 따로 try 하고, 한쪽이 예외·비 2xx 여도 다른 쪽은 그대로 보낸다. 이 함수는 절대
// throw 하지 않는다 — 실패를 빨강으로 볼지, 무시할지는 돌려받은 결과(ok)로 호출한 쪽이 정한다.
// 바뀐 URL 만 보낸다(빈 목록이면 아무 데도 보내지 않음) — 반복 제출 429 를 피한다.

export const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";
export const NAVER_INDEXNOW_ENDPOINT = "https://searchadvisor.naver.com/indexnow";

const TIMEOUT_MS = 20000;

/**
 * 같은 payload 를 api.indexnow.org → 네이버 순서로 POST 한다.
 * @param {{host: string, key: string, keyLocation: string, urlList: string[]}} payload
 * @param {{fetchImpl?: typeof fetch, log?: (line: string) => void, userAgent?: string}} [opts]
 * @returns {Promise<{name: string, status: number|null, ok: boolean, error?: string}[]>}
 *   엔드포인트별 결과. 빈 urlList 면 [] (전송 없음).
 */
export async function submitIndexNow(payload, opts = {}) {
  const fetchImpl = opts.fetchImpl ?? fetch;
  const log = opts.log ?? ((line) => console.log(line));
  const urls = Array.isArray(payload?.urlList) ? payload.urlList : [];
  if (urls.length === 0) {
    log("[indexnow] skip (빈 urlList — 제출 없음)");
    return [];
  }

  // 두 엔드포인트에 바이트까지 같은 본문을 보낸다
  const body = JSON.stringify({
    host: payload.host,
    key: payload.key,
    keyLocation: payload.keyLocation,
    urlList: urls,
  });
  const headers = { "content-type": "application/json; charset=utf-8" };
  if (opts.userAgent) headers["user-agent"] = opts.userAgent;

  const post = async (name, url) => {
    try {
      const res = await fetchImpl(url, {
        method: "POST",
        redirect: "error",
        headers,
        body,
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      return { name, status: res.status, ok: res.status >= 200 && res.status < 300 };
    } catch (e) {
      return { name, status: null, ok: false, error: String(e?.message ?? e) };
    }
  };

  const results = [];

  // 1) 공유 엔드포인트 — 종전 로그 형식 유지(게시 워크플로는 log 를 끄고 결과만 요약에 쓴다)
  const shared = await post("indexnow", INDEXNOW_ENDPOINT);
  results.push(shared);
  if (shared.error) {
    log(`[indexnow] error (non-fatal): ${shared.error}`);
  } else {
    // 200/202 = 접수. 4xx 도 여기서는 로그와 결과로만 남긴다
    log(`[indexnow] submitted ${urls.length} changed urls → HTTP ${shared.status}`);
  }

  // 2) 네이버 직접 — 공유 쪽 성패와 무관하게 보낸다
  const naver = await post("naver", NAVER_INDEXNOW_ENDPOINT);
  results.push(naver);
  if (naver.error) {
    log(`[indexnow] naver error (non-fatal): ${naver.error}`);
  } else {
    log(`[indexnow] naver ${naver.status}${naver.ok ? "" : " (non-2xx, non-fatal)"}`);
  }

  return results;
}
