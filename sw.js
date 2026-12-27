// Offline copy for the Home Screen web app. /home-screen.js registers this
// worker only when the site runs from a Home Screen icon; ordinary browser
// tabs never install it. At build time scripts/home-screen/offline-cache.mjs
// writes dist/sw.js from this file, replacing the BUILD marker below with the
// build's VERSION and its PAGES and IMAGES lists (paths relative to the scope).
//
// - Pages, styles, scripts, fonts and icons are saved when the app first opens.
// - Images are saved the first time they are shown, and refreshed after.
// - Online, a page comes from the network; the saved copy answers when the
//   network fails or takes longer than NETWORK_WAIT_MS. A new publication
//   therefore shows up on the next visit.
// - Each build has its own VERSION: its pages are saved in full, then older
//   copies, and images no longer on the site, are deleted.
// - Requests that are not for a built file (other sites, POST, the PAWS relay)
//   go to the network exactly as without this worker.
const VERSION = "aa419675876d";
const PAGES = ["404.html","_astro/ChatPanel.astro_astro_type_script_index_0_lang.Uoj2q0hb.js","_astro/MentalEvidenceAnswers.astro_astro_type_script_index_0_lang.BWyZGXSm.js","_astro/MentalKGExplorer.astro_astro_type_script_index_0_lang.F1FsK1V2.js","_astro/Page.astro_astro_type_script_index_0_lang.BoPINSwn.js","_astro/PawsTry.astro_astro_type_script_index_0_lang.CuniEQ19.js","_astro/SignalHero.astro_astro_type_script_index_0_lang.DNh4yinl.js","_astro/TeamHero.astro_astro_type_script_index_0_lang.DkKWmq9D.js","_astro/_case_.Du3kvDej.css","_astro/_entry_.DZEiDVTx.css","_astro/_mentalkgPreview_.BeK0dYkD.css","_astro/_slug_.DAMnZf22.css","_astro/ai-for-neuroscience.DM8ZQv9e.css","_astro/engine.C7Yu3Pbf.js","_astro/explore.B79oSBkb.css","_astro/human-signals._rdCS5Ez.css","_astro/index.1DvexLpy.css","_astro/index.CcGYXs-x.css","_astro/inter.8kRkwJBP.woff2","_astro/jetbrains.Db4Uuiha.woff2","_astro/principles.KDgFG1RV.css","_astro/publications.Dbwcvjcd.css","_astro/research.mFFO-I4O.css","_astro/signal-head.PFpIJmSE.js","_astro/strategy.Cby5N-6x.css","_astro/try.DjhqKh6z.css","about/","agent-methodology/","ai-for-neuroscience/","apple-touch-icon.png","chat/","contact/","depressionkg/app.js","depressionkg/base.css","depressionkg/consultations/app.js","depressionkg/consultations/","depressionkg/consultations/store.js","depressionkg/consultations/style.css","depressionkg/consultations/usage.html","depressionkg/corpus.js","depressionkg/engine.js","depressionkg/","depressionkg/style.css","favicon-32.png","favicon.svg","fonts/misans-medium.woff2","fonts/misans-regular.woff2","home-screen.js","human-signals/","human-state-graph/explore/","human-state-graph/","icon-192.png","icon-512.png","icon-maskable-512.png","./","manifest-en.webmanifest","manifest-zh.webmanifest","mental-evidence-prototype/","mental-questions/","mental-use-preview/pupil-cognition/","notes/","principles/","prototypes/","research-tools/","research/ani/","research/dep-omni-paradigm/","research/evidial/","research/human-state-modeling/","research/im-fine/","research/","research/paws/","research/paws/try/","research/publications/","strategy/","zh/404/","zh/about/","zh/agent-methodology/","zh/ai-for-neuroscience/","zh/chat/","zh/contact/","zh/human-signals/","zh/human-state-graph/explore/","zh/human-state-graph/","zh/","zh/mental-evidence-prototype/","zh/mental-questions/","zh/mental-use-preview/pupil-cognition/","zh/notes/","zh/principles/","zh/prototypes/","zh/research-tools/","zh/research/ani/","zh/research/dep-omni-paradigm/","zh/research/evidial/","zh/research/human-state-modeling/","zh/research/im-fine/","zh/research/","zh/research/paws/","zh/research/paws/try/","zh/research/publications/","zh/strategy/"];
const IMAGES = ["images/prototypes/depressionkg-consultations.webp","images/prototypes/depressionkg.webp","images/prototypes/evidence-explorer.webp","images/prototypes/human-signals.webp","images/prototypes/paws-try.webp","images/prototypes/saved-questions.webp","images/research-covers/ani-small.webp","images/research-covers/ani.webp","images/research-covers/dep-omni-paradigm-small.webp","images/research-covers/dep-omni-paradigm.webp","images/research-covers/evidial-small.webp","images/research-covers/evidial.webp","images/research-covers/im-fine-small.webp","images/research-covers/im-fine.webp","images/research-covers/paws-small.webp","images/research-covers/paws.webp","images/signal-head.webp","images/team-scene.webp","research/ani/input-scope-full.webp","research/ani/input-scope.webp","research/ani/mas-scoring-full.webp","research/ani/mas-scoring.webp","research/ani/methods-full.webp","research/ani/methods.webp","research/ani/overview-full.webp","research/ani/overview.webp","research/ani/sas-controls-full.webp","research/ani/sas-controls.webp","research/evidial/evidence_landscape-full.webp","research/evidial/evidence_landscape.png","research/evidial/evidence_landscape.webp","research/evidial/human_validation-full.webp","research/evidial/human_validation.png","research/evidial/human_validation.webp","research/evidial/model_evidence_audit-full.webp","research/evidial/model_evidence_audit.png","research/evidial/model_evidence_audit.webp","research/im-fine/agreement-full.webp","research/im-fine/agreement.webp","research/im-fine/baseline-full.webp","research/im-fine/baseline.webp","research/im-fine/channel-atlas-full.webp","research/im-fine/channel-atlas.webp","research/im-fine/dynamics-full.webp","research/im-fine/dynamics.webp","research/im-fine/exposure-full.webp","research/im-fine/exposure.webp","research/im-fine/methods-full.webp","research/im-fine/methods.webp","research/papers/aim-emomv/fig1-framework-full.webp","research/papers/aim-emomv/fig1-framework.webp","research/papers/aim-emomv/fig2-qualitative-full.webp","research/papers/aim-emomv/fig2-qualitative.webp","research/papers/apex/fig1-imbalance-full.webp","research/papers/apex/fig2-framework-full.webp","research/papers/apex/fig2-framework.webp","research/papers/bdann/fig1-framework-full.webp","research/papers/bdann/fig2-layers-full.webp","research/papers/caring-without-feeling/fig1-affective-loop-full.webp","research/papers/caring-without-feeling/fig1-affective-loop.webp","research/papers/chain-of-affect/fig1-framework-full.webp","research/papers/chain-of-affect/fig1-framework.webp","research/papers/chain-of-affect/fig3-negative-exposure-full.webp","research/papers/chain-of-affect/fig3-negative-exposure.webp","research/papers/dcqa/fig1-examples-full.webp","research/papers/dcqa/fig1-examples.webp","research/papers/dcqa/fig3-workflow-full.webp","research/papers/dcqa/fig3-workflow.webp","research/papers/emostyle/fig1-architecture-full.webp","research/papers/evidial/fig3-evidence-landscape-full.webp","research/papers/evidial/fig3-evidence-landscape.webp","research/papers/evidial/fig4-evidence-audit-full.webp","research/papers/evidial/fig4-evidence-audit.webp","research/papers/healbench/fig1-comfort-gap-full.webp","research/papers/healbench/fig2-overview-full.webp","research/papers/healbench/fig2-overview.webp","research/papers/healthcare-trust-review/fig1-four-pathways-full.webp","research/papers/mars/fig2-framework-full.webp","research/papers/mars/fig3-qualitative-full.webp","research/papers/mtpl/fig2-method-full.webp","research/papers/mtpl/fig2-method.webp","research/papers/sok-mas-security/fig1-execution-view-full.webp","research/papers/sok-mas-security/fig1-execution-view.webp","research/papers/umaaf/fig1-aesthetic-scores-full.webp","research/papers/umaaf/fig2-framework-full.webp","research/papers/umaaf/fig2-framework.webp"];

