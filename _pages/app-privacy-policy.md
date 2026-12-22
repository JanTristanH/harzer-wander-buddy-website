---
layout: page
title: Datenschutzerklärung für die Harzer Wanderbuddy App
description: Wie Harzer Wanderbuddy bei der Anmeldung mit Google, beim Wandern und beim Teilen von Touren mit deinen Daten umgeht.
permalink: /policies/privacy-policy
comments: false
---

Stand 22. Dezember 2026

Diese Erklärung gilt für die mobile App Harzer Wanderbuddy und die [Web-App]({{ site.app_url }}). Für den Besuch dieser Informationsseite gilt zusätzlich der [Website-Datenschutz](/privacy-policy).

**Verantwortlicher**<br>
Nordpfad Solutions – Tristan Heisecke (Einzelunternehmen)<br>
Rotdornweg 12, 23683 Scharbeutz, Deutschland<br>
E-Mail [{{ site.email }}](mailto:{{ site.email }})

## Anmeldung mit Google oder E-Mail

Öffentliche Informationen zu Stempelstellen und Parkplätzen kannst du ohne Konto ansehen. Wenn du deinen Fortschritt speichern oder Freundschaften verwalten möchtest, benötigst du ein Konto. Wir verwenden dafür **Supabase Auth**.

Wenn du „Mit Google anmelden“ auswählst, authentifiziert dich Google. Über Supabase Auth erhalten wir von Google deine Kontokennung und E-Mail-Adresse sowie, soweit freigegeben, den Bestätigungsstatus der Adresse, deinen Namen und dein Profilbild. Wir verwenden diese Angaben, um dich wiederzuerkennen, deine Anmeldung abzusichern und dein Profil einzurichten. Dein Google-Passwort erhalten wir nicht. Die Anmeldung benötigt keinen Zugriff auf Gmail, Kontakte oder Google Drive.

Bestätigungs- und Passwort-E-Mails verschickt Supabase Auth über den E-Mail-Dienst **Resend**. Dafür verarbeitet Resend in unserem Auftrag deine E-Mail-Adresse, den Nachrichteninhalt einschließlich des Bestätigungslinks sowie Versand- und Zustelldaten. Bei der Anmeldung mit E-Mail und Passwort verwaltet Supabase Auth das Passwort als Hashwert. Unser App-Backend erhält kein Klartextpasswort. Wir speichern die Zuordnung zwischen deiner Anmeldekennung und deinem App-Konto sowie die für die Sitzung nötigen Daten. Grundlage ist die Bereitstellung deines Kontos nach Art. 6 Abs. 1 lit. b DSGVO.

Wir verkaufen deine Google-Nutzerdaten nicht und nutzen sie weder für Werbung noch zum Training von KI-Modellen. Für Anmeldung, Speicherung und Betrieb verarbeiten die unten genannten Dienstleister die jeweils erforderlichen Daten. Welche Profilangaben andere sehen können, erfährst du im nächsten Abschnitt.

## Profil und gemeinsame Aktivitäten

Für deine Kontofunktionen speichern wir Profil und Profilbild, Einrichtungsstatus, Abzeichen, Stempelbesuche mit Zeitangaben, persönliche Notizen, Touren, Freundschaftsanfragen und Stempelberechtigungen (Art. 6 Abs. 1 lit. b DSGVO). Ein ausgewähltes Profilfoto wird verkleinert und hochgeladen.

Andere angemeldete Personen können deinen Profilnamen und dein Profilbild finden. Touren und deine ausgewählte Abzeichen-Vitrine sind für andere angemeldete Personen sichtbar. Besuche und Fortschritt können gegenseitig bestätigte Freunde und Administratoren einsehen. Deine privaten Stempelnotizen bleiben dir vorbehalten. In der Freundeansicht verwaltest du, wer für dich stempeln darf.

Wenn du eine Tour als Link oder GPX-Datei teilst, können Empfänger den Verlauf und die enthaltenen Orte erfahren. Bereits weitergegebene Dateien können wir nicht zurückholen. Hinweise zu Stempelstellen verarbeiten wir zur Aktualisierung der Informationen. Meldungen und Blockierungen verarbeiten wir zum Schutz der Nutzer und zur Prüfung von Missbrauch (Art. 6 Abs. 1 lit. f DSGVO).

