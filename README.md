# Gewinnernoah Arcade

Die Übersichtsseite für alle Browser-Spiele. Läuft auf GitHub Pages unter
**https://gewinnernoah.github.io/**.

## Was hier liegt

| Datei | Zweck |
| --- | --- |
| `index.html` | Startseite mit allen Spielen |
| `styles.css` | Das ganze Design, keine externen Schriften |
| `ads.config.js` | Werbe-Konfiguration (Publisher-ID, Slots, Ersatz-Inhalte) |
| `ads-core.js` | Gemeinsame Helfer für Einwilligung und Anzeigen |
| `ads.txt` | Freigabe der Publisher-ID für Google AdSense |
| `ads.js` | Startseite: lädt AdSense erst nach Zustimmung, sonst eigener Hinweis |
| `arcade-ads.js` | Spielseiten: gleiche Einwilligung und Konfiguration wie die Startseite |
| `spielstaende.html` | Spielstände als Code sichern und auf ein anderes Gerät bringen |
| `spielstaende.js` | Export und Import der elf Spielstände |
| `arcade-saves.js` | Startseite-Knopf und „Saves“-Link in den Spielmenüs |
| `datenschutz.html` | Datenschutzerklärung |
| `impressum.html` | Impressum (Felder noch ausfüllen!) |
| `404.html` | Fehlerseite mit Links zu allen Spielen |
| `assets/` | Titelbilder der elf Spiele |
| `.nojekyll` | Schaltet die Jekyll-Verarbeitung ab |

## Spiele

| Spiel | Adresse | Repository |
| --- | --- | --- |
| Turmwache | https://gewinnernoah.github.io/turmwache/ | `turmwache` |
| LEITSTELLE NORD | https://gewinnernoah.github.io/leitstelle-nord/ | `leitstelle-nord` |
| KÖNIGSNACHT | https://gewinnernoah.github.io/koenigsnacht/ | `koenigsnacht` |
| PRISMA | https://gewinnernoah.github.io/prisma/ | `prisma` |
| PULS | https://gewinnernoah.github.io/puls/ | `puls` |
| Gridline | https://gewinnernoah.github.io/gridline/ | `gridline` |
| GLUTKERN | https://gewinnernoah.github.io/glutkern/ | `glutkern` |
| Neon Nook | https://gewinnernoah.github.io/neon-nook/ | `neon-nook` |
| Blackout Stage | https://gewinnernoah.github.io/blackout-stage/ | `blackout-stage` |
| HiveBreaker | https://gewinnernoah.github.io/hivebreaker/ | `hivebreaker` |
| Boo & Breakfast | https://gewinnernoah.github.io/boo-and-breakfast/ | `boo-and-breakfast` |

Jedes Spiel liegt in einem eigenen Repository. In dessen Einstellungen ist
GitHub Pages auf `main` / `/` gestellt. Ein neues Spiel braucht also:

1. Repository mit `index.html`, `src/` und `styles.css` anlegen.
2. Pages auf `main` / `/` einschalten.
3. In `hub/index.html` eine Spielkarte und den JSON-LD-Eintrag ergänzen, ein
   Titelbild unter `hub/assets/` ablegen und das Spiel in `hub/404.html`
   verlinken.
4. In `hub/spielstaende.js` Speicher-Schlüssel und Zusammenfassung eintragen,
   falls das Spiel einen Spielstand speichert.
5. In `hub/ads.config.js` (`house`) und `hub/arcade-ads.js` (`PROMOS`) den
   Eintrag ergänzen, damit das Spiel in Ersatz-Hinweisen auftaucht.
6. Im Hauptmenü prüfen, ob Werbefläche, Startseite-Knopf und „Saves“-Link
   sichtbar sind. Bei stark gedämpften Fußzeilen braucht `.arcade-saves-link`
   eine eigene, lesbare Farbe (siehe `prisma/styles.css`).

## Spielstände

Alle elf Spiele speichern lokal im Browser. Unter
**https://gewinnernoah.github.io/spielstaende.html** gibt es dazu einen Code:

- Jedes Spiel einzeln oder alle elf zusammen exportieren.
- Code kopieren oder als Textdatei speichern.
- Auf einem anderen Gerät einfügen und importieren. Der Import ersetzt den
  vorhandenen Stand der betroffenen Spiele.

