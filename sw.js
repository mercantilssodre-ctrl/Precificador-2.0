/* v299: guarda o app no celular para abrir SEM INTERNET.
   Páginas: primeiro a internet (versão nova entra sozinha); sem internet, a cópia guardada.
   Ícones e manifest: a cópia guardada, atualizada por trás.
   Nuvem, Supabase e outros sites: não passam por aqui. */
var CACHE = "sodre-app-v2";
var BASE = ["/", "/index.html", "/manifest.webmanifest", "/icon-192.png?v=natal", "/icon-512.png?v=natal", "/apple-touch-icon.png?v=natal", "/precos/", "/precos/manifest.webmanifest", "/boletos/", "/boletos/manifest.webmanifest"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return Promise.all(BASE.map(function (u) { return c.add(new Request(u, { cache: "reload" })).catch(function () {}); })); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf("sodre-app-") === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
function chave(req) { var u = new URL(req.url); u.hash = ""; if (req.mode === "navigate") u.search = ""; if (/\/index\.html$/.test(u.pathname)) u.pathname = u.pathname.replace(/index\.html$/, ""); return u.toString(); }
self.addEventListener("fetch", function (e) {
  var req = e.request; if (req.method !== "GET") return;
  var u = new URL(req.url); if (u.origin !== self.location.origin) return;
  if (req.mode === "navigate") {
    e.respondWith(fetch(req, { cache: "no-store" }).then(function (r) {
      if (r && r.ok) { var cp = r.clone(); caches.open(CACHE).then(function (c) { c.put(chave(req), cp); }); }
      return r;
    }).catch(function () {
      return caches.open(CACHE).then(function (c) { return c.match(chave(req)).then(function (m) { return m || c.match(new URL("/", self.location.origin).toString()); }); });
    }));
    return;
  }
  if (/\.(png|webmanifest|ico|svg|webp|jpg)$/.test(u.pathname)) {
    e.respondWith(caches.open(CACHE).then(function (c) { return c.match(req).then(function (m) {
      var n = fetch(req).then(function (r) { if (r && r.ok) c.put(req, r.clone()); return r; }).catch(function () { return m; });
      return m || n;
    }); }));
  }
});
