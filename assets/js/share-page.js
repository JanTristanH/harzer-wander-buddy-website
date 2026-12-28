(function () {
  const SHARE_KIND = (document.body && document.body.dataset.shareKind) || 'generic';
  const stateNode = document.querySelector('[data-share-state]');
  const chipNode = document.querySelector('[data-share-chip]');
  const openNode = document.querySelector('[data-share-open]');
  const webNode = document.querySelector('[data-share-web]');
  const fineprintNode = document.querySelector('[data-share-fineprint]');

  const MOBILE_USER_AGENT = /Android|iPhone|iPad|iPod|Mobile/i;
  const SAFE_FALLBACK = 'https://app.harzer-wander-buddy.de';
  const WEB_APP_BASE = SAFE_FALLBACK + '/app/rnweb';
  const ROUTE_SEGMENTS = { parking: 'parking', stamp: 'stamps', tour: 'tours' };

  function readParam(name) {
    const value = new URLSearchParams(window.location.search).get(name);
    return value ? value.trim() : '';
  }

  function isSafeId(value) {
    // "." and ".." would be resolved away by URL normalisation.
    return /^[A-Za-z0-9._:-]+$/.test(value) && value !== '.' && value !== '..';
  }

  function resolveRoute(kind, id, poiKind) {
    if (!isSafeId(id)) {
      return null;
    }

    const type = kind === 'poi' ? poiKind : kind;
    const segment = Object.prototype.hasOwnProperty.call(ROUTE_SEGMENTS, type) ? ROUTE_SEGMENTS[type] : null;
    return segment ? `${segment}/${encodeURIComponent(id)}` : null;
  }

  function buildNativeTarget(kind, id, poiKind) {
    const route = resolveRoute(kind, id, poiKind);
    return route ? `harzerwanderbuddyapp://${route}` : null;
  }

  // The web app serves every detail route directly; opening only its root
  // would drop the shared item and land on the list or the onboarding.
  function buildWebTarget(kind, id, poiKind) {
    const route = resolveRoute(kind, id, poiKind);
    return route ? `${WEB_APP_BASE}/${route}` : null;
  }

  function setState(message) {
    if (stateNode) {
      stateNode.textContent = message;
    }
  }

  function setChip(message) {
    if (chipNode) {
      chipNode.textContent = message;
    }
  }

  function setOpenLink(target) {
    if (openNode && target) {
      openNode.href = target;
    }
  }

  function setFineprint(message) {
    if (fineprintNode) {
      fineprintNode.textContent = message;
    }
  }

  function resolveShareConfig() {
    const url = new URL(window.location.href);
    const kind = SHARE_KIND !== 'generic' ? SHARE_KIND : (readParam('type') || 'generic');
    const id = readParam('id');
    const poiKind = (readParam('poiKind') || readParam('subtype') || readParam('kind')).toLowerCase();
    const title = readParam('title');
    const description = readParam('description');
    const image = readParam('image');

    return {
      kind,
      id,
      poiKind,
      title,
      description,
      image,
      hasPreviewQuery: url.searchParams.has('title') || url.searchParams.has('description') || url.searchParams.has('image'),
    };
  }

  const share = resolveShareConfig();
  const target = buildNativeTarget(share.kind, share.id, share.poiKind);
  const fallbackTarget = SAFE_FALLBACK;
  const effectiveTarget = target || fallbackTarget;

  if (share.kind === 'poi') {
    if (share.poiKind === 'parking') {
      setChip('Parkplatz');
    } else if (share.poiKind === 'stamp') {
      setChip('Stempelstelle');
    } else if (share.poiKind === 'tour') {
      setChip('Tour');
    } else {
      setChip('Ort');
    }
  } else if (share.kind === 'stamp') {
    setChip('Stempelstelle');
  } else if (share.kind === 'parking') {
    setChip('Parkplatz');
  } else if (share.kind === 'tour') {
    setChip('Tour');
  } else {
    setChip('Harzer Wanderbuddy');
  }

  if (!target && share.kind !== 'generic') {
    setState('Ungültiger oder unvollständiger Link. Du wirst zur Web-App weitergeleitet.');
  } else if (target) {
    setState('Link wird in der App geöffnet …');
  } else {
    setState('Web-App wird geöffnet ...');
  }

  if (share.hasPreviewQuery && (share.title || share.description || share.image)) {
    const previewBits = [];

    if (share.title) {
      previewBits.push(share.title);
    }

    if (share.description) {
      previewBits.push(share.description);
    }

    if (share.image) {
      previewBits.push(`Bild: ${share.image}`);
    }

    setFineprint(previewBits.join(' · '));
  }

  setOpenLink(effectiveTarget);
  const webTarget = buildWebTarget(share.kind, share.id, share.poiKind);
  if (webNode && webTarget) {
    webNode.href = webTarget;
  }
  if (openNode) {
    openNode.textContent = target ? 'In der App öffnen' : 'Web-App öffnen';
  }

  if (share.kind !== 'generic' && effectiveTarget && MOBILE_USER_AGENT.test(navigator.userAgent)) {
    window.setTimeout(() => {
      window.location.href = effectiveTarget;
    }, 650);
  }

  window.addEventListener('load', () => {
    if (share.kind !== 'generic' && effectiveTarget && MOBILE_USER_AGENT.test(navigator.userAgent)) {
      setState('Wenn die App nicht automatisch öffnet, tippe auf "In der App öffnen".');
      return;
    }

    if (share.kind !== 'generic' && effectiveTarget) {
      setState('Tippe auf "In der App öffnen", um den geteilten Link zu öffnen.');
      return;
    }

    setState('Dieser Link führt zur Web-App und nicht direkt in die App.');
  });
})();
