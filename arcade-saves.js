/* =========================================================================
   Kleiner Link in den Spielmenüs zur Seite /spielstaende.html.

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

  var style = document.createElement("style");
  style.textContent = [
    "[data-arcade-saves]{display:inline-flex;align-items:center}",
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
    var link = document.createElement("a");
    link.className = "arcade-saves-link";
    link.href = "/spielstaende.html";
    link.textContent = "Saves";
    mount.replaceChildren(link);
  });
})();
