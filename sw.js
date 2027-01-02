// 서비스 작업자(오프라인). build.py가 밑줄 두 개로 감싼 APP 자리 표시를 채워 dist/sw.js로 내보낸다. 이 파일을 그대로 쓰지 않는다.
//
// - 앱 파일(index.html, manifest, 아이콘): 네트워크 먼저 → 끊기거나 4초 넘게 느리면 저장본. 새 판이 바로 보이게.
//   저장본은 설치 때만 채운다(받은 새 판을 옛 저장본에 섞지 않음 → 오프라인은 언제나 한 판이 통째로).
// - 장 파일(packs/<회사>/<장 이름>-<지문8자>.json): 설치 때 모두 미리 받음(하나가 실패해도 설치는 계속, 처음 열 때 받음).
//   이름에 내용 지문이 있어 바뀌지 않으므로 저장본 먼저.
// - 저장본 이름에 판 번호와 내용 지문(index.html + 장 파일 + 아이콘 + manifest)이 들어 있어,
//   새 판을 올리면 활성화 때 이 앱의 옛 저장본을 지운다(옛 장 파일은 새 저장본으로 옮겨 한 판 더 둔다).
//   같은 사이트의 다른 앱 저장본은 건드리지 않는다. The open page controls when to reload.
// - 앱 파일은 브라우저 HTTP 캐시를 건너뛰고(no-cache) 서버에 확인한다.
// - GET이 아닌 요청, 다른 주소의 요청은 건드리지 않는다.

const APP_ID = "__APP_ID__";
const VERSION = "__APP_VERSION__";
const HASH = "__APP_HASH__";
// 같은 사이트에 앱이 여럿 있어도 섞이지 않게: 앱 id + 앱 주소(scope)
const PREFIX = APP_ID + "@" + new URL(self.registration.scope).pathname + "#";
const CACHE = PREFIX + VERSION + "-" + HASH;
const APP_FILES = __APP_FILES__;
const CHAPTER_FILES = __APP_CHAPTER_FILES__;
const CHAPTER_RE = /\/packs\/[^/]+\/[A-Za-z0-9_-]+-[0-9a-f]{8}\.json$/;
const NETWORK_TIMEOUT_MS = 4000;

async function correctShell(response) {
  return response?.ok && response.type === "basic" &&
    (await response.clone().text()).includes('window.APP_BUILD = "' + HASH + '"');
}

// Only reuse a chapter whose bytes match the content-addressed URL.
async function correctChapter(response, path) {
  if (!response?.ok || (response.type !== "basic" && response.type !== "default")) return false;
  const bytes = await response.clone().arrayBuffer();
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  const tag = Array.from(digest.slice(0,4), n => n.toString(16).padStart(2,"0")).join("");
  return path.endsWith("-" + tag + ".json");
}

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // The directory URL and index.html serve the same page. Fetch it only once.
    const shell = await fetch("index.html", {cache:"reload"});
    if (!await correctShell(shell)) throw new Error("App and worker builds differ");
    await cache.put("./", shell.clone());
    await cache.put("index.html", shell);
    await cache.addAll(APP_FILES.filter(f => f !== "./" && f !== "index.html")
      .map(f => new Request(f, {cache:"reload"})));
    const old = (await caches.keys()).filter(key => key.startsWith(PREFIX) && key !== CACHE);
    await Promise.all(CHAPTER_FILES.map(async (f) => {
      try {
        for (const key of old) {
          const hit = await caches.match(f, {cacheName:key});
          if (hit && !hit.headers.has(CARRIED) && await correctChapter(hit,f)) {
            await cache.put(f, hit);
            return;
          }
        }
        const res = await fetch(f, {cache:"reload"});
        if (await correctChapter(res,f)) await cache.put(f, res);
      } catch (_) { /* Missing files can be repaired from Settings. */ }
    }));
    await self.skipWaiting();
  })());
});

// 옛 판에서 넘겨받은 장 파일 표시(한 판만 더 두고, 그다음 판에서는 넘기지 않는다 → 저장본이 끝없이 늘지 않게)
const CARRIED = "x-app-carried";