Der Code ist `ARCADE-SAVE-1.<Prüfsumme>.<Base64>`. Er enthält nur die
localStorage-Objekte der Spiele, keinen Namen und keine Gerätekennung. Bei
Gridline nimmt er zusätzlich den Bestwert mit, auch wenn gerade keine Stadt
läuft. Es gibt keinen Server und kein Konto. Die Prüfsumme erkennt abgeschnittene oder
veränderte Codes. Die Spiele verlinken die Seite über `arcade-saves.js` mit
„Saves“ im Hauptmenü. Dieselbe Datei setzt dort einen Knopf zurück zur
Startseite: „← Startseite“ auf deutschen und „← Home“ auf englischen Seiten.
Auf anderen Hosts bleibt der Platz leer.

## Werbung in den Spielen

Alle elf Spiele zeigen im Hauptmenü eine Werbefläche. Sie nutzen dieselbe
Datei `/ads.config.js` und dieselbe Einwilligung wie die Startseite
(`localStorage: arcade.consent.v1`). Eine Zustimmung auf der Startseite gilt
damit auch im Spiel und umgekehrt, weil alle Seiten auf derselben Domain
liegen.

Im Spiel steht dafür nur das hier:

```html
<div class="game-ad" data-arcade-ad="menu"></div>
<span data-arcade-saves></span>
<script src="/ads.config.js" defer></script>
<script src="/ads-core.js" defer></script>
<script src="/arcade-ads.js" defer></script>
<script src="/arcade-saves.js" defer></script>
```

Die Spielseiten laden die vier Dateien über den Domain-Wurzelpfad aus
diesem Repository. Darum einmal hier eintragen, nicht pro Spiel. Für die
Spielmenüs gilt der Slot `menu`; wenn er leer bleibt, wird `top` benutzt.
`arcade-saves.js` füllt die markierte Stelle mit dem Knopf zu `/` und dem
Link zu `/spielstaende.html`, aber nur auf der Arcade-Domain.

Ohne Zustimmung erscheint statt einer Anzeige ein Hinweis auf ein anderes
Spiel. „Werbe-Einstellungen“ steht unter jeder Fläche und im Datenschutz.

## Werbung

1. Das AdSense-Konto ist eingerichtet. Als Website ist
   `gewinnernoah.github.io` hinterlegt.
2. In `ads.config.js` sind Publisher-ID und Slots eingetragen:
   - `top` und `inline` nutzen Block-1 (`1687818198`), ebenso `menu` in den
     Spielmenüs.
   - `bottom` nutzt den autorelaxed-Block (`8532282357`). Dafür steht in
     `formats` der Wert `autorelaxed`; alle anderen Flächen nutzen `auto`.
3. Die Datei `ads.txt` liegt bereits mit der Publisher-ID im
   Wurzelverzeichnis der Domain. Bei einer neuen ID nur diese Zeile anpassen.
4. Für Besucher aus der EU, dem UK und der Schweiz: in AdSense unter
   „Datenschutz & Messaging“ eine von Google zertifizierte
   Einwilligungsplattform (CMP) aktivieren. Ohne CMP liefert AdSense dort nur
   eingeschränkte Anzeigen. Der eigene Hinweis auf den Spielseiten ersetzt
   diese CMP nicht.
5. Prüfen: Bei „Zustimmen“ lädt `pagead2.googlesyndication.com`, bei
   „Nur nötige“ wird nichts geladen.

Alle drei Flächen der Startseite und die Spielmenüs fragen jetzt Anzeigen
an. Füllt Google eine Fläche nicht, erscheint dort wieder der eigene Hinweis
auf ein Spiel. Ohne Zustimmung wird kein Werbe-Skript geladen. Flächen weit
unten auf der Seite laden erst beim Scrollen; bis dahin steht dort der
eigene Hinweis.

## Vor dem Veröffentlichen erledigen

- [ ] `impressum.html`: Anschrift und E-Mail einsetzen.
- [x] AdSense-Konto anlegen und IDs eintragen.
- [ ] Zertifizierte CMP in AdSense aktivieren (EU/UK/CH).
- [x] `ads.txt` aus der Vorlage erzeugen.
- [x] Prüfen, ob die Spiele unter ihrem Unterpfad laden (relative Pfade!).

## Lokal ansehen

```bash
python -m http.server 5199 --bind 127.0.0.1
```

Dann http://127.0.0.1:5199/ öffnen.
