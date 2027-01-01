# Wander-Assistent

Besucher stellen auf `/assistent` eine Frage, und die KI antwortet mit Karten, Lageskizzen und Listen im Design der Website. Die Seite bleibt statisch auf GitHub Pages. Nur die Antworten kommen von einem kleinen Node-Dienst in `assistant/`.

Solange `assistant_url` in `_config.yml` leer ist, zeigt die Website nirgends einen Assistenten.

## So entsteht eine Antwort

1. Die Seite schickt die Frage und die letzten Antworten an `POST /chat`.
2. Der Dienst fragt das Modell über OpenUI Gateway. Das Modell darf vier Suchwerkzeuge benutzen: Stempelstellen, Artikel, Sonderstempel und Ratgeber.
3. Das Modell antwortet in OpenUI Lang, zum Beispiel `StampCard(46, "…")`. Der Browser setzt daraus Karten zusammen.

Das Modell nennt nur Stempelnummern. Name, Foto, Link und Entfernung ergänzt der Browser aus den Daten der Website. So kann die KI keine Links oder Stempelstellen erfinden. Begründungen schreibt sie selbst, und die können falsch sein.

| Datei | Aufgabe |
| --- | --- |
| `assistant/scripts/build-catalogue.mjs` | liest Artikel, Sonderstempel und Ratgeber ein |
| `assistant/src/library.tsx` | Bausteine, aus denen Antworten bestehen |
| `assistant/src/chat.ts` | Anweisungen an das Modell und Suchwerkzeuge |
| `assistant/src/app.ts` | HTTP-Dienst mit Prüfungen und Limits |
| `assistant/web/` | Chatseite |

## Lokal starten

```sh
cd assistant
npm ci
cp .env.example .env      # THESYS_API_KEY eintragen, ALLOWED_ORIGINS=http://localhost:4000
npm run build
npm start
```

In einem zweiten Terminal:

```sh
bundle exec jekyll serve --config _config.yml,_config.assistant.yml
```

Öffne danach <http://localhost:4000/assistent>. `npm test` und `npm run typecheck` laufen ohne Schlüssel.

Nach Änderungen an Artikeln oder Bausteinen brauchst du `npm run build` erneut, und der Dienst muss neu starten. Auf der veröffentlichten Website gilt das auch: Baue den Dienst nach größeren Artikeländerungen neu.

## Veröffentlichen

1. Container bauen: `docker build -f assistant/Dockerfile -t wander-assistent .`
2. Den Container bei einem Hoster mit HTTPS starten. `THESYS_API_KEY` und `OPENUI_MODEL` dort als geheime Variablen setzen. Alle Variablen stehen in `assistant/.env.example`.
3. `TRUSTED_PROXIES` auf die Zahl der Proxys vor dem Dienst setzen, meist `1`. Bei `0` teilen sich alle Besucher hinter dem Proxy ein Limit.
4. Datenschutzabschnitt „Wander-Assistent“ rechtlich prüfen lassen, Verträge zur Auftragsverarbeitung klären.
5. In `_config.yml` `assistant_url` (ohne Schrägstrich am Ende) und `assistant_host` (Name des Hosters für die Datenschutzerklärung) setzen. Die Release-Prüfung verlangt beides.

Das kostenlose Modell hat ein kleines Kontingent und eignet sich zum Ausprobieren. Für die öffentliche Website trägst du in `OPENUI_MODEL` ein anderes Modell ein.

## Schutz und Grenzen

- Nur Websites aus `ALLOWED_ORIGINS` erhalten Antworten. Das hält fremde Websites ab, aber keine Skripte; dafür gibt es die Limits.
- Je Besucher gelten 15 Fragen in zehn Minuten, insgesamt 500 Fragen am Tag. Beides steht nur im Arbeitsspeicher einer Instanz. Starte deshalb nur eine.
- Für die App: `https://app.harzer-wander-buddy.de` in `ALLOWED_ORIGINS` ergänzen und `ALLOW_APPS=true` setzen. iOS und Android senden keine Herkunft mit.
- Der Dienst protokolliert nur Dauer, Fehlerart, Status und Anfragenummer. Fehlertexte von OpenUI stehen dort absichtlich nicht, weil sie Fragen enthalten können. Die Ursache findest du über die Anfragenummer in der OpenUI-Konsole.
- Die KI kennt weder Wetter noch aktuelle Sperrungen und plant keine Routen. Für Rundwege verweist sie auf die Web-App.
