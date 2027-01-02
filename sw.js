/* Service worker — aplicația funcționează complet offline. */
const CACHE = 'univers-v74';
const ASSETS = [
  './',
  'index.html',
  'css/style.css?v=74',
  'js/data.js?v=74',
  'js/data-extra.js?v=74',
  'js/textures.js?v=74',
  'js/sky.js?v=74',
  'js/app.js?v=74',
  'js/core/glyphs.js?v=74',
  'js/core/art.js?v=74',
  'js/core/land.js?v=74',
  'js/core/stage.js?v=74',
  'js/core/hub.js?v=74',
  'fonts/andika-400-ro.woff2',
  'fonts/andika-400.woff2',
  'fonts/andika-700-ro.woff2',
  'fonts/andika-700.woff2',
  'fonts/chonburi-ro.woff2',
  'fonts/chonburi.woff2',
  'fonts/corben-ro.woff2',
  'fonts/corben.woff2',
  'fonts/sairastencil-ro.woff2',
  'fonts/sairastencil.woff2',
  'fonts/youngserif-ro.woff2',
  'fonts/youngserif.woff2',
  'js/core/creatures.js?v=74',
  'js/core/people.js?v=74', 'js/core/figures.js?v=74', 'js/core/fauna.js?v=74', 'js/core/planes.js?v=74',
  'js/core/fit.js?v=74',
  'js/core/dinos.js?v=74',
  'js/core/dino3.js?v=74',
  'js/core/fauna3.js?v=74',
  'js/core/decor3.js?v=74',
  'js/core/obiect3.js?v=74',
  'js/core/film3.js?v=74',
  'js/core/dinoart.js?v=74',
  'js/core/evo.js?v=74',
  'js/core/modules.js?v=74',
  'js/core/ux.js?v=74',
  'js/modules/body/brain.js?v=74',
  'js/modules/body/digestion.js?v=74',
  'js/modules/body/heart.js?v=74',
  'js/modules/body/lungs.js?v=74',
  'js/modules/body/skeleton.js?v=74',
  'js/modules/earth/civ.js?v=74',
  'js/modules/earth/earthtime.js?v=74',
  'js/modules/earth/human.js?v=74',
  'js/modules/earth/layers.js?v=74',
  'js/modules/earth/lifeevo.js?v=74',
  'js/modules/earth/ocean.js?v=74',
  'js/modules/earth/relief.js?v=74',
  'js/modules/earth/volcano.js?v=74',
  'js/modules/mechanics/engine.js?v=74',
  'js/modules/mechanics/mechanics.js?v=74',
  'js/modules/space/bigbang.js?v=74',
  'js/modules/space/blackhole.js?v=74',
  'js/modules/space/explosions.js?v=74',
  'js/modules/space/gravity.js?v=74',
  'js/modules/tech/binary.js?v=74',
  'js/modules/tech/camera.js?v=74',
  'js/modules/tech/circuit.js?v=74',
  'js/modules/tech/phone.js?v=74',
  'js/modules/tech/solar.js?v=74',
  'js/modules/vehicles/aeroengine.js?v=74',
  'js/modules/vehicles/airplane.js?v=74',
  'js/modules/vehicles/car.js?v=74',
  'js/modules/vehicles/emotor.js?v=74',
  'js/modules/vehicles/train.js?v=74',
  'js/modules/space/seasons.js?v=74',
  'js/modules/space/moon.js?v=74',
  'js/modules/space/moontrip.js?v=74',
  'js/modules/space/isslife.js?v=74',
  'js/modules/space/constellations.js?v=74',
  'js/modules/space/scale.js?v=74',
  'js/modules/body/senses.js?v=74',
  'js/modules/body/muscles.js?v=74',
  'js/modules/body/blood.js?v=74',
  'js/modules/body/immune.js?v=74',
  'js/modules/body/teeth.js?v=74',
  'js/modules/body/growth.js?v=74',
  'js/modules/vehicles/helicopter.js?v=74',
  'js/modules/vehicles/boat.js?v=74',
  'js/modules/vehicles/rocketphys.js?v=74',
  'js/modules/vehicles/bicycle.js?v=74',
  'js/modules/mechanics/levers.js?v=74',
  'js/modules/tech/light.js?v=74',
  'js/modules/mechanics/magnets.js?v=74',
  'js/modules/tech/fridge.js?v=74',
  'js/modules/tech/internet.js?v=74',
  'js/modules/earth/dinosaurs.js?v=74',
  'js/modules/earth/watercycle.js?v=74',
  'js/modules/earth/weather.js?v=74',
  'js/modules/earth/plants.js?v=74',
  'js/modules/earth/habitats.js?v=74',
  'js/modules/earth/lifecycle.js?v=74',
  'js/modules/earth/worlddata.js?v=74',
  'js/modules/earth/worldmap.js?v=74',
  'js/modules/earth/tectonics.js?v=74',
  'js/modules/vehicles/planeevo.js?v=74',
  'js/modules/vehicles/carevo.js?v=74',
  'js/modules/body/germs.js?v=74',
  'img/cards/solar.jpg',
  'img/cards/bigbang.jpg',
  'img/cards/blackhole.jpg',
  'img/cards/supernova.jpg',
  'img/hub/space.jpg',
  'img/cards/m-aeroengine.jpg',
  'img/cards/m-airplane.jpg',
  'img/cards/m-binary.jpg',
  'img/cards/m-brain.jpg',
  'img/cards/m-camera.jpg',
  'img/cards/m-car.jpg',
  'img/cards/m-circuit.jpg',
  'img/cards/m-civ.jpg',
  'img/cards/m-digestion.jpg',
  'img/cards/m-earthtime.jpg',
  'img/cards/m-emotor.jpg',
  'img/cards/m-engine.jpg',
  'img/cards/m-gravity.jpg',
  'img/cards/m-heart.jpg',
  'img/cards/m-human.jpg',
  'img/cards/m-layers.jpg',
  'img/cards/m-lifeevo.jpg',
  'img/cards/m-lungs.jpg',
  'img/cards/m-mechanics.jpg',
  'img/cards/m-ocean.jpg',
  'img/cards/m-phone.jpg',
  'img/cards/m-relief.jpg',
  'img/cards/m-skeleton.jpg',
  'img/cards/m-solar.jpg',
  'img/cards/m-train.jpg',
  'img/cards/m-volcano.jpg',
  'img/cards/m-seasons.jpg',
  'img/cards/m-moon.jpg',
  'img/cards/m-moontrip.jpg',
  'img/cards/m-isslife.jpg',
  'img/cards/m-constellations.jpg',
  'img/cards/m-scale.jpg',
  'img/cards/m-senses.jpg',
  'img/cards/m-muscles.jpg',
  'img/cards/m-blood.jpg',
  'img/cards/m-immune.jpg',
  'img/cards/m-teeth.jpg',
  'img/cards/m-growth.jpg',
  'img/cards/m-helicopter.jpg',
  'img/cards/m-boat.jpg',
  'img/cards/m-rocketphys.jpg',
  'img/cards/m-bicycle.jpg',
  'img/cards/m-levers.jpg',
  'img/cards/m-light.jpg',
  'img/cards/m-magnets.jpg',
  'img/cards/m-fridge.jpg',
  'img/cards/m-internet.jpg',
  'img/cards/m-dinosaurs.jpg',
  'img/cards/m-watercycle.jpg',
  'img/cards/m-weather.jpg',
  'img/cards/m-plants.jpg',
  'img/cards/m-habitats.jpg',
  'img/cards/m-lifecycle.jpg',
  'img/cards/m-worldmap.jpg',
  'img/cards/m-tectonics.jpg',
  'img/cards/m-planeevo.jpg',
  'img/cards/m-carevo.jpg',
  'img/cards/m-germs.jpg',
  'manifest.webmanifest',
  'photos/credits.json',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable.png',
  'icons/apple-touch-icon.png'
];

