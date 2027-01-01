/* /overview: sort the table by distance, narrow it to a radius and preview a stamp without leaving the list.
   The position is used in this page only; this script never sends it. */
(function () {
  var box = document.getElementById('in-der-naehe');
  var table = box && box.parentElement.querySelector('table');
  if (!table) return;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  var body = table.tBodies[0];

  /* ---- Motion helpers ---- */

  function characters(element) {
    var node = element.firstChild;
    var base = element.getBoundingClientRect();
    return Array.from(element.textContent).map(function (char, index) {
      var range = document.createRange();
      range.setStart(node, index);
      range.setEnd(node, index + 1);
      var rect = range.getBoundingClientRect();
      return { char: char, x: rect.left - base.left, y: rect.top - base.top };
    });
  }

  /* Letters shared by both labels slide to their new place, the others fade. The real text stays in the DOM. */
  function morph(element, text) {
    if (element.textContent === text) return;
    if (still.matches || !element.animate) { element.textContent = text; return; }
    element.querySelectorAll('.morph').forEach(function (old) { old.remove(); });
    var before = characters(element);
    element.textContent = text;
    var after = characters(element);
    var layer = document.createElement('span');
    layer.className = 'morph';
    layer.setAttribute('aria-hidden', 'true');
    function letter(item, frames) {
      var span = document.createElement('span');
      span.textContent = item.char;
      span.style.left = item.x + 'px';
      span.style.top = item.y + 'px';
      layer.append(span);
      return span.animate(frames, { duration: 320, easing: 'cubic-bezier(.2, .8, .2, 1)', fill: 'both' });
    }
    var from = 0;
    var last;
    after.forEach(function (item) {
      var match = before.findIndex(function (old, index) { return index >= from && old.char === item.char; });
      if (match >= 0 && match - from < 8) {
        before.slice(from, match).forEach(function (old) { letter(old, [{ opacity: 1 }, { opacity: 0, filter: 'blur(4px)' }]); });
        last = letter(item, [{ transform: 'translate(' + (before[match].x - item.x) + 'px,' + (before[match].y - item.y) + 'px)' }, { transform: 'none' }]);
        from = match + 1;
      } else {
        last = letter(item, [{ opacity: 0, filter: 'blur(4px)' }, { opacity: 1, filter: 'blur(0)' }]);
      }
    });
    before.slice(from).forEach(function (old) { letter(old, [{ opacity: 1 }, { opacity: 0, filter: 'blur(4px)' }]); });
    element.append(layer);
    last.onfinish = function () { layer.remove(); };
  }

  /* Rolls every digit to its new value. Digits are keyed from the right, so the ones place stays the ones place. */
  function roll(element, number) {
    var digits = String(number).split('');
    while (element.children.length > digits.length) element.firstChild.remove();
    while (element.children.length < digits.length) {
      var wheel = document.createElement('span');
      var strip = document.createElement('span');
      strip.textContent = '0123456789'.split('').join('\n');
      wheel.append(strip);
      element.prepend(wheel);
    }
    digits.forEach(function (digit, index) {
      element.children[index].firstChild.style.transform = 'translateY(-' + digit * 10 + '%)';
    });
  }

  /* ---- Distance and radius ---- */

  var rows = Array.from(body.rows).map(function (row) {
    var cell = row.cells[2];
    return { row: row, cell: cell, text: cell.textContent, position: cell.textContent.split(',').map(Number) };
  });

  function distance(from, to) {
    var rad = Math.PI / 180;
    var a = Math.pow(Math.sin((to[0] - from[0]) * rad / 2), 2) +
      Math.cos(from[0] * rad) * Math.cos(to[0] * rad) * Math.pow(Math.sin((to[1] - from[1]) * rad / 2), 2);
    return 12742 * Math.asin(Math.sqrt(a));
  }

  function kilometres(item) {
    return item.km.toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' km';
  }

  function setUpNearby() {
    var button = box.querySelector('[data-nearby]');
    var label = box.querySelector('[data-nearby-label]');
    var status = box.querySelector('[data-nearby-status]');
    var panel = box.querySelector('[data-radius]');
    var range = panel.querySelector('input');
    var reset = panel.querySelector('[data-radius-reset]');
    var sorted = false;
    var doneTimer;
    box.hidden = false;

    function show(items) {
      items.forEach(function (item) {
        item.cell.textContent = item.text;
        item.row.hidden = false;
        if (sorted) {
          var strong = document.createElement('strong');
          strong.textContent = kilometres(item);
          item.cell.prepend(strong, document.createElement('br'));
        }
        body.append(item.row);
      });
      table.tHead.rows[0].cells[2].textContent = sorted ? 'Luftlinie und Koordinaten' : 'Koordinaten';
    }

    function narrow() {
      var radius = Number(range.value);
      var count = 0;
      rows.forEach(function (item) {
        item.row.hidden = item.km > radius;
        if (!item.row.hidden) count += 1;
      });
      var noun = count === 1 ? 'Stempelstelle' : 'Stempelstellen';
      roll(panel.querySelector('[data-radius-km]'), radius);
      roll(panel.querySelector('[data-radius-count]'), count);
      panel.querySelector('[data-radius-noun]').textContent = noun;
      range.setAttribute('aria-valuetext', radius + ' Kilometer, ' + count + ' ' + noun);
      range.style.setProperty('--fill', (radius - range.min) / (range.max - range.min || 1) * 100 + '%');
      reset.hidden = count === rows.length;
    }

    range.addEventListener('input', narrow);
    reset.addEventListener('click', function () {
      range.value = range.max;
      narrow();
      range.focus();
    });

    button.addEventListener('click', function () {
      if (button.getAttribute('aria-disabled') === 'true') return;
      clearTimeout(doneTimer);
      if (sorted) {
        sorted = false;
        button.dataset.state = '';
        panel.hidden = true;
        rows.forEach(function (item) { delete item.km; });
        show(rows);
        morph(label, 'Stempel in meiner Nähe finden');
        status.textContent = 'Die Tabelle ist wieder nach Stempelnummer sortiert.';
        return;
      }
      /* aria-disabled keeps the keyboard focus on the button while the browser asks for permission. */
      button.setAttribute('aria-disabled', 'true');
      button.dataset.state = 'loading';
      morph(label, 'Standort wird abgerufen');
      status.textContent = 'Standort wird abgerufen …';
      navigator.geolocation.getCurrentPosition(function (result) {
        var here = [result.coords.latitude, result.coords.longitude];
        rows.forEach(function (item) { item.km = distance(here, item.position); });
        var byDistance = rows.slice().sort(function (a, b) { return a.km - b.km; });
        sorted = true;
        show(byDistance);
        range.min = Math.ceil(byDistance[0].km);
        range.max = Math.ceil(byDistance[byDistance.length - 1].km);
        range.value = range.max;
        panel.hidden = false;
        narrow();
        button.removeAttribute('aria-disabled');
        button.dataset.state = 'done';
        morph(label, 'Nach Nähe sortiert');
        doneTimer = setTimeout(function () {
          button.dataset.state = '';
          morph(label, 'Nach Nummer sortieren');
        }, 1600);
        status.textContent = 'Die Tabelle ist jetzt nach Luftlinie ab deinem Standort sortiert. Der tatsächliche Fußweg ist länger.';
      }, function (error) {
        button.removeAttribute('aria-disabled');
        button.dataset.state = '';
        morph(label, 'Stempel in meiner Nähe finden');
        status.textContent = error.code === 1
          ? 'Du hast den Standort nicht freigegeben, daher bleibt die Sortierung nach Nummer. Du kannst das jederzeit in den Browsereinstellungen ändern.'
          : 'Dein Standort konnte gerade nicht ermittelt werden. Versuch es bitte gleich noch einmal.';
      }, { timeout: 15000, maximumAge: 60000 });
    });
  }

  if (navigator.geolocation && rows.every(function (item) { return item.position.length === 2 && item.position.every(isFinite); })) {
    setUpNearby();
  }

  /* ---- Preview: read about a stamp and keep your place in the list ---- */

  var dialog = document.querySelector('.stamp-preview');
  if (!dialog || !dialog.showModal || !window.fetch) return;
  var title = dialog.querySelector('h2');
  var content = dialog.querySelector('[data-preview-body]');
  var link = dialog.querySelector('[data-preview-link]');
  var cache = {};
  var current;
  var opener;

  function load(url) {
    if (!cache[url]) {
      cache[url] = fetch(url).then(function (response) {
        if (!response.ok) throw new Error(response.status);
        return response.text();
      }).then(function (html) {
        var page = new DOMParser().parseFromString(html, 'text/html');
        var source = page.querySelector('.entry-featured-image img');
        var credit = page.querySelector('.entry-featured-image + div[style*="italic"]');
        var description = page.querySelector('meta[name="description"]');
        return {
          image: source && { src: source.getAttribute('src'), alt: source.alt },
          credit: credit && credit.innerHTML,
          text: description ? description.content : ''
        };
      });
      cache[url].catch(function () { delete cache[url]; });
    }
    return cache[url];
  }

  function paragraph(text, className) {
    var element = document.createElement('p');
    element.textContent = text;
    if (className) element.className = className;
    return element;
  }

  function fill(item, data) {
    content.replaceChildren();
    if (data.image) {
      var image = document.createElement('img');
      image.src = data.image.src;
      image.alt = data.image.alt;
      content.append(image);
    }
    if (data.credit) {
      var credit = document.createElement('div');
      credit.className = 'stamp-preview-credit';
      credit.innerHTML = data.credit; // own article markup, needed for the image licence links
      content.append(credit);
    }
    if (item.km !== undefined) content.append(paragraph(kilometres(item) + ' Luftlinie von deinem Standort', 'stamp-preview-km'));
    content.append(paragraph(data.text));
  }

  rows.forEach(function (item) {
    var anchor = item.row.cells[1].querySelector('a');
    if (!anchor) return;
    var open = document.createElement('button');
    open.type = 'button';
    open.className = 'stamp-peek';
    open.setAttribute('aria-haspopup', 'dialog');
    open.setAttribute('aria-label', 'Vorschau: ' + anchor.textContent);
    open.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/></svg>';
    open.addEventListener('click', function () {
      current = anchor.href;
      opener = open;
      title.textContent = item.row.cells[0].textContent + ' · ' + anchor.textContent;
      link.href = anchor.href;
      content.replaceChildren(paragraph('Vorschau wird geladen …'));
      dialog.showModal();
      load(anchor.href).then(function (data) {
        if (current === anchor.href) fill(item, data);
      }).catch(function () {
        if (current === anchor.href) content.replaceChildren(paragraph('Die Vorschau konnte nicht geladen werden. Der Artikel öffnet sich über den Link.'));
      });
    });
    anchor.after(open);
  });

  // Safari does not focus a clicked button, so the browser alone would not find the way back.
  dialog.addEventListener('close', function () { opener.focus({ preventScroll: true }); });
  dialog.querySelector('.stamp-preview-close').addEventListener('click', function () { dialog.close(); });
  dialog.addEventListener('click', function (event) {
    if (event.target !== dialog) return;
    var rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
})();