const PREFIX = "aicertainty-";
const PAGE_CACHE = `${PREFIX}pages-${VERSION}`;
const IMAGE_CACHE = `${PREFIX}images`;
const NETWORK_WAIT_MS = 3000;

const scope = new URL(self.registration.scope);
const at = (path) => new URL(path, scope).href;
const pages = new Set(PAGES.map(at));
const images = new Set(IMAGES.map(at));
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(PAGE_CACHE);
    await cache.addAll([...pages].map((url) => new Request(url, { cache: "reload" })));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith(PREFIX) && name !== PAGE_CACHE && name !== IMAGE_CACHE) await caches.delete(name);
    }
    const imageCache = await caches.open(IMAGE_CACHE);
    for (const request of await imageCache.keys()) {
      if (!images.has(request.url)) await imageCache.delete(request);
    }
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  const key = url.origin + url.pathname;
  if (request.mode === "navigate") {
    if (key.startsWith(scope.href)) event.respondWith(page(event, key));
  } else if (images.has(key)) {
    event.respondWith(image(event, key));
  } else if (pages.has(key)) {
    event.respondWith(file(event, key));
  }
});

const ok = (response) => response.ok && response.type === "basic";

// A response saved from a redirect cannot answer a navigation; copy it.
function usable(response) {
  if (!response.redirected) return response;
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers: response.headers });
}