/* fotografiile sunt luate din photos/credits.json, ca să nu le listăm aici */
async function cacheEverything() {
  const c = await caches.open(CACHE);
  await c.addAll(ASSETS);
  try {
    const res = await fetch('photos/credits.json', { cache: 'reload' });
    const list = Object.values(await res.json()).map((x) => 'photos/' + x.file);
    await Promise.all(list.map((u) => c.add(u).catch(() => { })));
  } catch (e) { /* fără poze, aplicația merge mai departe */ }
}

/* scenele 3D sunt mari (zeci de MB): se aduc după instalare, pe rând, ca să nu întârzie aplicația.
   Ce există deja în cache nu se mai descarcă. */
async function cache3D() {
  try {
    const c = await caches.open(CACHE), list = await (await fetch('documentar/offline.json', { cache: 'no-cache' })).json();
    for (const u of list) { if (!(await c.match(u, { ignoreSearch: true }))) await c.add(u).catch(() => { }); }
  } catch (e) { /* fără ele se folosesc desenele clasice */ }
}

self.addEventListener('install', (e) => {
  e.waitUntil(cacheEverything().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
      .then(() => { cache3D(); })   // fără să-l așteptăm: altfel pagina ar sta până se descarcă tot
  );
});

/* pagina, scripturile și stilurile: întâi rețeaua (ca să vezi mereu versiunea nouă),
   cu cache ca rezervă când nu e internet. Pozele și iconițele: întâi cache. */
function isCode(req) {
  const u = new URL(req.url);
  return req.mode === 'navigate' || /\.(html|js|css|webmanifest|json)$/.test(u.pathname) || u.pathname.endsWith('/');
}

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  if (e.request.mode === 'navigate') e.waitUntil(cache3D());   // dacă descărcarea a fost întreruptă, continuă la următoarea deschidere
  if (isCode(e.request)) {
    e.respondWith(
      fetch(e.request, { cache: 'no-cache' }).then((res) => {
        if (res && res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return res;
      }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || caches.match('index.html')))
    );
    return;
  }
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((hit) => {
      if (hit) return hit;
      return fetch(e.request).then((res) => {
        if (res && res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return res;
      }).catch(() => caches.match('index.html'));
    })
  );
});
