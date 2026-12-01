"use strict";
// Network first, so updates arrive at once; the cache keeps the club working offline.
const CACHE = "tafelclub-v5";
const CORE = ["./", "index.html", "club.css", "club.js", "site.webmanifest", "assets/axolotl.jpg", "assets/berry.jpg", "assets/bunny.jpg", "assets/club/aardbeienplop-xl.jpg", "assets/club/appelslijm-xl.jpg", "assets/club/axo-met-sterren.jpg", "assets/club/axo-xl.jpg", "assets/club/blueberry-blob.jpg", "assets/club/boba-kameleon.jpg", "assets/club/boba-xl.jpg", "assets/club/boe-op-loge.jpg", "assets/club/bunny-bliksem.jpg", "assets/club/capybara-in-hoodie.jpg", "assets/club/confettiplop.jpg", "assets/club/cupcake-beertje.jpg", "assets/club/cupcake-xl.jpg", "assets/club/denkpup.jpg", "assets/club/disco-dottie.jpg", "assets/club/doorzichtig-slijmpotje.jpg", "assets/club/glitter-supernova.jpg", "assets/club/glitterpot-xl.jpg", "assets/club/gouden-pootjestopper.jpg", "assets/club/groene-pootjeshanger.jpg", "assets/club/groepjesbakje.jpg", "assets/club/haai-mochi.jpg", "assets/club/hartje-met-bril.jpg", "assets/club/het-kladblok.jpg", "assets/club/jelly-raket.jpg", "assets/club/lampje-aan.jpg", "assets/club/llama-met-beat.jpg", "assets/club/medaille-van-pip.jpg", "assets/club/mini-geluksmachine.jpg", "assets/club/minidonut-in-een-bakje.jpg", "assets/club/mint-melkpakje.jpg", "assets/club/nachtpoes.jpg", "assets/club/open-pootjesboek.jpg", "assets/club/paars-uitlegbord.jpg", "assets/club/paarse-dobbelsteen.jpg", "assets/club/panda-patch.jpg", "assets/club/pinguin-met-pet.jpg", "assets/club/pip-in-de-mix.jpg", "assets/club/pip-legt-uit.jpg", "assets/club/pips-tasje.jpg", "assets/club/planeet-pink.jpg", "assets/club/puppypotlood.jpg", "assets/club/puppys-speelbot.jpg", "assets/club/puppys-trofeefeest.jpg", "assets/club/regenboogmaan.jpg", "assets/club/regenboogwolk-xl.jpg", "assets/club/rol-dino.jpg", "assets/club/rollende-pip.jpg", "assets/club/roze-cadeautas.jpg", "assets/club/roze-gummie.jpg", "assets/club/ruimte-donut-xl.jpg", "assets/club/ruimteblob.jpg", "assets/club/skate-pip.jpg", "assets/club/slaapster.jpg", "assets/club/slakkenschelp.jpg", "assets/club/slime-high-five.jpg", "assets/club/slimeschat.jpg", "assets/club/sproetenzwam.jpg", "assets/club/squishy-arcade.jpg", "assets/club/squishy-route.jpg", "assets/club/squishykroon.jpg", "assets/club/ster-octopus.jpg", "assets/club/sterrenspeurder.jpg", "assets/club/sterrenstapel.jpg", "assets/club/sterrenzandloper.jpg", "assets/club/strikverrassing.jpg", "assets/club/vleermuis-mochi.jpg", "assets/club/walvis-xl.jpg", "assets/donut.jpg", "assets/ghost.jpg", "assets/glitter.jpg", "assets/gym/axos-sprong.jpg", "assets/gym/beertje-koprol.jpg", "assets/gym/bunny-op-de-vloer.jpg", "assets/gym/dino-landt.jpg", "assets/gym/foxy-radslag.jpg", "assets/gym/handstand-kat.jpg", "assets/gym/kat-aan-de-brug.jpg", "assets/gym/kikker-klapt.jpg", "assets/gym/krijtpootjes.jpg", "assets/gym/pauze-met-ster.jpg", "assets/gym/pip-op-de-balk.jpg", "assets/gym/pip-op-het-podium.jpg", "assets/gym/pips-turnster.jpg", "assets/gym/squishy-turnbeker.jpg", "assets/gym/squishy-turnhal.jpg", "assets/gym/turnlusjes.jpg", "assets/gym/turnmedaille.jpg", "assets/gym/turnster.jpg", "assets/gym/turntas.jpg", "assets/hero.jpg", "assets/icon-192.png", "assets/icon-512.png", "assets/jar.jpg", "assets/mark.jpg", "assets/paw.jpg", "assets/planet.jpg", "assets/puppy.jpg", "assets/shades.jpg", "assets/shroom.jpg", "assets/slime.jpg", "assets/star.jpg", "assets/trophy.jpg"];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== location.origin) return;
  event.respondWith(fetch(request).then(response => {
    if (response.ok) {
      const copy = response.clone();
      caches.open(CACHE).then(cache => cache.put(request, copy));
    }
    return response;
  }).catch(() => caches.match(request, { ignoreSearch: true })));
});