// 옛 판 저장본의 장 파일을 새 저장본으로 옮긴다. 이름이 내용 지문이라 섞여도 안전하다.
// 아직 옛 화면이 열려 있거나 다시 읽기 전 잠깐 동안 옛 이름으로 장을 찾아도 열리게.
async function carryChapters(cache, oldKey) {
  const old = await caches.open(oldKey);
  for (const req of await old.keys()) {
    if (!CHAPTER_RE.test(new URL(req.url).pathname)) continue;
    if (await cache.match(req)) continue;
    const res = await old.match(req);
    if (!res || res.headers.has(CARRIED) || CHAPTER_FILES.includes(req.url.slice(self.registration.scope.length))) continue;
    const headers = new Headers(res.headers);
    headers.set(CARRIED, "1");
    await cache.put(req, new Response(await res.blob(), { status: res.status, statusText: res.statusText, headers }));
  }
}

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    for (const key of await caches.keys()) {
      if (!key.startsWith(PREFIX) || key === CACHE) continue;
      try { await carryChapters(cache, key); } catch (_) { /* 옮기지 못해도 새 판은 켠다 */ }
      await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

// 장 파일: 저장본 먼저 → 없으면 받아서 저장(이름이 내용 지문이라 바뀌지 않음)
async function chapterFirst(request) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(request, { ignoreSearch: true });
  const path = new URL(request.url).pathname;
  if (hit && await correctChapter(hit, path)) return hit;
  const res = await fetch(request);
  if (!await correctChapter(res, path)) return Response.error();
  try { await cache.put(request, res.clone()); } catch (_) { /* Storage may be full. */ }
  return res;
}

async function fromCache(cache, request) {
  const hit = await cache.match(request, { ignoreSearch: true });
  if (hit) return hit;
  if (request.mode === "navigate") return (await cache.match("index.html")) || (await cache.match("./")) || null;
  return null;
}

// 네트워크 먼저. 끊기면 바로, 느리면 NETWORK_TIMEOUT_MS 뒤 저장본. 저장본이 없으면 네트워크를 계속 기다린다.
async function networkFirst(request) {
  const cache = await caches.open(CACHE);
  // 받은 것을 저장본에 쓰지 않는다: 저장본은 설치 때만 채운다(새 index.html이 옛 장 파일 목록과 섞이지 않게)
  // no-cache: 브라우저 HTTP 캐시(GitHub Pages는 10분)에 옛 index.html이 있어도 서버에 확인해 새 판을 놓치지 않게
  const net = fetch(request, { cache: "no-cache" });
  net.catch(() => {}); // 저장본으로 이미 답한 뒤 늦게 실패해도 경고를 남기지 않게
  let timer;
  const slow = new Promise((resolve) => { timer = setTimeout(resolve, NETWORK_TIMEOUT_MS, "timeout"); });
  try {
    const first = await Promise.race([net, slow]);
    if (first !== "timeout" && first.status < 500) return first;
    const hit = await fromCache(cache, request);
    return hit || (await net);
  } catch (err) {
    const hit = await fromCache(cache, request);
    if (hit) return hit;
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (CHAPTER_RE.test(url.pathname)) {
    event.respondWith(chapterFirst(req));
    return;
  }
  event.respondWith(networkFirst(req));
});

self.addEventListener("message", (event) => {
  if (event.data === "version" && event.source) event.source.postMessage({ version: VERSION, cache: CACHE });
});

// Only count this release's files, never carried chapters from older releases.
async function offlineReport(repair) {
  const cache = await caches.open(CACHE);
  const files = [...APP_FILES, ...CHAPTER_FILES];
  const missing = [];
  for (const path of files) {
    const response = await cache.match(path);
    const valid = path === "./" || path === "index.html" ? await correctShell(response)
      : CHAPTER_FILES.includes(path) ? await correctChapter(response,path) : response?.ok;
    if (!valid) missing.push(path);
  }
  if (repair && missing.length) {
    await Promise.all(missing.map(async path => {
      try {
        const response = await fetch(path, { cache: "reload" });
        if (!response.ok || response.type !== "basic") return;
        if (path === "./" || path === "index.html") {
          if (!await correctShell(response)) return;
        } else if (CHAPTER_FILES.includes(path)) {
          if (!await correctChapter(response,path)) return;
        }
        await cache.put(path, response);
      } catch { /* Report the remaining gap even when offline. */ }
    }));
    return offlineReport(false);
  }
  return { hash: HASH, missing: missing.length, total: files.length, chapters: CHAPTER_FILES.length };
}

self.addEventListener("message", event => {
  const port = event.ports[0];
  if (!port) return;
  if (event.data === "build") port.postMessage({ hash: HASH });
  if (event.data === "offline" || event.data === "repair") {
    event.waitUntil(offlineReport(event.data === "repair")
      .then(report => port.postMessage(report), () => port.postMessage({ error: true })));
  }
});
