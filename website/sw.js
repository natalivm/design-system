/* The service worker of the installed phone app (see manifest.webmanifest). It keeps the app working with no network.
   Source: website/sw.js. `python3 tools/build.py --site` writes dist/sw.js from it with the two lines marked "stamped"
   filled in; VERSION is a hash of the files the app is made of, so a deploy that changes any of them changes this file and
   the browser installs the new worker.

   - The pages of the app are fetched from the network first, and the answer is kept. With no network, or none within
     four seconds, the kept copy is used. So an update shows on the next launch, and an old copy is only ever a fallback.
   - A prototype is kept the first time it is opened. When the app is installed the page also asks for the rest to be kept
     ("warm"), so they work offline; a visitor to the site in a browser tab only downloads what they open.
   - Google Fonts (a stylesheet and font files, from other origins) are kept the first time they are used.
   - Everything else (the web app the onboarding and the cash out frame, the scripts of the full site) goes straight to the network:
     this is the phone app. */
var VERSION = "dev";                    // stamped
var PROTOTYPES = ["prototype/boost.html", "prototype/referral.html", "prototype/survey.html"];   // stamped: the prototype pages, as paths from this file
var CACHE = "bestplay-app", FONTS = "bestplay-fonts";
var SHELL = ["./"];
var TIMEOUT = 4000;
var scope = new URL("./", self.location).pathname;   // "/design-system/" on Pages, "/" on a server's root

// The cache key of a request: its path, without the query (a prototype opens as boost.html?play=auto) or the hash, and
// the site's own index.html is the same page as the folder.
function keyFor(url) {
  var u = new URL(url); u.search = ""; u.hash = "";
  if (u.pathname === scope + "index.html") u.pathname = scope;
  return u.href;
}
var KEPT = SHELL.concat(PROTOTYPES).map(function (p) { return keyFor(new URL(p, self.location)); });

self.addEventListener("install", function (e) {
  // best effort: a file that is missing must not stop the worker from installing
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(SHELL.map(function (u) { return c.add(new Request(u, { cache: "reload" })).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(self.clients.claim());
});

// The page asks for the prototypes to be kept ("warm"), one at a time and only the ones not kept yet. "version" says which
// build of the app this worker belongs to.
self.addEventListener("message", function (e) {
  if (e.data === "version" && e.source) e.source.postMessage(VERSION);
  if (e.data !== "warm") return;
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return PROTOTYPES.reduce(function (p, u) {
      return p.then(function () { return c.match(keyFor(new URL(u, self.location))).then(function (hit) { if (!hit) return c.add(u).catch(function () {}); }); });
    }, Promise.resolve());
  }));
});

function networkFirst(e, req, key) {
  return caches.open(CACHE).then(function (cache) {
    // "no-cache": always ask the server whether the kept answer is still good (a small request when it is), rather than trust
    // the browser's own cache, which GitHub Pages lets reuse an answer for ten minutes: a deploy shows up on the next launch.
    var net = fetch(req.url, { cache: "no-cache", credentials: "same-origin" }).then(function (res) {
      if (res.ok && res.type === "basic") e.waitUntil(cache.put(key, res.clone()).catch(function () {}));
      return res;
    });
    e.waitUntil(net.catch(function () {}));   // a slow answer still finishes and is kept, after the kept copy has been used
    var timer, late = new Promise(function (_, reject) { timer = setTimeout(reject, TIMEOUT); });
    return Promise.race([net, late]).then(function (res) { clearTimeout(timer); return res; }, function () {
      clearTimeout(timer);
      return cache.match(key).then(function (hit) { return hit || net; });   // nothing kept: keep waiting for the network
    });
  });
}

// Fonts: kept the first time, then served from there. Fetched again with CORS (both hosts allow it), so what is kept is a normal
// response and not an opaque one, which browsers count as megabytes.
function fontFirst(req) {
  return caches.open(FONTS).then(function (cache) {
    return cache.match(req.url).then(function (hit) {
      if (hit) return hit;
      return fetch(req.url, { mode: "cors", credentials: "omit" }).then(function (res) {
        if (res.ok) cache.put(req.url, res.clone()).catch(function () {});
        return res;
      });
    });
  });
}

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") { e.respondWith(fontFirst(req)); return; }
  if (url.origin !== self.location.origin) return;
  var key = keyFor(req.url);
  if (KEPT.indexOf(key) < 0) return;
  e.respondWith(networkFirst(e, req, key));
});
