/* =========================================================================
   Arcade-Werbung für die Spielseiten.

   Nutzt dieselbe Konfiguration (/ads.config.js) und dieselbe Einwilligung
   (localStorage-Schlüssel "arcade.consent.v1") wie die Startseite.
   Google AdSense wird erst geladen, nachdem der Spieler zugestimmt hat.
   Ohne Zustimmung oder ohne Publisher-ID erscheint ein eigener Hinweis
   auf ein anderes Arcade-Spiel. Es wird dann nichts nachgeladen.

   Einbau in ein Spiel:
     <div class="game-ad" data-arcade-ad="menu"></div>
     <script src="/ads.config.js" defer></script>
     <script src="/arcade-ads.js" defer></script>
   ========================================================================= */
(function () {
  "use strict";

  if (window.__ARCADE_ADS_READY__) return;
  window.__ARCADE_ADS_READY__ = true;

  var cfg = window.ARCADE_ADS;
  if (!cfg) return;

  var STORAGE_KEY = "arcade.consent.v1";
  var CONSENT_ADS = "ads";
  var CONSENT_NONE = "none";

  var isGerman = /^de\b/i.test(document.documentElement.lang || "");
  var text = isGerman
    ? {
        kicker: "WERBUNG & DATENSCHUTZ",
        copy:
          "Diese Spiele sind kostenlos. Wenn du zustimmst, zeigt Google hier " +
          "Anzeigen und kann Cookies auf deinem Gerät speichern. Wenn du " +
          "ablehnst, wird kein Werbe-Skript geladen.",
        allow: "Zustimmen",
        essential: "Nur nötige",
        settings: "Werbe-Einstellungen",
        later: "Später änderbar unter „Werbe-Einstellungen“",
        privacy: "Datenschutz",
        imprint: "Impressum",
        adLabel: "ANZEIGE",
        promoKicker: "AUS DER ARCADE",
        promoText: "Kostenlos im Browser. Kein Download, keine Anmeldung.",
        promoButton: "Jetzt spielen",
      }
    : {
        kicker: "ADS & PRIVACY",
        copy:
          "These games are free. If you agree, Google shows ads here and may " +
          "store cookies on your device. If you decline, no ad script loads.",
        allow: "Allow ads",
        essential: "Essential only",
        settings: "Ad settings",
        later: "Change this later under \u201cAd settings\u201d",
        privacy: "Privacy",
        imprint: "Imprint",
        adLabel: "ADVERTISEMENT",
        promoKicker: "MORE FROM THE ARCADE",
        promoText: "Free in your browser. No download, no login.",
        promoButton: "Play now",
      };

  var PROMOS = [
    {
      name: "Neon Nook",
      href: "https://gewinnernoah.github.io/neon-nook/",
      path: "/neon-nook/",
    },
    {
      name: "Blackout Stage",
      href: "https://gewinnernoah.github.io/blackout-stage/",
      path: "/blackout-stage/",
    },
    {
      name: "HiveBreaker",
      href: "https://gewinnernoah.github.io/hivebreaker/",
      path: "/hivebreaker/",
    },
    {
      name: "Boo & Breakfast",
      href: "https://gewinnernoah.github.io/boo-and-breakfast/",
      path: "/boo-and-breakfast/",
    },
  ];

  var hosts = [];
  var banner = null;
  var consent = readConsent();
  var adsRequested = false;
  var observer = null;
  var retryTimer = 0;
  var resizeBound = false;

  var STYLE = [
    "[data-arcade-ad]{box-sizing:border-box}",
    ".arcade-ad{--arcade-accent:#ffcf82;position:relative;display:block;box-sizing:border-box;",
    "padding:10px 12px 8px;border:1px solid rgba(255,255,255,.12);",
    "border-radius:14px;background:rgba(8,6,14,.58);color:#f5f1e8;",
    'font-family:ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;',
    "font-size:13px;line-height:1.45;font-weight:400;text-align:left;text-transform:none;",
    "letter-spacing:normal;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);",
    "box-shadow:0 10px 30px rgba(0,0,0,.22),inset 0 1px 0 rgba(255,255,255,.04)}",
    ".arcade-ad *{box-sizing:border-box}",
    ".arcade-ad-tag{display:block;margin:0 0 6px;",
    "font:700 8px/1 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.22em;",
    "color:rgba(245,241,232,.42);text-transform:uppercase}",
    ".arcade-ad-body{min-height:64px;display:flex;flex-direction:column;justify-content:center;",
    "gap:8px;overflow:hidden}",
    ".arcade-ad-body ins{display:block;width:100%;min-height:60px}",
    ".arcade-promo-kicker{margin:0 0 4px;",
    "font:700 8px/1.2 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.2em;",
    "text-transform:uppercase;color:var(--arcade-accent)}",
    ".arcade-promo-title{margin:0;font-size:16px;line-height:1.2;font-weight:700;",
    "letter-spacing:-.01em;color:#fff8ea}",
    ".arcade-promo-text{margin:3px 0 0;font-size:12px;line-height:1.45;",
    "color:rgba(245,241,232,.66)}",
    ".arcade-promo-row{display:flex;align-items:center;justify-content:space-between;",
    "gap:12px 20px;flex-wrap:wrap}",
    ".arcade-promo-copy{min-width:0;flex:1 1 260px}",
    ".arcade-ad-foot{display:flex;align-items:center;gap:14px;margin:0;flex-wrap:wrap}",
    ".arcade-promo-cta{font-size:11px;font-weight:700;letter-spacing:.06em;",
    "color:var(--arcade-accent);text-decoration:none}",
    ".arcade-promo-cta:hover{text-decoration:underline}",
    ".arcade-ad-meta{display:flex;flex-wrap:wrap;align-items:center;gap:3px 9px;",
    "margin-top:9px;font-size:11px;line-height:1.45;",
    "color:rgba(245,241,232,.62)}",
    ".arcade-ad-meta a{color:inherit;text-decoration:none;",
    "border-bottom:1px solid rgba(245,241,232,.28)}",
    ".arcade-ad-meta a:hover{color:#fff8ea;border-bottom-color:currentColor}",
    ".arcade-ad-dot{color:rgba(245,241,232,.25)}",
    ".arcade-ad-settings{appearance:none;-webkit-appearance:none;margin:0;",
    "padding:0;border:0;border-bottom:1px solid rgba(245,241,232,.28);",
    "background:none;color:inherit;font-family:inherit;font-size:11px;",
    "line-height:1.45;font-weight:400;letter-spacing:normal;",
    "text-decoration:none;cursor:pointer;text-transform:none}",
    ".arcade-ad-settings:hover{color:#fff8ea;border-bottom-color:currentColor}",
    ".arcade-ad-settings:focus-visible{outline:2px solid var(--arcade-accent);",
    "outline-offset:3px;border-radius:3px}",
    ".arcade-consent{position:fixed;left:0;right:0;bottom:0;z-index:2147483000;display:flex;",
    "justify-content:center;padding:12px 12px calc(12px + env(safe-area-inset-bottom,0px));",
    "pointer-events:none;font-family:ui-sans-serif,system-ui,-apple-system,",
    '"Segoe UI",Roboto,Arial,sans-serif}',
    ".arcade-consent[hidden]{display:none!important}",
    ".arcade-consent-card{pointer-events:auto;box-sizing:border-box;width:min(580px,100%);",
    "padding:16px 18px 14px;border:1px solid rgba(255,255,255,.16);border-radius:16px;",
    "background:rgba(10,8,15,.96);box-shadow:0 24px 60px rgba(0,0,0,.6);color:#f6f2e9;",
    "text-align:left;text-transform:none;letter-spacing:normal}",
    ".arcade-consent-kicker{margin:0 0 6px;",
    "font:700 9px/1.2 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.2em;",
    "color:#ffcf82;text-transform:uppercase}",
    ".arcade-consent-copy{margin:0 0 12px;font-size:13px;line-height:1.5;",
    "color:rgba(246,242,233,.82)}",
    ".arcade-consent-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center}",
    ".arcade-btn{appearance:none;-webkit-appearance:none;display:inline-flex;align-items:center;",
    "justify-content:center;min-height:40px;margin:0;padding:0 16px;border-radius:10px;",
    "border:1px solid transparent;font-family:inherit;font-size:13px;font-weight:700;",
    "letter-spacing:.01em;text-transform:none;cursor:pointer;",
    "transition:background .15s ease,border-color .15s ease}",
    ".arcade-btn-primary{background:#f4ce84;border-color:#f4ce84;color:#171019}",
    ".arcade-btn-primary:hover{background:#ffdda0;border-color:#ffdda0}",
    ".arcade-btn-quiet{background:transparent;border-color:rgba(255,255,255,.24);color:#f6f2e9}",
    ".arcade-btn-quiet:hover{border-color:rgba(255,255,255,.5);background:rgba(255,255,255,.05)}",
    ".arcade-btn:focus-visible{outline:2px solid #5ff2d0;outline-offset:2px}",
    ".arcade-consent-foot{display:flex;flex-wrap:wrap;gap:6px;align-items:baseline;",
    "margin:10px 0 0;font-size:10.5px;line-height:1.5;color:rgba(246,242,233,.45)}",
    ".arcade-consent-dot{color:rgba(246,242,233,.25)}",
    ".arcade-consent-link{color:rgba(246,242,233,.8);text-decoration:underline;",
    "text-underline-offset:2px}",
    ".arcade-consent-link:hover{color:#fff}",
    "@media (max-width:480px){.arcade-consent-actions .arcade-btn{flex:1 1 140px}",
    ".arcade-consent-card{padding:14px}.arcade-consent-copy{font-size:12.5px}}",
    "@media (prefers-reduced-motion:reduce){.arcade-btn{transition:none}}",
  ].join("");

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

  function clearConsent() {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch (err) {
      /* ignore */
    }
  }

  /* ------------------------------ config ----------------------------- */

  function hasAdsense() {
    return (
      cfg.provider === "adsense" &&
      typeof cfg.client === "string" &&
      cfg.client.indexOf("ca-pub-") === 0
    );
  }

  function adUnit(name) {
    var slots = cfg.slots || {};
    var unit = slots[name];
    // Ein Anzeigenblock darf auf mehreren Seiten laufen. Ohne eigenen
    // Menü-Block fällt die Spielseite auf den oberen Block der Startseite zurück.
    if (!unit && name === "menu") unit = slots.top;
    return typeof unit === "string" ? unit : "";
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

  /* ------------------------------ helpers ---------------------------- */

  function injectStyles() {
    if (document.getElementById("arcade-ads-style")) return;
    var style = document.createElement("style");
    style.id = "arcade-ads-style";
    style.textContent = STYLE;
    document.head.appendChild(style);
  }

  function el(tag, className, label) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (label) node.textContent = label;
    return node;
  }

  function settingsButton() {
    var button = el("button", "arcade-ad-settings", text.settings);
    button.type = "button";
    button.setAttribute("data-arcade-ad-settings", "");
    return button;
  }

  function metaRow() {
    var meta = el("div", "arcade-ad-meta");
    var privacy = el("a", "", text.privacy);
    privacy.href = "/datenschutz.html";
    privacy.target = "_blank";
    privacy.rel = "noopener";
    var imprint = el("a", "", text.imprint);
    imprint.href = "/impressum.html";
    imprint.target = "_blank";
    imprint.rel = "noopener";
    meta.appendChild(privacy);
    meta.appendChild(el("span", "arcade-ad-dot", "·"));
    meta.appendChild(imprint);
    meta.appendChild(el("span", "arcade-ad-dot", "·"));
    meta.appendChild(settingsButton());
    return meta;
  }

  function promoForPage() {
    var path = window.location.pathname;
    var list = PROMOS.filter(function (promo) {
      return path.indexOf(promo.path) !== 0;
    });
    if (!list.length) return null;
    // Feste Auswahl pro Seite: kein Wechsel bei jedem Neuzeichnen.
    var seed = 0;
    for (var i = 0; i < path.length; i += 1) seed = (seed + path.charCodeAt(i)) % 997;
    return list[seed % list.length];
  }

  function isVisible(node) {
    if (!node.isConnected) return false;
    var box = node.getBoundingClientRect();
    return box.width > 40 && box.height > 0;
  }

  /* ------------------------------ banner ----------------------------- */

  function buildBanner() {
    if (banner) return banner;

    banner = el("div", "arcade-consent");
    banner.hidden = true;
    banner.setAttribute("data-arcade-consent", "");

    var card = el("div", "arcade-consent-card");
    card.setAttribute("role", "dialog");
    card.setAttribute("aria-labelledby", "arcade-consent-title");
    card.setAttribute("aria-describedby", "arcade-consent-copy");

    var kicker = el("p", "arcade-consent-kicker", text.kicker);
    kicker.id = "arcade-consent-title";

    var copy = el("p", "arcade-consent-copy", text.copy);
    copy.id = "arcade-consent-copy";

    var actions = el("div", "arcade-consent-actions");
    var allow = el("button", "arcade-btn arcade-btn-primary", text.allow);
    allow.type = "button";
    allow.setAttribute("data-arcade-choice", CONSENT_ADS);
    var essential = el("button", "arcade-btn arcade-btn-quiet", text.essential);
    essential.type = "button";
    essential.setAttribute("data-arcade-choice", CONSENT_NONE);
    actions.appendChild(allow);
    actions.appendChild(essential);

    var foot = el("p", "arcade-consent-foot");
    var privacy = el("a", "arcade-consent-link", text.privacy);
    privacy.href = "/datenschutz.html";
    privacy.target = "_blank";
    privacy.rel = "noopener";
    foot.appendChild(privacy);
    foot.appendChild(el("span", "arcade-consent-dot", "·"));
    foot.appendChild(el("span", "", text.later));

    card.appendChild(kicker);
    card.appendChild(copy);
    card.appendChild(actions);
    card.appendChild(foot);
    banner.appendChild(card);
    document.body.appendChild(banner);
    return banner;
  }

  function needsChoice() {
    return (
      cfg.consentRequired !== false &&
      consent !== CONSENT_ADS &&
      consent !== CONSENT_NONE
    );
  }

  function syncBanner() {
    if (!needsChoice()) {
      if (banner) banner.hidden = true;
      return;
    }
    buildBanner();
    if (banner.hidden) {
      banner.hidden = false;
      // Fokus auf die Zustimmung setzen, damit Tastaturspieler sie finden.
      var allow = banner.querySelector("[data-arcade-choice='ads']");
      if (allow) {
        try {
          allow.focus({ preventScroll: true });
        } catch (err) {
          /* ignore */
        }
      }
    }
  }

  /* ------------------------------- slots ----------------------------- */

  function renderPromo(host, promo) {
    host.classList.remove("is-live");
    host.classList.add("is-house");
    var row = el("div", "arcade-promo-row");
    var copy = el("div", "arcade-promo-copy");
    copy.appendChild(el("p", "arcade-promo-kicker", text.promoKicker));

    if (!promo) {
      copy.appendChild(el("p", "arcade-promo-title", "Arcade"));
      copy.appendChild(el("p", "arcade-promo-text", text.promoText));
      row.appendChild(copy);
      host.appendChild(row);
      host.appendChild(metaRow());
      return;
    }

    copy.appendChild(el("p", "arcade-promo-title", promo.name));
    copy.appendChild(el("p", "arcade-promo-text", text.promoText));
    row.appendChild(copy);

    var foot = el("div", "arcade-ad-foot");
    var link = el("a", "arcade-promo-cta", text.promoButton + " →");
    link.href = promo.href;
    foot.appendChild(link);
    row.appendChild(foot);

    host.appendChild(row);
    host.appendChild(metaRow());
  }

  // Google setzt data-ad-status, sobald klar ist, ob eine Anzeige kommt.
  // Ohne Anzeige bleibt sonst ein leeres weißes Feld stehen. Dann zeigt die
  // Fläche wieder den eigenen Hinweis.
  function backfillAd(host, ins) {
    if (!window.MutationObserver) return;
    function apply() {
      var status = ins.getAttribute("data-ad-status");
      if (status === "filled") {
        observer.disconnect();
        return;
      }
      if (status !== "unfilled") return;
      observer.disconnect();
      if (!ins.isConnected) return;
      host.classList.remove("is-live");
      host.classList.add("is-house");
      host.replaceChildren();
      renderPromo(host, promoForPage());
    }
    var observer = new MutationObserver(apply);
    observer.observe(ins, { attributes: true, attributeFilter: ["data-ad-status"] });
    apply();
  }

  function renderAd(host, unit, format) {
    host.classList.remove("is-house");
    host.classList.add("is-live");
    host.appendChild(el("span", "arcade-ad-tag", text.adLabel));

    var body = el("div", "arcade-ad-body");
    var ins = document.createElement("ins");
    ins.className = "adsbygoogle";
    ins.style.display = "block";
    ins.style.width = "100%";
    ins.setAttribute("data-ad-client", cfg.client);
    ins.setAttribute("data-ad-slot", unit);
    ins.setAttribute("data-ad-format", format);
    // Nur der Standardblock regelt die Breite selbst.
    if (format !== "autorelaxed") {
      ins.setAttribute("data-full-width-responsive", "true");
    }
    body.appendChild(ins);
    host.appendChild(body);

    host.appendChild(metaRow());

    backfillAd(host, ins);
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (err) {
      /* AdSense blockiert: die Fläche bleibt dann leer. */
    }
    loadAdsense();
  }

  function fill(host) {
    if (host.getAttribute("data-arcade-filled") === "1") return;

    var name = host.getAttribute("data-arcade-ad") || "menu";
    var unit = adUnit(name);
    var format = (cfg.formats && cfg.formats[name]) || "auto";
    var useAd = consent === CONSENT_ADS && hasAdsense() && unit;

    // AdSense braucht eine sichtbare Fläche. Das Menü ist beim Start noch
    // ausgeblendet, deshalb wird später erneut gefüllt.
    if (useAd && !isVisible(host)) return;

    host.replaceChildren();
    if (useAd) renderAd(host, unit, format);
    else renderPromo(host, promoForPage());

    host.setAttribute("data-arcade-filled", "1");
    maybeStopWatching();
  }

  function fillAll() {
    hosts.forEach(fill);
  }

  function resetSlots() {
    hosts.forEach(function (host) {
      host.removeAttribute("data-arcade-filled");
      host.classList.remove("is-house", "is-live");
      host.replaceChildren();
    });
    watch();
    fillAll();
  }

  /* ------------------------------ watching --------------------------- */

  function scheduleFill() {
    if (retryTimer) return;
    retryTimer = window.setTimeout(function () {
      retryTimer = 0;
      fillAll();
    }, 120);
  }

  function maybeStopWatching() {
    if (!observer) return;
    var waiting = hosts.some(function (host) {
      return host.getAttribute("data-arcade-filled") !== "1";
    });
    if (!waiting) {
      observer.disconnect();
      observer = null;
    }
  }

  function watch() {
    if (observer || !window.MutationObserver) return;
    observer = new MutationObserver(scheduleFill);
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["class", "style", "hidden", "aria-hidden"],
    });
    if (!resizeBound) {
      resizeBound = true;
      window.addEventListener("resize", scheduleFill, { passive: true });
    }
  }

  /* ------------------------------ choices ---------------------------- */

  function choose(value) {
    var wasAds = consent === CONSENT_ADS;
    consent = value;
    storeConsent(value);

    // AdSense lässt sich nicht im laufenden Dokument entladen. Ein Neuladen
    // stoppt das Skript und seine Anfragen wirklich.
    if (wasAds && value !== CONSENT_ADS) {
      window.location.reload();
      return;
    }

    syncBanner();
    resetSlots();
  }

  function openSettings() {
    clearConsent();
    // Neu laden, damit die Seite ohne Werbe-Skript startet.
    window.location.reload();
  }

  function bind() {
    if (banner) {
      banner.addEventListener("click", function (event) {
        var choice = event.target.closest("[data-arcade-choice]");
        if (choice) choose(choice.getAttribute("data-arcade-choice"));
      });
    }

    document.addEventListener("click", function (event) {
      var opener = event.target.closest("[data-arcade-ad-settings]");
      if (!opener) return;
      event.preventDefault();
      openSettings();
    });
  }

  /* ------------------------------- start ----------------------------- */

  function init() {
    hosts = Array.prototype.slice.call(
      document.querySelectorAll("[data-arcade-ad]")
    );
    if (!hosts.length) return;

    injectStyles();
    hosts.forEach(function (host) {
      host.classList.add("arcade-ad");
    });

    buildBanner();
    bind();
    syncBanner();
    watch();
    fillAll();
    // AdSense lädt erst, wenn eine Fläche einen echten Anzeigenblock zeigt
    // (in renderAd). Ohne Slot-ID bleibt es beim House-Hinweis.
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
