/* Keep campaign attribution in navigation URLs without storing visitor identifiers. */
(function (root) {
  const keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'ad_group_id', 'click_id', 'oppref'];
  function read(search) {
    const params = new URLSearchParams(search);
    return Object.fromEntries(keys.flatMap(key => {
      const value = (params.get(key) || '').trim().slice(0, 256);
      return value && !/[{}\x00-\x1f]/.test(value) ? [[key, value]] : [];
    }));
  }
  function decorate(href, base, attribution) {
    const url = new URL(href, base);
    const current = new URL(base);
    const allowed = url.origin === current.origin ||
      (url.protocol === 'https:' && ['valases.com', 'www.valases.com', 'test.valases.com'].includes(url.hostname));
    if (!/^https?:$/.test(url.protocol) || !allowed || href.startsWith('#')) return href;
    for (const [key, value] of Object.entries(attribution)) {
      if (!url.searchParams.has(key)) url.searchParams.set(key, value);
    }
    return url.href;
  }
  if (typeof module === 'object' && module.exports) {
    module.exports = { read, decorate };
    return;
  }
  // Only called for a persisted demo. Never inspect arbitrary form inputs.
  root.valasesSavedDemo = async function (email, eventId) {
    if (typeof root.oaiq !== 'function') return;
    const pixelId = 'SKksuLuVVtyhX3uyURy6Wy';
    let matched = false;
    try {
      if (email && root.crypto?.subtle) {
        const bytes = new TextEncoder().encode(email.trim().toLowerCase());
        const digest = await root.crypto.subtle.digest('SHA-256', bytes);
        const email_sha256 = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
        root.oaiq('init', {pixelId, user: {email_sha256}});
        matched = true;
      }
    } catch { /* Hashing unavailable. Never fall back to clear text. */ }
    try {
      root.oaiq('measure', 'lead_created', {type:'customer_action'}, ...(eventId ? [{event_id:eventId}] : []));
    } catch { /* A blocked pixel cannot affect the form. */ }
    finally {
      if (matched) {
        try { root.oaiq('init', {pixelId, user:{}}); } catch { /* optional SDK */ }
      }
    }
  };

  // Count an assessment or pricing view after the relevant content is visible for a second.
  const slug = root.location.pathname.replace(/^\//,'').replace(/\.html$|\/$/,'');
  const detail = /^(accounting|corporate-tax|excel|individual-tax|python-coding|role|workplace-english|mcq-aptitude)-assessments$/.test(slug);
  const catalog = slug === 'assessments';
  const contentSelector = catalog ? 'main.catalog-page .catalog-hero' :
    detail ? 'main .skill-overview' : slug === 'pricing' ? 'main #mcq, main #tools' : null;
  if (contentSelector && root.IntersectionObserver && root.oaiq) {
    const timers = new Map();
    const sent = new Set();
    const observer = new root.IntersectionObserver(entries => {
      for (const {target, intersectionRatio} of entries) {
        clearTimeout(timers.get(target));
        const id = catalog || detail ? slug : 'pricing-' + target.id;
        if (intersectionRatio < 0.15 || sent.has(id) || root.document.hidden) continue;
        timers.set(target, setTimeout(() => {
          if (root.document.hidden || sent.has(id)) return;
          sent.add(id);
          observer.unobserve(target);
          try { root.oaiq('measure', 'contents_viewed', {type:'contents', contents:[{id,content_type:'product'}]}); }
          catch { /* optional SDK */ }
        }, 1000));
      }
    }, {threshold:0.15});
    root.document.querySelectorAll(contentSelector).forEach(el => observer.observe(el));
  }
  const attribution = read(root.location.search);
  root.valasesCampaignAttribution = attribution;
  if (!Object.keys(attribution).length) return;
  const update = link => {
    const href = link.getAttribute('href');
    try {
      if (href) link.setAttribute('href', decorate(href, root.location.href, attribution));
    } catch { /* A malformed link must not interrupt navigation or form setup. */ }
  };
  root.document.querySelectorAll('a[href]').forEach(update);
  root.document.addEventListener('click', event => {
    const link = event.target.closest?.('a[href]');
    if (link) update(link);
  }, true);
})(typeof window === 'object' ? window : globalThis);
