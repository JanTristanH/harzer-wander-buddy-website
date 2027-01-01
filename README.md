# harzer-wander-buddy-website
Harzer Wander Buddy Website

## Statische Gastansicht

Die neue Karten-/Listenansicht unter `/preview/overview/` verwendet die echte
Expo-Webapp. GitHub Actions baut sie mit statischem CAP-Datenadapter zusammen
mit der Jekyll-Website. Neue freigegebene App-UI wird automatisch übernommen;
die bestehenden Titel-URLs der Stempelstellen bleiben erhalten. Vor dem Merge
muss die Pages-Quelle einmalig auf **GitHub Actions** eingestellt werden.

[Build, Datenaktualisierung und SEO-Umschaltung](docs/static-guest-overview.md)
· [Review und nächste Verbesserungen](docs/static-guest-overview-review.md)


## Wander-Assistent

Der KI-Assistent unter `/assistent` ist ausgeschaltet, bis `assistant_url` gesetzt ist. Aufbau, lokaler Start und Veröffentlichung stehen in [docs/wander-assistent.md](docs/wander-assistent.md).

## Used jeykell theme
[Memoirs](https://bootstrapstarter.com/jekyll-theme-memoirs/)

## Commands to run
- `gem install bundler`
- `bundle install`
- `bundle exec jekyll serve --watch`

## Compress images

[Using sqoosh app.](https://squoosh.app/editor)

## Colors

|usage|color hex|
|-----|-----|
| background current| #f4f4f4 |
| background | #e6e7dd |
| accent | #189726 |
|||

Sonderstempelbilder und ihre öffentlichen App-Links sind in [docs/special-stamp-images.md](docs/special-stamp-images.md) beschrieben.
