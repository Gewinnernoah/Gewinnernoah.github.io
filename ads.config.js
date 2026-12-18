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

  // Ersatz-Inhalte für die drei Flächen der Startseite (top, inline, bottom).
  house: [
    {
      kicker: "NEU IN DER ARCADE",
      title: "Turmwache",
      text: "Stelle zwei Türme an den Pfad, rüste sie aus und halte acht Wellen lang das Herdfeuer am Brennen.",
      href: "https://gewinnernoah.github.io/turmwache/",
      cta: "Wache antreten",
    },
    {
      kicker: "AUS DER ARCADE",
      title: "LEITSTELLE NORD",
      text: "Nimm Notrufe an, schicke Rettungswagen, Feuerwehr und Polizei und halte die Stadt über fünf Schichten.",
      href: "https://gewinnernoah.github.io/leitstelle-nord/",
      cta: "Schicht starten",
    },
    {
      kicker: "AUS DER ARCADE",
      title: "KÖNIGSNACHT",
      text: "Ein ruhiges Schachspiel mit vollwertigem Gegner, Uhr und Notierung.",
      href: "https://gewinnernoah.github.io/koenigsnacht/",
      cta: "Partie beginnen",
    },
  ],
};
