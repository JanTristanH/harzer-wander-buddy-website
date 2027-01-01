const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const appUrl = 'https://app.harzer-wander-buddy.de';
const config = read('_config.yml');
assert.match(config, /legal_vat_id: 'DE462683424'/);
assert.match(config, /app_url: 'https:\/\/app\.harzer-wander-buddy\.de'/);
assert.equal((config.match(/^exclude:/gm) || []).length, 1, 'Use one effective exclusion list');
assert.ok(config.includes("app_plan_url: '" + appUrl + "/app/rnweb/onboarding'"));
const navigation = read('_data/navigation.yml');
assert.ok(navigation.includes(appUrl));
const layout = read('_layouts/default.html');
assert.ok(layout.includes("item.url contains '://'"), 'External menu links must not receive the site base URL');
assert.ok(layout.includes('href="{{ site.app_url }}">App öffnen'));
const page = read('_pages/app.html');
assert.ok(page.includes('class="app-btn" href="{{ site.app_plan_url }}">'), 'The app page must lead to the live app');
assert.ok(config.includes("app_privacy_url: '" + appUrl + "/legal/datenschutz'"));
assert.ok(config.includes("app_terms_url: '" + appUrl + "/legal/nutzungshinweise'"));
for (const source of [layout, page, read('_pages/privacy-policy.md')]) {
  assert.ok(source.includes('{{ site.app_privacy_url }}'), 'Link the public app privacy policy');
}
for (const source of [layout, page]) {
  assert.ok(source.includes('href="{{ site.app_terms_url }}"'), 'Link the app usage notes');
}
// Store and sign-in consoles may still use the old URLs.
for (const [file, permalink, key] of [
  ['app-privacy-policy', '/policies/privacy-policy', 'app_privacy_url'],
  ['terms-of-service', '/policies/terms-of-service', 'app_terms_url'],
]) {
  const forward = read('_pages/redirects/' + file + '.html');
  assert.ok(forward.includes('permalink: ' + permalink + '\n'));
  assert.ok(forward.includes('http-equiv="refresh" content="0; url={{ site.' + key + ' }}"'));
  assert.ok(forward.includes('<a href="{{ site.' + key + ' }}">'), 'Keep a visible link without automatic forwarding');
}
const redirect = read('_pages/redirects/app-waitlist.html');
assert.match(redirect, /permalink: \/app-waitlist/);
assert.match(redirect, /http-equiv="refresh" content="0; url={{ site.app_url }}"/);
for (const file of ['_pages/tally-form.md', 'assets/js/external-form.js', 'scripts/check-external-form.cjs']) {
  assert.ok(!fs.existsSync(path.join(root, file)), file + ' must be removed');
}
for (const file of ['_config.yml', '_data/navigation.yml', '_data/app_landing.yml', '_layouts/default.html', '_layouts/share.html', '_pages/app.html', '_pages/privacy-policy.md', 'assets/js/share-page.js', 'llms.txt']) {
  assert.ok(!/tally\.so|Warteliste|app-waitlist/.test(read(file)), file + ' must not advertise the former waitlist');
}
const setting = key => config.match(new RegExp('^' + key + ": '(.*)'", 'm'))?.[1];
if (setting('assistant_url')) {
  assert.match(setting('assistant_url'), /^https:\/\/[^/]+$/, 'assistant_url must be an https origin without a trailing slash');
  assert.ok(setting('assistant_host'), 'The privacy policy must name the company that hosts the assistant');
}
assert.ok(read('_pages/privacy-policy.md').includes('## Wander-Assistent'), 'Describe the assistant in the privacy policy');
assert.ok(read('_pages/assistent.html').includes('Ich bin ein KI-Assistent.'), 'Tell visitors about the AI before the first message');
const contact = read('_pages/contact.md');
assert.ok(contact.includes('href="mailto:{{ site.email }}"'), 'Contact must provide the email alternative');
assert.ok(!/<(form|input|textarea)( |>)/i.test(contact), 'Contact must not submit to a form service');
for (const file of ['_config.yml', '_pages/contact.md', '_pages/privacy-policy.md', '_pages/impressum.md']) {
  assert.ok(!/formspree/i.test(read(file)), file + ' must not use or describe Formspree');
}
const shareScript = read('assets/js/share-page.js');
function runShare(kind, query, mobile = false) {
  const nodes = Object.fromEntries(['state', 'chip', 'open', 'web', 'fineprint'].map(key => [key, {}]));
  const listeners = {};
  const timers = [];
  const location = { href: 'https://www.harzer-wander-buddy.de/share/?' + query, search: '?' + query };
  vm.runInNewContext(shareScript, {
    URL, URLSearchParams,
    document: { body: { dataset: { shareKind: kind } }, querySelector: selector => nodes[selector.replace('[data-share-', '').replace(']', '')] },
    navigator: { userAgent: mobile ? 'iPhone' : 'Desktop' },
    window: { location, setTimeout: callback => timers.push(callback), addEventListener: (event, callback) => { listeners[event] = callback; } },
  });
  listeners.load();
  return { nodes, timers, location };
}
let result = runShare('generic', '');
assert.equal(result.nodes.open.href, appUrl);
assert.equal(result.nodes.open.textContent, 'Web-App öffnen');
assert.equal(result.nodes.web.href, undefined, 'Generic shares keep the web app root');
result = runShare('stamp', 'id=bad%2Fid');
assert.equal(result.nodes.open.href, appUrl, 'Unsafe IDs must fall back to the web app');
assert.equal(result.nodes.web.href, undefined, 'Unsafe IDs must not build a web deep link');
result = runShare('stamp', 'id=42', true);
assert.equal(result.nodes.open.href, 'harzerwanderbuddyapp://stamps/42', 'Preserve existing native share destinations');
assert.equal(result.nodes.web.href, appUrl + '/app/rnweb/stamps/42', 'Web button must open the shared stamp');
for (const [kind, query, route] of [
  ['parking', 'id=2ef45a4d-f6d8', 'parking/2ef45a4d-f6d8'],
  ['tour', 'id=abc', 'tours/abc'],
  ['poi', 'id=7&poiKind=parking', 'parking/7'],
  ['poi', 'id=8&kind=stamp', 'stamps/8'],
]) {
  const deep = runShare(kind, query);
  assert.equal(deep.nodes.web.href, appUrl + '/app/rnweb/' + route, 'Web button must deep link ' + kind + ' ' + query);
}
for (const [kind, query] of [
  ['generic', 'type=constructor&id=42'], ['generic', 'type=__proto__&id=42'],
  ['poi', 'id=42&poiKind=__proto__'], ['poi', 'id=42&poiKind=constructor'],
  ['stamp', 'id=.'], ['stamp', 'id=..'], ['parking', 'id='], ['tour', ''],
]) {
  const fallback = runShare(kind, query);
  assert.equal(fallback.nodes.web.href, undefined, 'No web deep link for ' + kind + ' ' + query);
  assert.equal(fallback.nodes.open.href, appUrl, 'Fall back to the web app for ' + kind + ' ' + query);
}
assert.equal(runShare('poi', 'id=9').nodes.web.href, undefined, 'Unknown POI kinds keep the web app root');
assert.equal(result.timers.length, 1);
result.timers[0]();
assert.equal(result.location.href, 'harzerwanderbuddyapp://stamps/42');
console.log('Website legal configuration, app links, legacy redirect and share fallback checks passed.');
