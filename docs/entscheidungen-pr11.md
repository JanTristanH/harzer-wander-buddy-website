# Entscheidungen zu Website-PR #11

## Veröffentlichung der Sonderstempelfotos

Der Squash-Merge nach `main` stößt die Veröffentlichung über GitHub Pages an. Freigegeben sind die 50 im Manifest als `verified` gekennzeichneten Fotos unter ihren stabilen WebP-URLs samt öffentlichem JSON und sichtbaren Bildnachweisen. Die 101 übrigen Katalogeinträge bleiben ohne Foto. Die Bilder zeigen die zugehörigen Orte oder Einrichtungen. Der aktuelle Standort und die Zugänglichkeit des Stempelkastens werden aus den Fotos nicht abgeleitet.

Vor der Veröffentlichung wurden für alle 50 Dateien die Commons-Dateiversion (Zeitstempel und SHA-1) sowie Urheber, Lizenzbezeichnung und Lizenzlink über die Wikimedia-Commons-API abgeglichen. In deren Feldern `Attribution` und `Permission` hinterlegte Namens- und Verlinkungswünsche sind bei acht Fotos in den Bildnachweisen ergänzt. Die jeweils verlinkte Lizenz gilt auch für die veröffentlichte WebP-Fassung. Im Manifest stehen die jeweiligen Commons-Quellen, Lizenzlinks und Angaben zur Bearbeitung. Für die verkleinerten Fassungen gilt die dort genannte Lizenz einschließlich ShareAlike, soweit die jeweilige Lizenz es verlangt.

## Verwendung in der App

Alle 151 Identitäten sowie die 50 Bild-URLs stimmen mit dem Sonderstempelkatalog aus App-PR #123 überein. Vor dem App-Release sind die acht erweiterten Bildnachweise aus dem veröffentlichten Manifest in den App-Katalog und die zugehörige CSV zu übernehmen. Der Website-Merge stellt die URLs bereit und stößt weder ein App-Release noch eine Änderung bestehender Stempeldaten an.

## Abnahme

Jekyll muss den Nachweis, das JSON und die 50 Bilder erzeugen. Vor dem Merge werden die Bilddateien, die gerenderten Nachweise und die Seitentitel im Build geprüft. Nach dem GitHub-Pages-Deployment werden dieselben öffentlichen URLs einschließlich aller 50 Bilddateien und ihrer SHA-256-Prüfsummen geprüft.
