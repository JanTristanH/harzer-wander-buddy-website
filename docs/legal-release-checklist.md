# Website: Veröffentlichung und Anbietervereinbarungen

Stand: 14. Oktober 2026. Website und App sind getrennte Projekte. Die Website verlinkt jetzt auf die verfügbare Web-App. Dieser PR deployt keine App-Funktionen und schließt keine Anbietervereinbarungen ab.

## Erledigt im Website-PR

- Betreiber: Nordpfad Solutions – Tristan Heisecke, Einzelunternehmen, Rotdornweg 12, 23683 Scharbeutz.
- USt-ID **DE462683424**, aus dem vom Betreiber bereitgestellten Zuteilungsschreiben übernommen. Keine separate behördliche Validierung behauptet.
- Impressum auf § 5 DDG umgestellt; veraltete TMG-/OS-Plattform-Texte entfernt.
- Website-Datenschutz getrennt von App-Datenschutz beschrieben.
- Formspree-Kontaktformular und Konfiguration entfernt; Kontakt ausschließlich per E-Mail über STRATO.
- Tally-Einbettung und Wartelistenwerbung entfernt. Navigation, Footer und Share-Fallback verlinken auf https://app.harzer-wander-buddy.de.
- Produktseite unter /app; alte URL /app-waitlist führt zur Web-App weiter.
- Jekyll-Ausschlussliste zusammengeführt, damit docs und scripts nicht veröffentlicht werden.

## Recherche: bestätigt und noch kontobezogen zu prüfen

### Resend: Konto-E-Mails der App

