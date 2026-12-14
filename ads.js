/* =========================================================================
   Arcade-Werbung: lädt Google AdSense nur nach Zustimmung.
   Ohne Zustimmung oder ohne konfigurierte IDs erscheint ein House-Hinweis.
   Gemeinsame Helfer: /ads-core.js
   ========================================================================= */
(function () {
  "use strict";

  var cfg = window.ARCADE_ADS || {};
  var core = window.ArcadeAdsCore;
  if (!core) return;

  var el = core.el;
  var slots = Array.prototype.slice.call(document.querySelectorAll("[data-ad-slot]"));
  var banner = document.querySelector("[data-consent]");
  var consent = core.readConsent();
  var watchers = new Map();

  function houseAd(index) {
    var list = Array.isArray(cfg.house) ? cfg.house : [];
    var promo = list.length ? list[index % list.length] : null;
    var box = el("div", "house-ad");

    if (!promo) {
      box.appendChild(el("p", "house-kicker", "ANZEIGENPLATZ"));
      box.appendChild(
        el("p", "house-text", "Hier kann später eine Anzeige stehen.")
      );
      return box;
    }

    box.appendChild(el("p", "house-kicker", promo.kicker || "AUS DER ARCADE"));
    box.appendChild(el("p", "house-title", promo.title || ""));
    box.appendChild(el("p", "house-text", promo.text || ""));

    if (promo.href) {
      var link = el("a", "house-cta", (promo.cta || "Ansehen") + " →");
      link.href = promo.href;
      link.rel = "noopener";
      box.appendChild(link);
    }

    return box;
  }

  function backfill(slot, ins, index) {
    core.onStatus(ins, function (status) {
      slot.setAttribute("data-ad-result", status);
      if (status !== "unfilled" || !ins.isConnected) return;
      slot.replaceChildren(houseAd(index));
    });
  }

  function unwatch(slot) {
    var observer = watchers.get(slot);
    if (!observer) return;
    observer.disconnect();
    watchers.delete(slot);
  }

  function nearViewport(slot) {
    var box = slot.getBoundingClientRect();
    return box.top < window.innerHeight + 400 && box.bottom > -400;
  }

  // Eine Anzeige weit unter dem Inhalt lädt Google erst beim Scrollen. Bis
  // dahin bleibt der eigene Hinweis stehen, statt eines großen weißen Felds.
  function watchNear(slot, index, adSlot, format) {
    if (typeof IntersectionObserver !== "function") {
      renderAd(slot, index, adSlot, format);
      return;
    }
    if (watchers.has(slot)) return;
    var observer = new IntersectionObserver(
      function (entries) {
        var visible = entries.some(function (entry) {
          return entry.isIntersecting;
        });
        if (!visible) return;
        unwatch(slot);
        if (consent !== "ads") return;
        renderAd(slot, index, adSlot, format);
      },
      { rootMargin: "400px 0px" }
    );
    watchers.set(slot, observer);
    observer.observe(slot);
  }

  function renderAd(slot, index, adSlot, format) {
    var ins = core.createAd(cfg, adSlot, format);
    slot.setAttribute("data-ad-result", "pending");
    slot.replaceChildren(ins);
    backfill(slot, ins, index);
    core.request(cfg);
  }

  function render(slot, index) {
    var name = slot.getAttribute("data-ad-slot");
    var adSlot = cfg.slots && cfg.slots[name];
    var format = core.formatOf(cfg, name);

    if (consent === "ads" && core.hasAdsense(cfg) && adSlot) {
      if (nearViewport(slot)) {
        renderAd(slot, index, adSlot, format);
      } else {
        slot.replaceChildren(houseAd(index));
        watchNear(slot, index, adSlot, format);
      }
      return;
    }

    unwatch(slot);
    slot.removeAttribute("data-ad-result");
    slot.replaceChildren(houseAd(index));
  }

  function renderAll() {
    slots.forEach(function (slot, index) {
      render(slot, index);
    });
  }

  function syncBanner() {
    if (!banner) return;
    var needsChoice = cfg.consentRequired !== false && consent !== "ads" && consent !== "none";
    banner.hidden = !needsChoice;
  }

  function choose(value) {
    var wasAds = consent === "ads";
    consent = value;
    core.storeConsent(value);
    // AdSense cannot be unloaded in place. Reload so a withdrawn consent
    // really stops the ad script and its requests.
    if (wasAds && value !== "ads") {
      window.location.reload();
      return;
    }
    syncBanner();
    renderAll();
  }

  function init() {
    // AdSense lädt erst, wenn eine Fläche einen echten Anzeigenblock zeigt
    // (in render). Ohne Slot-ID bleibt es beim House-Hinweis.
    syncBanner();
    renderAll();

    if (banner) {
      banner.addEventListener("click", function (event) {
        var choice = event.target.closest("[data-consent-choice]");
        if (choice) choose(choice.getAttribute("data-consent-choice"));
      });
    }

    document.addEventListener("click", function (event) {
      var opener = event.target.closest("[data-consent-open]");
      if (!opener) return;
      event.preventDefault();
      core.clearConsent();
      // Start clean without the ad script, then show the banner again.
      window.location.reload();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
