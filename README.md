# Webseite – Werringloer Komponentenmanagement

Statische Website (HTML/CSS/JS, kein Framework) von Werringloer Komponentenmanagement:
WK SmartParts, Reverse Engineering für abgekündigte Software, 3D-Scan & 3D-Druck
(inkl. Dokumentation) und individuelle Power Apps aus Salzgitter.

## Arbeitsweise

Seiten werden aus Quelldateien gebaut; die fertigen `*.html` im Wurzelverzeichnis
sind normales statisches HTML (GitHub Pages braucht keinen Build-Schritt).

```bash
node tools/build/build.js          # alle Seiten aus src/pages/ bauen
node tools/build/build.js index    # nur eine Seite
python3 -m http.server 8000        # lokal ansehen: http://localhost:8000
```

**Nie die Root-HTML-Dateien direkt bearbeiten** – Änderungen gehören nach
`src/pages/` (Inhalt) bzw. `src/partials/` (Kopf, Header, Footer).

## Struktur

```
src/pages/*.html        Seiteninhalte mit Kopfbereich (title, description, nav …)
src/partials/           head-common, header (Navigation mit Dropdowns), footer,
                        map-de (Deutschlandkarte), sequence-3d
css/style.css           Designsystem (Tokens, Bausteine, Responsive)
js/main.js              Theme, Navigation, Einblendungen, Reiter, App-Showcase,
                        Motivwechsel, Kennzahlen, Rechenbeispiel, Kontaktformular
js/logo.js              Partikel-Logo (WebGL), scrollt fest mit der Seite
assets/                 Logo, Linien-Icons (icons.svg, aus tools/visuals/icons.py), Schriften, App-Ansichten (apps/), App-Symbole (apps/icons/, aus tools/visuals/app-icons.py)
tools/build/            Build-Skript (nur Node-Bordmittel)
tools/og/               Vorlage + Skript für assets/og-image.jpg
tools/visuals/          Erzeugung von Icons, Karte und Motiven
tools/mockups/          App-Ansichten als Vollfenster mit Navigation (shell.js); SmartParts = echte Screens (screens/) in nachgestellter Hülle
tools/clips/            App-Clips (MP4, Endlosschleife) aus den App-Ansichten → assets/clips/
tools/remotion/          Remotion-Animationen (npm install, npm run render → assets/clips/teile-ablauf.mp4)
```

## Partikel-Logo

`<div class="logo-slot logo-slot--logo" aria-hidden="true"></div>` (groß) oder `logo-slot--icon` (klein) zeigt das Logo aus Punkten.
Die Zeichenfläche liegt im Platzhalter und scrollt mit der Seite. Ohne WebGL erscheint das Logo als Bild.
Der Schalter im Header (barrierefreie Ansicht) blendet Partikel-Logo und Animationen aus.

## Deployment

Vorgesehen für GitHub Pages (`_config.yml` schließt `src` und `tools` aus). Vor Go-live: Impressum und Datenschutz juristisch prüfen.