## Standort, Ortssuche und Karten

Wenn du zustimmst, nutzen wir deinen Standort für die Kartenanzeige, Entfernungen und gewünschte Routen (Art. 6 Abs. 1 lit. a DSGVO und § 25 Abs. 1 TDDDG). Du kannst die Freigabe in den Geräte- oder Browsereinstellungen jederzeit für die Zukunft widerrufen und Orte manuell wählen. Die App zeichnet deinen Standort nicht im Hintergrund auf.

Bei der Routenplanung erhält unser Backend die benötigten Koordinaten. Für Wegberechnungen und die Ortssuche können Start und Ziel, Suchtext und gegebenenfalls Suchkoordinaten an Google Maps Platform gehen. Temporäre Startpositionen werden nach der Parkplatzberechnung gelöscht. Für die Ortssuche speichert das Backend den vereinheitlichten Suchtext, gegebenenfalls gerundete Koordinaten und Ergebnisse zwischen. Treffer sind sieben Tage gültig, leere Ergebnisse einen Tag. Abgelaufene Einträge werden beim nächsten Bereinigungslauf entfernt.

Webkarten und herunterladbare Karten nutzen OpenFreeMap und Kartendaten auf Grundlage von OpenStreetMap. Je nach Ansicht und Gerät liefern auch OpenStreetMap, Apple oder Google Karten aus. Beim Abruf erhalten die jeweiligen Anbieter technisch bedingt unter anderem deine IP-Adresse, Geräteinformationen und den angeforderten Kartenausschnitt. Für angeforderte Karten, Suchen und Routen gilt Art. 6 Abs. 1 lit. b DSGVO.

## Speicherung auf deinem Gerät

Wir speichern Sitzungsdaten und persönliche Offline-Daten, damit du angemeldet bleibst und Funktionen offline nutzen kannst. Beim Abmelden werden die Anmeldedaten und der persönliche Offline-Cache auf diesem Gerät entfernt. Melde dich auch auf weiteren Geräten ab. Heruntergeladene Kartenpakete kannst du unter „Offline-Karten“ löschen. Die Kartenpakete selbst enthalten keine persönlichen Stempelbesuche. Für diese technisch notwendigen Zugriffe gelten § 25 Abs. 2 Nr. 2 TDDDG und Art. 6 Abs. 1 lit. b DSGVO.

## Dienstleister und Verarbeitung im Ausland

- **Supabase** betreibt Anmeldung und Datenbank in London (Vereinigtes Königreich). Supabase Pte. Ltd. in Singapur und Supabase, Inc. in den USA können für Betrieb und Support beteiligt sein.
- **Google Cloud Run** betreibt das App-Backend in Belgien. **Google** verarbeitet bei der Google-Anmeldung und bei Kartenanfragen die für die jeweilige Funktion erforderlichen Daten.
- **Expo** kann bei der Auslieferung von App-Updates IP-Adresse und technische Geräte- und Versionsangaben erhalten.
- **Resend** (Plus Five Five, Inc., USA) versendet Bestätigungs- und Passwort-E-Mails und speichert die dafür nötigen Daten in den USA. Eine Stichprobe der versendeten E-Mails lässt Resend zur Erkennung von Spam und Phishing durch den Unterauftragsverarbeiter TypeSafe AI, Inc. (USA) automatisiert prüfen; dieser speichert die Inhalte nach Angaben von Resend nicht.
- **STRATO** betreibt unser E-Mail-Postfach. Wenn du uns schreibst, verwenden wir deine Absenderadresse und Nachricht zur Bearbeitung deiner Anfrage. Für Vertragsfragen gilt Art. 6 Abs. 1 lit. b DSGVO, für sonstige Anliegen unser berechtigtes Interesse an der Beantwortung nach Art. 6 Abs. 1 lit. f DSGVO. Erledigte Anfragen löschen wir, sobald keine Aufbewahrungspflichten oder Rechtsansprüche mehr entgegenstehen.

