/* =========================================================================
   Werbe-Konfiguration — hier eintragen, sonst passiert nichts weiter.
   =========================================================================
   So schaltest du echte Anzeigen (Google AdSense):
   1. Konto auf https://www.google.com/adsense/start/ anlegen und die Seite
      https://gewinnernoah.github.io/ zur Prüfung hinzufügen.
   2. Publisher-ID: client = "ca-pub-5232242493695691" ist schon eingetragen.
   3. Für jede Fläche die Slot-ID (10 Ziffern) eintragen: top, inline, bottom.
      Für die Werbefläche in den Spielmenüs: menu. Leer gelassen, nutzen die
      Spiele automatisch den Block "top".
   4. ads.txt an der Domain-Wurzel enthält die Publisher-ID (fertig).

   Startseite und Spiele laden diese Datei. Die Spiele liegen auf derselben
   Domain und holen sie über /ads.config.js. Einmal eintragen genügt.
   Solange client oder Slot leer sind, zeigt die Seite einen eigenen
   "House"-Hinweis statt einer Anzeige. Es wird dann nichts nachgeladen.
   ========================================================================= */

window.ARCADE_ADS = {
  // "adsense" aktiviert Google AdSense. "none" = nur House-Hinweise.
  provider: "adsense",

  // Deine Publisher-ID, z. B. "ca-pub-1234567890123456".
  client: "ca-pub-5232242493695691",

  // Slot-IDs aus AdSense (Anzeigenblöcke), pro Fläche eine.
  slots: {
    top: "",
    inline: "",
    bottom: "",
    // Werbefläche in den vier Spielmenüs (Startseite der Spiele).
    menu: "",
  },

  // Einwilligung: ohne Zustimmung wird kein AdSense-Skript geladen.
  consentRequired: true,

  // Ersatz-Inhalte, solange keine Anzeige läuft. Werden reihum gezeigt.
  house: [
    {
      kicker: "NEU IN DER ARCADE",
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
  ],
};
