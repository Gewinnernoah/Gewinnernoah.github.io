/* =========================================================================
   Arcade-Leiste in den Spielmenüs: Knopf zur Startseite und Link zu den
   Spielständen.

   Wird nur auf der Arcade-Domain geladen. Auf anderen Plattformen bleibt
   die Fläche leer, damit kein toter Link entsteht.
   ========================================================================= */
(function () {
  "use strict";

  var host = window.location.hostname;
  var allowed =
    host === "gewinnernoah.github.io" ||
    host === "127.0.0.1" ||
    host === "localhost";
  if (!allowed) return;

  var mounts = document.querySelectorAll("[data-arcade-saves]");
  if (!mounts.length) return;

  var german = /^de\b/i.test(document.documentElement.lang || "");
  var homeLabel = german ? "\u2190 Startseite" : "\u2190 Home";
  var homeAria = german
    ? "Zurück zur Startseite der Arcade"
    : "Back to the arcade home page";

  /* Der Knopf ist 32 px hoch, damit er auf Touch-Geräten gut zu treffen ist.
     Die negativen vertikalen Abstände lassen die Fußzeile trotzdem so hoch
     wie bisher, damit z. B. PRISMA in 1280x720 ohne Scrollen passt. */
  var style = document.createElement("style");
  style.textContent = [
    "[data-arcade-saves]{display:inline-flex;align-items:center;flex-wrap:nowrap}",
    "[data-arcade-saves] .arcade-home-link{display:inline-flex;align-items:center;",
    "justify-content:center;box-sizing:border-box;min-height:32px;font:inherit;",
    "font-size:max(12px,1em);line-height:1;color:#f4efe6;text-decoration:none;",
    "white-space:nowrap;letter-spacing:inherit;padding:0 11px;margin:-9px 8px -9px 0;",
    "border:1px solid rgba(255,255,255,.48);border-radius:999px;",
    "background:rgba(10,10,22,.55);opacity:.95;",
    "transition:opacity .15s ease,background-color .15s ease,border-color .15s ease}",
    "[data-arcade-saves] .arcade-home-link:hover{opacity:1;",
    "background:rgba(255,255,255,.14);border-color:rgba(255,255,255,.75)}",
    "[data-arcade-saves] .arcade-home-link:focus-visible{outline:2px solid #ffd479;",
    "outline-offset:2px}",
    ".arcade-saves-link{font:inherit;color:inherit;text-decoration:underline;",
    "text-underline-offset:3px;opacity:.85;white-space:nowrap;letter-spacing:inherit}",
    ".arcade-saves-link::before{content:'·';margin:0 6px 0 2px;opacity:.45;",
    "text-decoration:none;display:inline-block}",
    ".arcade-saves-link:hover{opacity:1}",
    ".arcade-saves-link:focus-visible{outline:2px solid currentColor;",
    "outline-offset:3px;border-radius:3px}",
  ].join("");
  document.head.appendChild(style);

  Array.prototype.forEach.call(mounts, function (mount) {
    var home = document.createElement("a");
    home.className = "arcade-home-link";
    home.href = "/";
    home.textContent = homeLabel;
    home.setAttribute("aria-label", homeAria);

    var link = document.createElement("a");
    link.className = "arcade-saves-link";
    link.href = "/spielstaende.html";
    link.textContent = "Saves";

    mount.replaceChildren(home, link);
  });
})();
