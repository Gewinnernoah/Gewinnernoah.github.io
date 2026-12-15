/* =========================================================================
   Spielstände als Code: exportieren und importieren.

   Der Code enthält nur die lokalen Spielstände. Es gibt keinen Server,
   kein Konto und keine Kennung. Die Prüfsumme erkennt abgeschnittene
   oder veränderte Codes.
   ========================================================================= */
(function () {
  "use strict";

  var APP = "gewinnernoah-arcade";
  var PREFIX = "ARCADE-SAVE-1.";
  var MAX_BYTES = 900000;

  var GAMES = [
    {
      id: "neon-nook",
      key: "neon-nook.save",
      name: "Neon Nook",
      summary: function (data) {
        var meta = data.meta || {};
        var runs = int(meta.runs);
        return (
          "Beste Fame " + fmt(meta.bestFame) + " · " + fmt(runs) +
          (runs === 1 ? " Saison" : " Saisons")
        );
      },
    },
    {
      id: "blackout-stage",
      key: "blackout-stage.save",
      name: "Blackout Stage",
      summary: function (data) {
        var career = data.career || {};
        return fmt(career.played) + " Shows · " + fmt(career.cash) + " $";
      },
    },
    {
      id: "hivebreaker",
      key: "hivebreaker.save.v1",
      name: "HiveBreaker",
      summary: function (data) {
        return fmt(data.coins) + " Münzen · Bestwert " + fmt(data.best);
      },
    },
    {
      id: "boo-and-breakfast",
      key: "boo-and-breakfast.save",
      name: "Boo & Breakfast",
      summary: function (data) {
        var stats = data.stats || {};
        return fmt(stats.bestGuests) + " Gäste · " + fmt(stats.runs) + " Läufe";
      },
    },
    {
      id: "glutkern",
      key: "glutkern.save",
      name: "GLUTKERN",
      summary: function (data) {
        return fmt(data.lifetime) + " Funken · " + fmt(data.shards) + " Kernsplitter";
      },
    },
    {
      id: "gridline",
      key: "gridline.save.v1",
      name: "Gridline",
      summary: function (data) {
        return fmt(data.peak) + " Einwohner · " + fmt(data.money) + " $";
      },
    },
    {
      id: "puls",
      key: "puls.save.v1",
      name: "PULS",
      summary: function (data) {
        return fmt(data.lifetime) + " Hörer · " + fmt(data.platin) + " Platin";
      },
    },
  ];

  var listEl = document.getElementById("saves-list");
  var codeEl = document.getElementById("saves-code");
  var copyBtn = document.getElementById("copy-code");
  var downloadBtn = document.getElementById("download-code");
  var copyStatus = document.getElementById("copy-status");
  var importEl = document.getElementById("import-code");
  var importBtn = document.getElementById("import-code-btn");
  var importStatus = document.getElementById("import-status");
  var fileBtn = document.getElementById("file-btn");
  var fileInput = document.getElementById("import-file");
  var exportAll = document.getElementById("export-all");
  var savesHint = document.getElementById("saves-hint");

  /* ----------------------------- helpers ----------------------------- */

  function int(value) {
    var n = Number(value);
    if (!Number.isFinite(n)) return 0;
    return Math.max(0, Math.min(999999999, Math.floor(n)));
  }

  function fmt(value) {
    return int(value).toLocaleString("de-DE");
  }

  function byId(id) {
    for (var i = 0; i < GAMES.length; i += 1) {
      if (GAMES[i].id === id) return GAMES[i];
    }
    return null;
  }

  function readGame(game) {
    try {
      var raw = window.localStorage.getItem(game.key);
      if (!raw || raw.length > MAX_BYTES) return null;
      var data = JSON.parse(raw);
      if (!data || typeof data !== "object" || Array.isArray(data)) return null;
      return data;
    } catch (err) {
      return null;
    }
  }

  function setStatus(node, message, tone) {
    if (!node) return;
    node.textContent = message;
    node.classList.remove("is-ok", "is-error");
    if (tone) node.classList.add("is-" + tone);
  }

  function storageWorks() {
    try {
      var key = "__arcade_save_test__";
      window.localStorage.setItem(key, "1");
      window.localStorage.removeItem(key);
      return true;
    } catch (err) {
      return false;
    }
  }

  /* --------------------------- code format --------------------------- */

  function toBase64Url(text) {
    var bytes = new TextEncoder().encode(text);
    var binary = "";
    for (var i = 0; i < bytes.length; i += 1) {
      binary += String.fromCharCode(bytes[i]);
    }
    return window
      .btoa(binary)
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/g, "");
  }

  function fromBase64Url(value) {
    var base64 = value.replace(/-/g, "+").replace(/_/g, "/");
    while (base64.length % 4) base64 += "=";
    var binary = window.atob(base64);
    var bytes = new Uint8Array(binary.length);
    for (var i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  }

  /* FNV-1a, 32 bit. Only an integrity check, not a security feature. */
  function checksum(text) {
    var hash = 0x811c9dc5;
    for (var i = 0; i < text.length; i += 1) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 0x01000193) >>> 0;
    }
    return hash.toString(36);
  }

  function encode(payload) {
    var body = toBase64Url(JSON.stringify(payload));
    return PREFIX + checksum(body) + "." + body;
  }

  function decode(text) {
    var code = String(text || "").trim().replace(/\s+/g, "");
    if (!code) throw new Error("Füge zuerst einen Code ein.");
    if (code.indexOf(PREFIX) !== 0) {
      throw new Error("Das ist kein Arcade-Spielstand-Code.");
    }

    var rest = code.slice(PREFIX.length);
    var dot = rest.indexOf(".");
    if (dot < 1) throw new Error("Der Code ist unvollständig.");

    var sum = rest.slice(0, dot);
    var body = rest.slice(dot + 1);
    if (!body || checksum(body) !== sum) {
      throw new Error("Der Code ist unvollständig oder verändert.");
    }

    var json;
    try {
      json = fromBase64Url(body);
    } catch (err) {
      throw new Error("Der Code ist beschädigt.");
    }
    if (json.length > 400000) throw new Error("Der Code ist zu groß.");

    var payload;
    try {
      payload = JSON.parse(json);
    } catch (err) {
      throw new Error("Der Code ist beschädigt.");
    }
    if (
      !payload ||
      payload.app !== APP ||
      payload.v !== 1 ||
      !payload.saves ||
      typeof payload.saves !== "object" ||
      Array.isArray(payload.saves)
    ) {
      throw new Error("Der Code gehört nicht zur Arcade.");
    }
    return payload;
  }

  /* ------------------------------ list ------------------------------- */

  function makeRow(game, data) {
    var row = document.createElement("li");
    row.className = "save-row";

    var copy = document.createElement("div");
    copy.className = "save-copy";

    var title = document.createElement("h3");
    title.textContent = game.name;

    var summary = document.createElement("p");
    summary.className = "save-summary";
    summary.textContent = data ? game.summary(data) : "Noch kein Spielstand";

    copy.appendChild(title);
    copy.appendChild(summary);

    var button = document.createElement("button");
    button.type = "button";
    button.className = "btn btn-quiet";
    button.textContent = "Code";
    button.disabled = !data;
    button.setAttribute("data-export", game.id);
    button.setAttribute(
      "aria-label",
      data ? "Code für " + game.name + " erzeugen" : "Kein Spielstand für " + game.name
    );

    row.appendChild(copy);
    row.appendChild(button);
    return row;
  }

  function renderList() {
    if (!listEl) return;
    listEl.replaceChildren();
    for (var i = 0; i < GAMES.length; i += 1) {
      listEl.appendChild(makeRow(GAMES[i], readGame(GAMES[i])));
    }
  }

  /* ----------------------------- export ------------------------------ */

  function copyText(text, names) {
    var done = function (ok) {
      setStatus(
        copyStatus,
        names + (ok ? " — Code kopiert." : " — Code bereit. Bitte selbst kopieren."),
        "ok"
      );
    };

    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(text).then(
        function () {
          done(true);
        },
        function () {
          done(false);
        }
      );
      return;
    }

    try {
      codeEl.focus();
      codeEl.select();
      done(document.execCommand("copy"));
    } catch (err) {
      done(false);
    }
  }

  function exportGames(ids) {
    var saves = {};
    var names = [];

    for (var i = 0; i < ids.length; i += 1) {
      var game = byId(ids[i]);
      if (!game) continue;
      var data = readGame(game);
      if (!data) continue;
      saves[game.id] = data;
      names.push(game.name);
    }

    if (!names.length) {
      setStatus(copyStatus, "Kein Spielstand gefunden. Spiele zuerst eine Runde.", "error");
      return;
    }

    var code = encode({
      app: APP,
      v: 1,
      at: Date.now(),
      saves: saves,
    });

    codeEl.value = code;
    copyBtn.disabled = false;
    downloadBtn.disabled = false;
    codeEl.focus();
    codeEl.select();

    setStatus(copyStatus, names.join(", ") + " — Code wird kopiert …", "ok");
    copyText(code, names.join(", "));
  }

  function downloadCode() {
    var code = codeEl.value;
    if (!code) return;
    var blob = new Blob([code + "\n"], { type: "text/plain;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = "arcade-spielstaende.txt";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 2000);
    setStatus(copyStatus, "Datei gespeichert. Bewahre sie sicher auf.", "ok");
  }

  /* ----------------------------- import ------------------------------ */

  function importCode() {
    var payload;
    try {
      payload = decode(importEl.value);
    } catch (err) {
      setStatus(importStatus, err.message, "error");
      return;
    }

    var targets = [];
    for (var i = 0; i < GAMES.length; i += 1) {
      var data = payload.saves[GAMES[i].id];
      if (data && typeof data === "object" && !Array.isArray(data)) {
        targets.push(GAMES[i]);
      }
    }

    if (!targets.length) {
      setStatus(importStatus, "Der Code enthält keinen bekannten Spielstand.", "error");
      return;
    }

    var replaces = targets.some(function (game) {
      return !!readGame(game);
    });
    if (replaces) {
      var ok = window.confirm(
        "Vorhandene Spielstände in diesem Browser ersetzen? Der alte Stand geht verloren."
      );
      if (!ok) {
        setStatus(importStatus, "Import abgebrochen. Dein Spielstand bleibt.", "ok");
        return;
      }
    }

    var names = [];
    for (var j = 0; j < targets.length; j += 1) {
      var game = targets[j];
      var raw;
      try {
        raw = JSON.stringify(payload.saves[game.id]);
      } catch (err) {
        continue;
      }
      if (!raw || raw.length > MAX_BYTES) continue;
      try {
        window.localStorage.setItem(game.key, raw);
        names.push(game.name);
      } catch (err) {
        /* Speicher voll oder blockiert */
      }
    }

    if (!names.length) {
      setStatus(
        importStatus,
        "Der Code konnte nicht gespeichert werden. Ist der Browserspeicher voll?",
        "error"
      );
      return;
    }

    var stamp = "";
    if (payload.at) {
      var when = new Date(payload.at);
      if (!isNaN(when.getTime())) {
        stamp = " Code vom " + when.toLocaleDateString("de-DE") + ".";
      }
    }

    setStatus(
      importStatus,
      names.join(", ") + " importiert." + stamp + " Öffne das Spiel neu.",
      "ok"
    );
    importEl.value = "";
    renderList();
  }

  function pickFile() {
    if (fileInput) fileInput.click();
  }

  function readFile() {
    var file = fileInput && fileInput.files && fileInput.files[0];
    fileInput.value = "";
    if (!file) return;

    if (file.size > 500000) {
      setStatus(importStatus, "Die Datei ist zu groß.", "error");
      return;
    }

    var reader = new FileReader();
    reader.onload = function () {
      importEl.value = String(reader.result || "").trim();
      setStatus(importStatus, "Datei geladen. Klicke auf Importieren.", "ok");
      importBtn.focus();
    };
    reader.onerror = function () {
      setStatus(importStatus, "Die Datei konnte nicht gelesen werden.", "error");
    };
    reader.readAsText(file);
  }

  /* ------------------------------ start ------------------------------ */

  if (!listEl || !codeEl || !importEl) return;

  renderList();

  if (!storageWorks()) {
    setStatus(
      savesHint,
      "Dieser Browser blockiert den Speicher. Spielstände können nicht gelesen werden.",
      "error"
    );
  }

  listEl.addEventListener("click", function (event) {
    var button = event.target.closest("[data-export]");
    if (!button || button.disabled) return;
    exportGames([button.getAttribute("data-export")]);
  });

  if (exportAll) {
    exportAll.addEventListener("click", function () {
      exportGames(
        GAMES.map(function (game) {
          return game.id;
        })
      );
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      if (!codeEl.value) return;
      codeEl.focus();
      codeEl.select();
      copyText(codeEl.value, "Code");
    });
  }

  if (downloadBtn) downloadBtn.addEventListener("click", downloadCode);
  if (importBtn) importBtn.addEventListener("click", importCode);
  if (fileBtn) fileBtn.addEventListener("click", pickFile);
  if (fileInput) fileInput.addEventListener("change", readFile);
})();
