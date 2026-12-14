/* =========================================================================
   Gemeinsame Helfer für die Werbung auf der Startseite und den Spielseiten.
   Wird vor /ads.js bzw. /arcade-ads.js geladen.
   ========================================================================= */
window.ArcadeAdsCore = (function () {
  "use strict";

  var STORAGE_KEY = "arcade.consent.v1";
  var adsRequested = false;

  /* ----------------------------- storage ----------------------------- */

  function readConsent() {
    try {
      return window.localStorage.getItem(STORAGE_KEY);
    } catch (err) {
      return null;
    }
  }

  function storeConsent(value) {
    try {
      window.localStorage.setItem(STORAGE_KEY, value);
    } catch (err) {
      /* Privater Modus: dann gilt die Wahl nur für diese Seite. */
    }
  }

  // Speichert die Wahl. Ein Reload ist nötig, wenn Anzeigen vorher liefen:
  // AdSense lässt sich im laufenden Dokument nicht wieder entladen.
  function setConsent(current, next) {
    storeConsent(next);
    return current === "ads" && next !== "ads";
  }

  function clearConsent() {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch (err) {
      /* ignore */
    }
  }

  /* ------------------------------ config ----------------------------- */

  function hasAdsense(cfg) {
    return (
      cfg.provider === "adsense" &&
      typeof cfg.client === "string" &&
      cfg.client.indexOf("ca-pub-") === 0
    );
  }

  function formatOf(cfg, name) {
    return (cfg.formats && cfg.formats[name]) || "auto";
  }

  function loadAdsense(cfg) {
    if (adsRequested || !hasAdsense(cfg)) return;
    adsRequested = true;
    var script = document.createElement("script");
    script.async = true;
    script.crossOrigin = "anonymous";
    script.src =
      "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" +
      encodeURIComponent(cfg.client);
    document.head.appendChild(script);
  }

  /* ------------------------------- slots ----------------------------- */

  function createAd(cfg, unit, format) {
    var ins = document.createElement("ins");
    ins.className = "adsbygoogle";
    ins.style.display = "block";
    ins.setAttribute("data-ad-client", cfg.client);
    ins.setAttribute("data-ad-slot", unit);
    ins.setAttribute("data-ad-format", format);
    // Nur der Standardblock regelt die Breite selbst.
    if (format !== "autorelaxed") {
      ins.setAttribute("data-full-width-responsive", "true");
    }
    return ins;
  }

  // Google setzt data-ad-status, sobald klar ist, ob eine Anzeige kommt.
  // Ohne Anzeige bleibt sonst ein leeres weißes Feld stehen.
  function onStatus(ins, callback) {
    if (!window.MutationObserver) return;
    function check() {
      var status = ins.getAttribute("data-ad-status");
      if (status !== "filled" && status !== "unfilled") return;
      observer.disconnect();
      callback(status);
    }
    var observer = new MutationObserver(check);
    observer.observe(ins, { attributes: true, attributeFilter: ["data-ad-status"] });
    check();
  }

  function request(cfg) {
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (err) {
      /* AdSense blockiert. */
    }
    loadAdsense(cfg);
  }

  /* ------------------------------ helpers ---------------------------- */

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  return {
    readConsent: readConsent,
    setConsent: setConsent,
    clearConsent: clearConsent,
    hasAdsense: hasAdsense,
    formatOf: formatOf,
    createAd: createAd,
    onStatus: onStatus,
    request: request,
    el: el,
  };
})();
