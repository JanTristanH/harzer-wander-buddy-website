---
layout: null
sitemap: false
---

{% assign counter = 0 %}
var documents = [{% for page in site.pages %}{% if page.url contains '.xml' or page.url contains 'assets' or page.url contains 'category' or page.url contains 'tag' %}{% else %}{
    "id": {{ counter }},
    "url": "{{ site.url }}{{site.baseurl}}{{ page.url }}",
    "title": "{{ page.title }}",
    "body": "{{ page.description }}"{% assign counter = counter | plus: 1 %}
    }, {% endif %}{% endfor %}{% for page in site.without-plugin %}{
    "id": {{ counter }},
    "url": "{{ site.url }}{{site.baseurl}}{{ page.url }}",
    "title": "{{ page.title }}",
    "body": "{{ page.description }}"{% assign counter = counter | plus: 1 %}
    }, {% endfor %}{% for page in site.posts %}{
    "id": {{ counter }},
    "url": "{{ site.url }}{{site.baseurl}}{{ page.url }}",
    "title": "{{ page.title }}",
    "body": "{{ page.description }}"{% assign counter = counter | plus: 1 %}
    }{% if forloop.last %}{% else %}, {% endif %}{% endfor %}];

var idx = lunr(function () {
    this.ref('id')
    this.field('title')
    this.field('body')

    documents.forEach(function (doc) {
        this.add(doc)
    }, this)
});

/* Results are built as DOM nodes, so neither the search term nor a title is ever read as HTML. */
function lunr_search(term) {
    function node(name, className, text) {
        var element = document.createElement(name);
        if (className) element.className = className;
        if (text) element.textContent = text;
        return element;
    }
    var results = [];
    try {
        if (term.trim()) results = idx.search(term);
    } catch (error) {
        // Not valid in lunr's query syntax, e.g. "HWN 46:". Search for the plain words instead.
        var words = term.replace(/[:~^+*-]/g, ' ').trim();
        if (words) results = idx.search(words);
    }
    var dialog = node('dialog', 'search-results');
    var heading = node('h2', '', (results.length === 1 ? '1 Ergebnis' : results.length + ' Ergebnisse') + ' für „' + term + '“');
    heading.id = 'search-results-title';
    dialog.setAttribute('aria-labelledby', heading.id);
    var list = node('ul');
    results.forEach(function (result, index) {
        var entry = documents[result.ref];
        var item = node('li', 'lunrsearchresult');
        item.style.setProperty('--i', Math.min(index, 8));
        var link = node('a');
        link.href = entry.url;
        link.append(node('span', 'title', entry.title), node('span', 'body', entry.body.length > 160 ? entry.body.substring(0, 160) + '…' : entry.body));
        item.append(link);
        list.append(item);
    });
    if (!results.length) list.append(node('li', 'lunrsearchresult', 'Nichts gefunden. Versuch es mit einer Stempelnummer oder einem Ort.'));
    var close = node('button', 'btn btn-primary', 'Schließen');
    close.type = 'button';
    close.addEventListener('click', function () { dialog.close(); });
    // A click on the backdrop hits the dialog itself; its content fills the box completely.
    dialog.addEventListener('click', function (event) { if (event.target === dialog) dialog.close(); });
    var content = node('div');
    var head = node('div', 'search-results-head');
    head.append(heading, close);
    content.append(head, list);
    dialog.append(content);
    document.getElementById('lunrsearchresults').replaceChildren(dialog);
    dialog.showModal();
    return false;
}
