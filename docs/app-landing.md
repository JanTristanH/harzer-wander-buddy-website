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

## Karte auf /overview und Sonderstempel

`_includes/stamp-map.html` zeigt auf `/overview` ein Vorschaubild. Erst der Klick lädt
den statischen App-Export (`/preview/overview/app/map`) und damit die Kartendienste.
Ohne JavaScript führt der Knopf zu `/preview/overview/`, das `noindex` bleibt. Texte:
`_data/stamp_map.yml`.

`/sonderstempel` listet den Sonderstempelkatalog der App. Texte und Reihenfolge der
Gruppen stehen in `_data/special_stamp_page.yml`, die Daten in `_data/special_stamps.json`.
Nach Katalogänderungen neu erzeugen:

```sh
python3 scripts/export-special-stamps.py ../harzer-wander-buddy/backend/hwb/catalogue/special-stamps.json
```

Danach die Zahlen und das Datum in `_data/special_stamp_page.yml`,
`_pages/sonderstempel.html` und `llms.txt` anpassen sowie `_data/special_stamp_images.json`
auf denselben Katalogstand bringen; die CI vergleicht beide Listen.

Die Jubiläumsstempel stehen laut Harzer Wandernadel nur bis Ende März 2027. Danach
Katalog und Text der Gruppe `jubilaeum-2026` anpassen.

## Suchbegriffe

Google Trends (Deutschland, 5 Jahre, Stand 24.12.2026) neben „Harzer Wandernadel“:
Karte 100, Stempelstellen 70, App 53, Sonderstempel 39, Touren 33, Stempelheft 23.
„Web-App“ und „Stempelrunde“ werden kaum gesucht und gehören nicht in Titel oder H1.
Das Interesse ist im April und Oktober am höchsten.

## Bilder erneuern

`scripts/capture-app-screenshots.py` plant in der Live-App als Gast eine echte Runde
und speichert `startpunkt`, `wandertyp`, `runde`, `karte`, `sonderstempel` und `stempelkarte`. Ändert sich das
Ergebnis, die Zahlen in `_data/app_landing.yml` anpassen. `besuch`, `gruppe` und
`abzeichen` sind Ausschnitte der iPhone-Aufnahmen aus `docs/app-store/ios/` im
App-Repository und zeigen Demodaten. `scripts/render-social-image.py` erzeugt
danach die Linkvorschau `social.png`.

Sobald die Apps in den Stores stehen, FAQ, `llms.txt` und die Buttons ergänzen.