Seit Dezember 2026 versendet Resend statt STRATO die Bestätigungs- und Passwort-E-Mails von Supabase Auth. STRATO bleibt für Domain und Postfach. App-Datenschutz und Nutzungshinweise werden nur noch in `backend/hwb/srv/legal-content.js` im App-Repository gepflegt; `/policies/privacy-policy` und `/policies/terms-of-service` leiten dorthin weiter. Die Datenschutzhinweise für diese Website bleiben in `_pages/privacy-policy.md`. Quellen: [DPA](https://resend.com/legal/dpa), [DSGVO-Seite](https://resend.com/security/gdpr).

### STRATO: Domain und E-Mail

Der Betreiber hat bestätigt, dass die STRATO-AVV automatisch Bestandteil seines Vertrags ist. Dieser Punkt ist geklärt; geltende Vertragsunterlagen zur Dokumentation aufbewahren. Die öffentliche STRATO-FAQ bestätigt die automatische Einbeziehung für Verträge ab 18.07.2022. Keine Hosting-Protokollfrist von STRATO auf GitHub Pages übertragen.

Quellen: [STRATO AVV-FAQ](https://www.strato.de/faq/vertrag/fragen-zur-auftragsverarbeitungsvertrag-avv-und-der-neuen-eu-datenschutzgrundverordnung-dsgvo/), [AVV](https://www.strato.de/agb/avv/).

### GitHub Pages

GitHub bestätigt das Protokollieren der Besucher-IP für Sicherheitszwecke. Die Datenschutzerklärung beschreibt internationale Verarbeitung, EU-US Data Privacy Framework und Standardvertragsklauseln. Der veröffentlichte DPA bildet einen Teil des GitHub Customer Agreement; daraus lässt sich ohne Konto-/Vertragsunterlagen keine pauschale Einbeziehung für dieses persönliche Pages-Konto bestätigen. GitHub unterscheidet eigene Verantwortlichkeit und Auftragsverarbeitung je nach Zweck.

Für dieses persönliche Konto ist die Einbeziehung nicht bestätigt. Es gibt aber einen von GitHub dokumentierten konkreten Weg: Eine Organisation für Nordpfad Solutions – Tristan Heisecke verwenden, unter Organisations-Einstellungen → Terms of Service das GitHub Customer Agreement lesen und über „Sign GitHub customer terms“ im Namen des Unternehmens annehmen. Anschließend die Website in dieser Organisation betreiben und die geltenden Vertrags-/DPA-Unterlagen archivieren. Die aktuelle Customer-Terms-Übersicht nennt beim DPA Enterprise Cloud, Enterprise Unified, Teams und Copilot; deshalb keine automatische DPA-Abdeckung von Pages unter einem Free-Organisationskonto zusichern. Den gewünschten Tarif und Pages-Umfang vor einer kostenpflichtigen Buchung oder Repository-Übertragung anhand der Vereinbarung bzw. mit GitHub bestätigen. Das bloße Anlegen einer Organisation genügt nicht.

Alternativ kann GitHub als Quellcode-/Build-Plattform bleiben, während die erzeugten statischen Website-Dateien bei einem Hostinganbieter mit klarer AVV bereitgestellt werden. Ein STRATO-Webhostingpaket wäre hierfür eine mögliche Option; das vorhandene Domain-/Mailpaket belegt noch keinen verfügbaren Webspace. Ein solcher Umzug und DNS-Änderungen sind nicht Teil dieses PR.

Wie andere Betreiber es öffentlich beschreiben: W3C weist in seiner Datenschutzerklärung auf GitHub Pages, Besucher-IP-Protokolle, Sicherheitszwecke und GitHubs Datenschutzerklärung hin. Das ist eine nachvollziehbare Transparenzpraxis, aber kein Nachweis über W3Cs interne Verträge und kein Freibrief für andere Betreiber. Eine ältere GitHub-Community-Diskussion berichtet von Corporate Terms als DPA-Weg; für die heutige Umsetzung ist die aktuelle offizielle Anleitung maßgeblich.

Zusätzliche Quellen: [Customer Agreement für Organisationen annehmen](https://docs.github.com/en/organizations/managing-organization-settings/upgrading-to-the-github-customer-agreement), [aktuelle Customer Terms und DPA-Produktumfang](https://github.com/customer-terms), [W3C-Datenschutz](https://www.w3.org/policies/privacy/), [Community-Diskussion von 2018/2019](https://github.com/orgs/community/discussions/22277).

Quellen: [Pages und Besucher-IP](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages), [GitHub Datenschutz](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement), [GitHub DPA](https://github.com/customer-terms/github-data-protection-agreement).

### Formspree: entfernt

Das Kontaktformular und die Formspree-Konfiguration sind entfernt. Neue Website-Kontaktanfragen werden per E-Mail an das STRATO-Postfach gerichtet. Für künftige Website-Übermittlungen entfällt damit die Formspree-Vertragsklärung. Eventuell vorhandene alte Formularnachrichten und Kopien werden durch die Code-Änderung nicht gelöscht: Formspree-Formular deaktivieren und nicht mehr benötigte Daten nach Zweckende löschen, soweit keine konkrete Aufbewahrungspflicht entgegensteht.

### Ehemalige Tally-Warteliste

Es werden über die Website keine neuen Tally-Anmeldungen mehr erhoben. Bereits gespeicherte Anmeldungen bleiben jedoch bei Tally und gegebenenfalls im E-Mail-Postfach, bis der Betreiber sie löscht. Formular wbYe7Z im Tally-Konto schließen, eingebettete und direkte Anmeldung deaktivieren und Daten/Kopien nach Zweckende löschen, soweit keine konkrete Aufbewahrungspflicht besteht. Keine automatische Kontolöschung durch diesen PR.

## Deine Reihenfolge für die Website

1. STRATO-AVV ist bestätigt. Für GitHub Pages den oben beschriebenen Organisations-/Vertragsweg oder eine getrennte Hostinglösung wählen; der konkrete Pages-DPA-Umfang bleibt zu bestätigen.
2. Alte Tally-Warteliste schließen und nicht mehr benötigte Einträge/Kopien löschen. Erledigte Kontaktanfragen auch in Formspree und E-Mail-Postfach löschen.
3. Betreiberangaben und gegebenenfalls separat zugeteilte Wirtschafts-ID/Registereintrag prüfen. Eine USt-ID ist kein Nachweis einer Wirtschafts-ID. Tristan Heisecke als redaktionell verantwortliche Person für die Beiträge bestätigen.
4. Grüne CI prüfen, PR mergen und GitHub-Pages-Deployment abwarten.
5. /impressum, /privacy-policy, /contact, /policies/terms-of-service, /app und /app-waitlist sowie Navigation, Footer und Share-Links kontrollieren. App-Links müssen zur produktiven Web-App führen; keine Verbindung zu Tally oder Formspree soll entstehen.

Prüfungen: `node scripts/check-website-release.cjs` und mit passender Ruby-/Bundler-Version `JEKYLL_ENV=production bundle exec jekyll build --strict_front_matter`. Die CI nutzt Ruby 3.3.

## Danach die App veröffentlichen

Die bereits im App-Repository vorbereiteten Änderungen benötigen ein separates App-/Backend-Deployment:

1. Für die Anmeldung wird Supabase Auth verwendet. AVV/DPA und Transfergarantien für Supabase und Google Cloud prüfen und `LEGAL_TRANSFER_DETAILS` im Backend vervollständigen.
2. Die Kontolöschung einschließlich Supabase Auth mit einem Testkonto prüfen. Die dafür benötigten Admin-Zugangsdaten ausschließlich serverseitig bereitstellen.
3. Den vorbereiteten Einstieg `util/runAccountDeletionJob.js` als Cloud Run Job in europe-west1 deployen und über Cloud Scheduler, zum Beispiel alle fünf Minuten, ausführen lassen. Gleiche migrierte Datenbank und Server-Secrets verwenden. Job-Fehler/überfällige Warteschlangeneinträge überwachen. Die erfolgreiche Einrichtung mit `ACCOUNT_DELETION_SCHEDULER_CONFIRMED=true` bestätigen. Der Timer im Webserver allein ist bei anfragebasierter CPU-Zuteilung/Skalierung auf null kein verlässlicher Scheduler.
4. `MOBILE_CORS_ORIGINS` auf die produktiven Web-Ursprünge setzen, `npm run check:legal-release --prefix backend/hwb` ausführen und mit einem isolierten produktionsnahen Testkonto Export, Kontolöschung und Provider-Wiederholung testen.
5. Nach erfolgreichem Deployment die Löschseite ohne Anmeldung prüfen und erst dann `app_account_deletion_url` auf `https://app.harzer-wander-buddy.de/legal/konto-loeschen` setzen.

6. Native Release-Builds mit den reduzierten Berechtigungen erstellen. Datenschutz-URL, Google-Play-Lösch-URL, Data Safety/Apple Privacy Labels, EU-Händlerstatus und Review-Testzugang in den Store-Konsolen vervollständigen. Falls Sign in with Apple angeboten wird, dessen Tokenwiderruf bei Löschung gesondert implementieren. Eine erfolgreiche Website-Veröffentlichung ersetzt diese Store-Schritte nicht.


## Google-Anmeldung

Nach dem Website-Deployment https://www.harzer-wander-buddy.de/policies/terms-of-service ohne Anmeldung prüfen und im Google-Auth-Branding als Nutzungsbedingungen hinterlegen. Als Startseite https://www.harzer-wander-buddy.de/app und als Datenschutzerklärung https://www.harzer-wander-buddy.de/policies/privacy-policy verwenden. Beide Seiten ohne Anmeldung prüfen. Die zwei `/policies/`-Adressen leiten auf `https://app.harzer-wander-buddy.de/legal/nutzungshinweise` und `https://app.harzer-wander-buddy.de/legal/datenschutz` weiter; bereits hinterlegte Adressen funktionieren dadurch weiter.

## Rechtliche Quellen

- [§ 5 DDG](https://www.gesetze-im-internet.de/ddg/__5.html)
- [Eingestellte OS-Plattform](https://consumer-redress.ec.europa.eu/site-relocation_en)
- [Supabase-DPA](https://supabase.com/legal/customer-resources/data-processing-addendum), [Google Cloud CDPA](https://support.google.com/cloud/answer/6329727?hl=en)
- [Cloud Run Jobs mit Cloud Scheduler](https://docs.cloud.google.com/run/docs/execute/jobs-on-schedule)
