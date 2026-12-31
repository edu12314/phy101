const CACHE = 'phy101-v1';
const FILES = [
"index.html",
"formulas.html",
"flashcards.html",
"search.html",
"manifest.webmanifest",
"assets/icon.svg",
"assets/css/site.css",
"assets/css/fonts.css",
"assets/js/site.js",
"assets/js/data.js",
"assets/katex/katex.min.js",
"assets/katex/katex.min.css",
"assets/fonts/fraunces-400.woff2",
"assets/fonts/fraunces-600.woff2",
"assets/fonts/inter-400.woff2",
"assets/fonts/inter-500.woff2",
"assets/fonts/inter-600.woff2",
"assets/fonts/inter-700.woff2",
"assets/fonts/plexmono-400.woff2",
"assets/fonts/plexmono-500.woff2",
"assets/katex/fonts/KaTeX_AMS-Regular.woff2",
"assets/katex/fonts/KaTeX_Caligraphic-Bold.woff2",
"assets/katex/fonts/KaTeX_Caligraphic-Regular.woff2",
"assets/katex/fonts/KaTeX_Fraktur-Bold.woff2",
"assets/katex/fonts/KaTeX_Fraktur-Regular.woff2",
"assets/katex/fonts/KaTeX_Main-Bold.woff2",
"assets/katex/fonts/KaTeX_Main-BoldItalic.woff2",
"assets/katex/fonts/KaTeX_Main-Italic.woff2",
"assets/katex/fonts/KaTeX_Main-Regular.woff2",
"assets/katex/fonts/KaTeX_Math-BoldItalic.woff2",
"assets/katex/fonts/KaTeX_Math-Italic.woff2",
"assets/katex/fonts/KaTeX_SansSerif-Bold.woff2",
"assets/katex/fonts/KaTeX_SansSerif-Italic.woff2",
"assets/katex/fonts/KaTeX_SansSerif-Regular.woff2",
"assets/katex/fonts/KaTeX_Script-Regular.woff2",
"assets/katex/fonts/KaTeX_Size1-Regular.woff2",
"assets/katex/fonts/KaTeX_Size2-Regular.woff2",
"assets/katex/fonts/KaTeX_Size3-Regular.woff2",
"assets/katex/fonts/KaTeX_Size4-Regular.woff2",
"assets/katex/fonts/KaTeX_Typewriter-Regular.woff2",
"lecture/ahmed-1.html",
"lecture/ahmed-2.html",
"lecture/ahmed-3.html",
"lecture/ahmed-4.html",
"lecture/ahmed-5.html",
"lecture/ahmed-6.html",
"lecture/ahmed-r.html",
"lecture/abeer-1.html",
"lecture/abeer-2.html",
"lecture/abeer-3.html",
"lecture/abeer-4.html",
"lecture/abeer-5.html",
"lecture/abeer-6.html",
"lecture/abeer-7.html"
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  // never intercept media: range requests must go straight to the network
  if (r.headers.has('range') || r.destination === 'video' || r.destination === 'audio' ||
      /\.(mp4|m4v|webm|mp3|wav)$/i.test(new URL(r.url).pathname)) return;
  e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => {
    const copy = res.clone();
    caches.open(CACHE).then(c => c.put(r, copy));
    return res;
  }).catch(() => caches.match('index.html'))));
});