Für das Vereinigte Königreich gilt ein [Angemessenheitsbeschluss der EU-Kommission](https://commission.europa.eu/law/law-topic/data-protection/international-dimension-data-protection/adequacy-decisions_en) nach Art. 45 DSGVO. Bei weiteren Übermittlungen, etwa für Support außerhalb Europas, kommen je nach Empfänger ein anwendbarer Angemessenheitsbeschluss oder Standardvertragsklauseln nach Art. 46 DSGVO in Betracht. Mit Resend gelten für die Übermittlung in die USA EU-Standardvertragsklauseln (Art. 46 Abs. 2 lit. c DSGVO); nach eigenen Angaben ist der Anbieter außerdem nach dem EU-US Data Privacy Framework zertifiziert (Art. 45 DSGVO). Einzelheiten findest du in den Vereinbarungen von [Supabase](https://supabase.com/legal/dpa), [Google Cloud](https://cloud.google.com/terms/data-processing-addendum) und [Resend](https://resend.com/legal/dpa). Informationen und Kopien der einschlägigen Garantien kannst du bei uns anfordern.

## Aufbewahrung, Export und Kontolöschung

Deine Kontoinhalte bleiben gespeichert, bis du sie oder dein Konto löschst. Unter **Profil → Konto und Datenschutz** kannst du deine Daten als JSON exportieren und „Konto endgültig löschen“ auswählen. Falls du keinen Zugriff hast, schreibe von deiner Konto-Adresse an [{{ site.email }}](mailto:{{ site.email }}). Sende kein Passwort.

Wir löschen Profil, Bilder, Stempel, Notizen, Touren und Freundschaften aus der aktiven App-Datenbank. Bis die Löschung bei Supabase Auth erfolgreich ist, bleibt die benötigte Kennung für erneute Löschversuche gespeichert. Zum Schutz vor alten Anmeldetoken werden ein Hash der Nutzerkennung und eine gegebenenfalls vorhandene frühere Kontozuordnung nach Abschluss noch 30 Tage aufbewahrt. Dein Google-Konto bleibt bestehen. Du kannst die [Verbindung bei Google verwalten](https://myaccount.google.com/connections). Das Trennen der Verbindung löscht dein App-Konto nicht.

Zur Betriebssicherheit und Missbrauchsabwehr verarbeiten wir technische Protokolle wie IP-Adressen, Zeitpunkte und Fehlerangaben (Art. 6 Abs. 1 lit. f DSGVO). Für Google Cloud gelten in der Standardkonfiguration 30 Tage für Anwendungsprotokolle und 400 Tage für bestimmte Verwaltungs- und Systemereignisse. Im Supabase-Free-Tarif beträgt die Frist für API- und Datenbankprotokolle einen Tag. Für Sicherheitsereignisse der Anmeldung können andere Fristen gelten. Resend bewahrt E-Mail- und Protokolldaten nach eigenen Angaben 30 Tage auf, unabhängig von der Löschung deines Kontos. Technische Sicherungskopien werden nach den Löschzyklen der Dienstleister entfernt. Gesetzliche Aufbewahrungspflichten gelten nur für die jeweils betroffenen Unterlagen.

## Deine Rechte

Du kannst Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung und Datenübertragbarkeit verlangen. Einwilligungen kannst du jederzeit mit Wirkung für die Zukunft widerrufen. **Verarbeitungen aufgrund berechtigter Interessen kannst du aus Gründen deiner besonderen Situation widersprechen.** Schreibe dafür an [{{ site.email }}](mailto:{{ site.email }}).

Du kannst dich bei einer Datenschutzaufsichtsbehörde beschweren, etwa an deinem Wohnort oder beim [Unabhängigen Landeszentrum für Datenschutz Schleswig-Holstein](https://www.datenschutzzentrum.de/). Die App trifft keine ausschließlich automatisierten Entscheidungen mit rechtlicher oder ähnlich erheblicher Wirkung im Sinne von Art. 22 DSGVO.