async function page(event, key) {
  const cache = await caches.open(PAGE_CACHE);
  const saved = (await cache.match(key)) ?? (key.endsWith("/") ? undefined : await cache.match(`${key}/`));
  const network = fetch(event.request);
  event.waitUntil(network.then((response) => {
    if (ok(response) && pages.has(key)) return cache.put(key, response.clone());
  }).catch(() => {}));
  if (!saved) return network.catch(() => offline(key));
  return Promise.race([
    network.then((response) => (response.status >= 500 ? usable(saved) : response), () => usable(saved)),
    delay(NETWORK_WAIT_MS).then(() => usable(saved)),
  ]);
}

async function image(event, key) {
  const cache = await caches.open(IMAGE_CACHE);
  const saved = await cache.match(key);
  const network = fetch(event.request);
  event.waitUntil(network.then((response) => {
    if (ok(response)) return cache.put(key, response.clone());
  }).catch(() => {}));
  return saved ?? network;
}

async function file(event, key) {
  const cache = await caches.open(PAGE_CACHE);
  // Built files under _astro/ carry a content hash in their name and never change.
  if (key.includes("/_astro/")) {
    const saved = await cache.match(key);
    if (saved) return saved;
  }
  try {
    const response = await fetch(event.request);
    if (ok(response)) event.waitUntil(cache.put(key, response.clone()));
    return response;
  } catch (error) {
    const saved = await cache.match(key);
    if (saved) return saved;
    throw error;
  }
}

// Only for an address that is not a built page while the network is down.
function offline(key) {
  const zh = key.startsWith(at("zh/")) || key.startsWith(at("depressionkg/"));
  const [title, body, link] = zh
    ? ["当前离线", "这个页面还没有保存在本机。联网后再打开即可。", "回到首页"]
    : ["You are offline", "This page has not been saved on this device. Open it again when you are online.", "Back to the home page"];
  const html = `<!doctype html><html lang="${zh ? "zh-Hans" : "en"}"><meta charset="utf-8">`
    + `<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#000000"><title>${title} · AI Certainty</title>`
    + `<style>html{color-scheme:dark;background:#000}body{margin:0;min-height:100vh;display:grid;place-content:center;padding:24px;box-sizing:border-box;font:17px/1.7 system-ui,sans-serif;color:#cbd5e1}`
    + `h1{margin:0;color:#fff;font-size:34px;font-weight:500;line-height:1.25}p{margin:14px 0 0;text-wrap:pretty}a{color:#5b9bff}</style>`
    + `<h1>${title}</h1><p>${body}</p><p><a href="${at(zh ? "zh/" : "./")}">${link}</a></p></html>`;
  return new Response(html, { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } });
}
