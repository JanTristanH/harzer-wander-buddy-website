---
layout: page
title: Kontakt
description: Schreib dem Team vom Harzer Wanderbuddy, wenn du eine Frage zur Website oder App hast oder dir ein Fehler aufgefallen ist.
permalink: /contact
comments: false
---

<form action="https://formspree.io/{{site.formspreePath}}" method="POST">
<p class="mb-4">Hast du eine Frage zur Website oder App? Schreib uns. Wenn dir ein Fehler aufgefallen ist, schick am besten den Link zur Seite mit.</p>
<div class="form-group row">
<div class="col-md-6">
<input class="form-control" type="text" name="name" aria-label="Name" placeholder="Name*" required>
</div>
<div class="col-md-6">
<input class="form-control" type="email" name="_replyto" aria-label="E-Mail-Adresse" placeholder="E-Mail-Adresse*" required>
</div>
</div>
<textarea rows="8" class="form-control mb-3" name="message" aria-label="Nachricht" placeholder="Nachricht*" required></textarea>
<input class="btn btn-dark" type="submit" value="Senden">
</form>