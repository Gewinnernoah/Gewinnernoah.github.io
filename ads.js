/* =========================================================================
   Arcade-Werbung: lädt Google AdSense nur nach Zustimmung.
   Ohne Zustimmung oder ohne konfigurierte IDs erscheint ein House-Hinweis.
   ========================================================================= */
(function () {
  "use strict";

  var cfg = window.ARCADE_ADS || {};
  // Same key and choices as /arcade-ads.js on the game pages.
  var STORAGE_KEY = "arcade.consent.v1";
  var slots = Array.prototype.slice.call(document.querySelectorAll("[data-ad-slot]"));
  var banner = document.querySelector("[data-consent]");
  var consent = null;
  var adsRequested = false;
  var watchers = new Map();

  try {
    consent = window.localStorage.getItem(STORAGE_KEY);
  } catch (err) {
    consent = null;
  }

  function store(value) {
    try {
      window.localStorage.setItem(STORAGE_KEY, value);
    } catch (err) {
      /* Privater Modus: dann gilt die Wahl nur für diese Seite. */
    }
  }

  function hasAdsense() {
    return (
      cfg.provider === "adsense" &&
      typeof cfg.client === "string" &&
      cfg.client.indexOf("ca-pub-") === 0
    );
  }

  function loadAdsense() {
    if (adsRequested || !hasAdsense()) return;
    adsRequested = true;
    var script = document.createElement("script");
    script.async = true;
    script.crossOrigin = "anonymous";
    script.src =
      "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" +
      encodeURIComponent(cfg.client);
    document.head.appendChild(script);
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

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

  // Google setzt data-ad-status, sobald klar ist, ob eine Anzeige kommt.
  // Ohne Anzeige bleibt sonst ein leeres weißes Feld stehen. Dann zeigt die
  // Fläche wieder den eigenen Hinweis.
  function backfill(slot, ins, index) {
    if (!window.MutationObserver) return;
    var observer = new MutationObserver(function () {
      var status = ins.getAttribute("data-ad-status");
      if (status === "filled") {
        slot.setAttribute("data-ad-result", "filled");
        observer.disconnect();
        return;
      }
      if (status !== "unfilled") return;
      observer.disconnect();
      if (!ins.isConnected) return;
      slot.setAttribute("data-ad-result", "unfilled");
      slot.replaceChildren(houseAd(index));
    });
    observer.observe(ins, { attributes: true, attributeFilter: ["data-ad-status"] });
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
    var ins = document.createElement("ins");
    ins.className = "adsbygoogle";
    ins.style.display = "block";
    ins.setAttribute("data-ad-client", cfg.client);
    ins.setAttribute("data-ad-slot", adSlot);
    ins.setAttribute("data-ad-format", format);
    // Nur der Standardblock regelt die Breite selbst.
    if (format !== "autorelaxed") {
      ins.setAttribute("data-full-width-responsive", "true");
    }
    slot.setAttribute("data-ad-result", "pending");
    slot.replaceChildren(ins);
    backfill(slot, ins, index);
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (err) {
      /* AdSense blockiert: dann bleibt die Fläche leer. */
    }
    loadAdsense();
  }

  function render(slot, index) {
    var name = slot.getAttribute("data-ad-slot");
    var adSlot = cfg.slots && cfg.slots[name];
    var format = (cfg.formats && cfg.formats[name]) || "auto";

    if (consent === "ads" && hasAdsense() && adSlot) {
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
    store(value);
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
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch (err) {
        /* ignore */
      }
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
