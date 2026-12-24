# App-Seite und App-Einstiege

`/app` erklärt die Web-App mit Screenshots. Startseite, Kopfzeile und alle 222
Stempelartikel verlinken dorthin oder direkt in die App.

| Was | Wo |
| --- | --- |
| Alle sichtbaren Texte | `_data/app_landing.yml`, Titel und Beschreibung in `_pages/app.html` |
| Seitenaufbau | `_pages/app.html`, `_includes/app-*.html`, `_includes/stamp-app-*.html` |
| Gestaltung | `assets/css/app-promo.css` |
| Ziel der Planungs-Buttons | `app_plan_url` in `_config.yml` |

Die Artikel öffnen in der App die Karte mit genau ihrer Stempelstelle. Die IDs
kommen aus `_data/guest_stamps.json`, das die CI aus dem veröffentlichten App-Stand
erzeugt. `scripts/check-guest-overview.py` prüft alle 222 Links. Ohne die Datei,
etwa lokal, führt der Link zur Startseite der App.

## Bilder erneuern

`scripts/capture-app-screenshots.py` plant in der Live-App als Gast eine echte Runde
und speichert `startpunkt`, `wandertyp`, `runde` und `karte`. Ändert sich das
Ergebnis, die Zahlen in `_data/app_landing.yml` anpassen. `besuch`, `gruppe` und
`abzeichen` sind Ausschnitte der iPhone-Aufnahmen aus `docs/app-store/ios/` im
App-Repository und zeigen Demodaten. `scripts/render-social-image.py` erzeugt
danach die Linkvorschau `social.png`.

Sobald die Apps in den Stores stehen, FAQ, `llms.txt` und die Buttons ergänzen.
