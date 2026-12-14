# Gewinnernoah Arcade

Die Übersichtsseite für alle Browser-Spiele. Läuft auf GitHub Pages unter
**https://gewinnernoah.github.io/**.

## Was hier liegt

| Datei | Zweck |
| --- | --- |
| `index.html` | Startseite mit allen Spielen |
| `styles.css` | Das ganze Design, keine externen Schriften |
| `ads.config.js` | Werbe-Konfiguration (Publisher-ID, Slots, Ersatz-Inhalte) |
| `ads.js` | Lädt AdSense erst nach Zustimmung, sonst eigener Hinweis |
| `datenschutz.html` | Datenschutzerklärung |
| `impressum.html` | Impressum (Felder noch ausfüllen!) |
| `404.html` | Fehlerseite mit Links zu allen Spielen |
| `assets/` | Titelbilder der vier Spiele |
| `.nojekyll` | Schaltet die Jekyll-Verarbeitung ab |

## Spiele

| Spiel | Adresse | Repository |
| --- | --- | --- |
| Neon Nook | https://gewinnernoah.github.io/neon-nook/ | `neon-nook` |
| Blackout Stage | https://gewinnernoah.github.io/blackout-stage/ | `blackout-stage` |
| HiveBreaker | https://gewinnernoah.github.io/hivebreaker/ | `hivebreaker` |
| Boo & Breakfast | https://gewinnernoah.github.io/boo-and-breakfast/ | `boo-and-breakfast` |

Jedes Spiel liegt in einem eigenen Repository. In dessen Einstellungen ist
GitHub Pages auf `main` / `/` gestellt. Ein neues Spiel braucht also nur:

1. Repository mit `index.html`, `src/` und `styles.css` anlegen.
2. Pages auf `main` / `/` einschalten.
3. In `index.html` eine weitere Spielkarte kopieren und Titel, Text, Bild und
   Link anpassen.

## Werbung einschalten

1. Konto bei [Google AdSense](https://www.google.com/adsense/start/) anlegen.
   Als Website `gewinnernoah.github.io` eintragen.
2. Nach der Freischaltung in `ads.config.js`:
   - `client` auf die eigene Publisher-ID setzen (`ca-pub-…`),
   - in `slots` die IDs der drei Anzeigenblöcke eintragen (`top`, `inline`, `bottom`).
3. `ads.txt.example` in `ads.txt` umbenennen und die Publisher-ID einsetzen.
   Die Datei muss im Wurzelverzeichnis der Domain liegen — hier ist sie das.
4. Prüfen: Bei „Zustimmen“ lädt `pagead2.googlesyndication.com`, bei
   „Nur nötige“ wird nichts geladen.

Solange `client` leer ist, zeigt jede Fläche einen eigenen Hinweis auf ein Spiel.
Es wird dann kein Werbe-Skript geladen.

## Vor dem Veröffentlichen erledigen

- [ ] `impressum.html`: Anschrift und E-Mail einsetzen.
- [ ] AdSense-Konto anlegen und IDs eintragen.
- [ ] `ads.txt` aus der Vorlage erzeugen.
- [ ] Prüfen, ob die Spiele unter ihrem Unterpfad laden (relative Pfade!).

## Lokal ansehen

```bash
python -m http.server 5199 --bind 127.0.0.1
```

Dann http://127.0.0.1:5199/ öffnen.
