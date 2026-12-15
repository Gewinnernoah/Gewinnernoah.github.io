/* =========================================================================
   Werbe-Konfiguration für Startseite und Spiele.
   =========================================================================
   Alles ist eingetragen. Nur bei neuen AdSense-Blöcken hier ändern:
   - client: Publisher-ID (ca-pub-…)
   - slots: Slot-ID pro Fläche (10 Ziffern). Block-1 (1687818198) läuft auf
     top, inline und menu; der autorelaxed-Block (8532282357) auf bottom.
   - formats: "autorelaxed" nur für den Block mit diesem Code.

   Startseite und Spiele laden diese Datei. Die Spiele liegen auf derselben
   Domain und holen sie über /ads.config.js. Einmal eintragen genügt.
   ads.txt an der Domain-Wurzel enthält dieselbe Publisher-ID.
   Ohne Slot-ID zeigt die Seite einen eigenen "House"-Hinweis statt einer
   Anzeige. Es wird dann nichts nachgeladen. Weit unten auf der Seite lädt
   die Anzeige erst, wenn die Fläche beim Scrollen näher kommt.
   ========================================================================= */

window.ARCADE_ADS = {
  // "adsense" aktiviert Google AdSense. "none" = nur House-Hinweise.
  provider: "adsense",

  // Deine Publisher-ID, z. B. "ca-pub-1234567890123456".
  client: "ca-pub-5232242493695691",

  // Slot-IDs aus AdSense (Anzeigenblöcke), pro Fläche eine.
  // Block-1 läuft oben, in der Mitte und in den Spielmenüs.
  // Der autorelaxed-Block läuft unten auf der Startseite.
  slots: {
    top: "1687818198",
    inline: "1687818198",
    bottom: "8532282357",
    // Werbefläche in den Spielmenüs (Startseite der Spiele).
    menu: "1687818198",
  },

  // Anzeigenformat pro Fläche. Fehlt ein Eintrag, gilt "auto".
  formats: {
    bottom: "autorelaxed",
  },

  // Einwilligung: ohne Zustimmung wird kein AdSense-Skript geladen.
  consentRequired: true,

  // Ersatz-Inhalte, solange keine Anzeige läuft. Werden reihum gezeigt.
  house: [
    {
      kicker: "NEU IN DER ARCADE",
      title: "PULS",
      text: "Drück den Drop, bau dein Studio und remix deinen Sound.",
      href: "https://gewinnernoah.github.io/puls/",
      cta: "Studio starten",
    },
    {
      kicker: "NEU IN DER ARCADE",
      title: "Gridline",
      text: "Straßen ziehen, Bezirke planen, eine Metropole bauen.",
      href: "https://gewinnernoah.github.io/gridline/",
      cta: "Stadt planen",
    },
    {
      kicker: "NEU IN DER ARCADE",
      title: "GLUTKERN",
      text: "Schmiede Funken, wecke Maschinen und halte die Glut am Leben.",
      href: "https://gewinnernoah.github.io/glutkern/",
      cta: "Ofen entfachen",
    },
    {
      kicker: "KLEINES SPIEL, GROSSE NACHT",
      title: "Boo & Breakfast",
      text: "Ein Spukhotel bauen, Geister beherbergen und den Grand Revenant verwöhnen.",
      href: "https://gewinnernoah.github.io/boo-and-breakfast/",
      cta: "Anspielen",
    },
    {
      kicker: "KLEINES SPIEL, GROSSE NACHT",
      title: "Neon Nook",
      text: "Sieben Nächte, ein Dach, ein Nachtmarkt. Hältst du das Licht an?",
      href: "https://gewinnernoah.github.io/neon-nook/",
      cta: "Jetzt spielen",
    },
    {
      kicker: "FÜR KURZE PAUSEN",
      title: "HiveBreaker",
      text: "Auto-Feuer, Dash, Upgrades. Wie lange hältst du den Schwarm auf?",
      href: "https://gewinnernoah.github.io/hivebreaker/",
      cta: "Losspielen",
    },
    {
      kicker: "TECHNIK, PUBLIKUM, DRAMA",
      title: "Blackout Stage",
      text: "Die Show läuft, die Technik zickt. Rette den Abend, bevor das Publikum geht.",
      href: "https://gewinnernoah.github.io/blackout-stage/",
      cta: "Show retten",
    },
  ],
};
