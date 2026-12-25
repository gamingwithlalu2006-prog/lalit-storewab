(() => {
  'use strict';

  /* ---------- Settings: yahan apni links aur email dalein ---------- */
  const CONFIG = {
    whatsappUrl: '',   // WhatsApp channel link
    telegramUrl: '',   // Telegram channel link
    contactEmail: ''   // Contact email
  };

  const CATEGORIES = [
    'Entertainment', 'Music & Audio', 'Video Players', 'Education', 'Productivity',
    'Tools & Utility', 'Photography', 'Social Apps', 'Others'
  ];
  const FAV_KEY = 'lalitstore.favorites.v1';
  const DL_KEY = 'lalitstore.deviceDownloads.v1';
  const NAV = [
    ['index.html', 'Home', 'home'],
    ['apps.html', 'All Apps', 'apps'],
    ['categories.html', 'Categories', 'categories'],
    ['latest.html', 'Latest', 'latest'],
    ['favorites.html', 'Favorites', 'favorites']
  ];

  const page = document.body.dataset.page || 'home';
  const $ = (sel, root = document) => root.querySelector(sel);
  let main = null;
  let appsCache = null;

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  const store = {
    get(key, fallback) {
      try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; }
      catch { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage full or blocked */ }
    }
  };

  const ts = (d) => { const t = Date.parse(d); return Number.isNaN(t) ? 0 : t; };
  const fmtDate = (d) => {
    const t = ts(d);
    return t ? new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
  };
  const isHttps = (u) => { try { return new URL(u).protocol === 'https:'; } catch { return false; } };
  const hasDownload = (a) => isHttps(a.downloadUrl || '');

  /* ---------- Favorites & device-local download counts ---------- */
  const favs = () => store.get(FAV_KEY, []);
  const isFav = (id) => favs().includes(id);
  function toggleFav(id) {
    const list = favs();
    const i = list.indexOf(id);
    if (i >= 0) list.splice(i, 1); else list.push(id);
    store.set(FAV_KEY, list);
    return i < 0; // true when added
  }
  const dlMap = () => store.get(DL_KEY, {});
  const dlCount = (id) => dlMap()[id] || 0;
  function bumpDl(id) {
    const map = dlMap();
    map[id] = (map[id] || 0) + 1;
    store.set(DL_KEY, map);
  }

  /* ---------- Data ---------- */
  async function loadApps() {
    if (appsCache) return appsCache;
    const res = await fetch('data/apps.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error('Catalog request failed');
    const json = await res.json();
    appsCache = Array.isArray(json.apps) ? json.apps : [];
    return appsCache;
  }
  const byId = (id) => (appsCache || []).find((a) => a.id === id);

  /* ---------- UI helpers ---------- */
  function toast(msg) {
    const t = document.createElement('div');
    t.className = 'toast';
    t.setAttribute('role', 'status');
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2200);
  }

  function emptyState(msg) {
    return `<div class="empty"><p>${esc(msg || 'Nothing here yet.')}</p></div>`;
  }

  function card(a) {
    const icon = a.icon
      ? `<img src="${esc(a.icon)}" alt="" loading="lazy" width="64" height="64">`
      : `<span class="ph">${esc(a.name.charAt(0))}</span>`;
    return `<a class="app-card" href="app-details.html?id=${encodeURIComponent(a.id)}">
      <div class="app-icon">${icon}</div>
      <div class="app-meta">
        <h3>${esc(a.name)}</h3>
        <p>${esc(a.category)}</p>
        <p class="sub">v${esc(a.version)}${a.apkSize ? ' · ' + esc(a.apkSize) : ''}</p>
      </div>
    </a>`;
  }

  function grid(list) {
    return list.length ? `<div class="grid">${list.map(card).join('')}</div>` : emptyState();
  }

  function block(title, html, link) {
    if (!html) return '';
    return `<section class="block"><div class="wrap">
      <div class="block-head"><h2>${esc(title)}</h2>${link ? `<a href="${link}">View all</a>` : ''}</div>
      ${html}
    </div></section>`;
  }

  function catsHtml(apps) {
    return `<div class="cats">${CATEGORIES.map((c) => {
      const n = apps.filter((a) => a.category === c).length;
      return `<a class="cat" href="apps.html?cat=${encodeURIComponent(c)}"><h3>${esc(c)}</h3><span>${n}</span></a>`;
    }).join('')}</div>`;
  }

  /* ---------- Header & footer ---------- */
  function renderChrome() {
    $('#site-header').innerHTML = `<header class="site-header"><div class="wrap bar">
      <a class="brand" href="index.html"><span class="mark" aria-hidden="true">L</span><span>LALIT <b>STORE</b></span></a>
      <nav class="nav" aria-label="Main">
        ${NAV.map(([href, label, key]) =>
          `<a href="${href}" ${page === key ? 'aria-current="page"' : ''}>${label}</a>`).join('')}
      </nav>
      <form class="search" role="search" action="apps.html">
        <input type="search" name="q" placeholder="Search apps" aria-label="Search apps">
      </form>
    </div></header>`;

    const social = [];
    if (CONFIG.whatsappUrl) social.push(['WhatsApp Channel', CONFIG.whatsappUrl]);
    if (CONFIG.telegramUrl) social.push(['Telegram Channel', CONFIG.telegramUrl]);

    $('#site-footer').innerHTML = `<footer class="site-footer"><div class="wrap">
      <div class="foot-top"><strong>LALIT STORE</strong><span>Your Apps. One Store.</span></div>
      ${social.length ? `<div class="foot-social">${social.map(([n, u]) =>
        `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${n}</a>`).join('')}</div>` : ''}
      <div class="foot-links">
        <a href="about.html">About Us</a>
        <a href="contact.html">Contact Us</a>
        <a href="privacy.html">Privacy Policy</a>
        <a href="terms.html">Terms &amp; Conditions</a>
        <a href="disclaimer.html">Disclaimer</a>
      </div>
      <p class="fine">© ${new Date().getFullYear()} LALIT STORE. APK files are hosted on GitHub Releases.</p>
    </div></footer>`;
  }

  /* ---------- Pages ---------- */
  async function renderHome() {
    const apps = await loadApps();
    const monthAgo = Date.now() - 30 * 864e5;
    const featured = apps.filter((a) => a.featured).slice(0, 6);
    const trending = apps.filter((a) => a.trending).slice(0, 8);
    const latest = [...apps].sort((a, b) => ts(b.updated) - ts(a.updated)).slice(0, 8);
    const mine = apps
      .filter((a) => dlCount(a.id) > 0)
      .sort((a, b) => dlCount(b.id) - dlCount(a.id))
      .slice(0, 6);
    const recent = apps.filter((a) => ts(a.updated) >= monthAgo).length;

    main.innerHTML = `
      <section class="hero"><div class="wrap">
        <h1>Your Apps.<br>One Store.</h1>
        <p class="lead">Download Android apps as APK files from LALIT STORE. Check the version, size and permissions before you install.</p>
        <div class="cta">
          <a class="btn primary" href="apps.html">Browse all apps</a>
          <a class="btn ghost" href="latest.html">Latest updates</a>
        </div>
        <dl class="stats">
          <div><dt>${apps.length}</dt><dd>Apps</dd></div>
          <div><dt>${CATEGORIES.length}</dt><dd>Categories</dd></div>
          <div><dt>${recent}</dt><dd>Updated in last 30 days</dd></div>
        </dl>
      </div></section>
      ${apps.length ? '' : `<section class="block"><div class="wrap">${emptyState('Apps will appear here soon.')}</div></section>`}
      ${block('Featured Apps', featured.length ? grid(featured) : '')}
      ${block('Trending Apps', trending.length ? grid(trending) : '')}
      ${block('Latest Apps', latest.length ? grid(latest) : '', 'apps.html')}
      ${block('Downloaded on This Device', mine.length ? grid(mine) : '')}
      ${block('App Categories', catsHtml(apps), 'categories.html')}
    `;
  }

  async function renderApps() {
    const apps = await loadApps();
    const p = new URLSearchParams(location.search);
    main.innerHTML = `
      <section class="wrap page-head"><h1>All Apps</h1></section>
      <section class="wrap">
        <div class="toolbar">
          <input type="search" id="q" placeholder="Search by name or category" value="${esc(p.get('q') || '')}" aria-label="Search apps">
          <select id="cat" aria-label="Filter by category">
            <option value="">All categories</option>
            ${CATEGORIES.map((c) => `<option ${p.get('cat') === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
          </select>
          <select id="sort" aria-label="Sort apps">
            <option value="newest">Newest</option>
            <option value="downloads">Most downloaded (this device)</option>
            <option value="az">Alphabetical</option>
          </select>
        </div>
        <div id="results"></div>
      </section>
      <div style="height:48px"></div>`;

    const apply = () => {
      const q = $('#q').value.trim().toLowerCase();
      const cat = $('#cat').value;
      const sort = $('#sort').value;
      let list = apps.filter((a) =>
        (!cat || a.category === cat) &&
        (!q || a.name.toLowerCase().includes(q) || a.category.toLowerCase().includes(q)));
      list.sort(
        sort === 'az' ? (a, b) => a.name.localeCompare(b.name)
        : sort === 'downloads' ? (a, b) => dlCount(b.id) - dlCount(a.id)
        : (a, b) => ts(b.updated) - ts(a.updated)
      );
      $('#results').innerHTML = list.length
        ? grid(list)
        : emptyState(apps.length ? 'No apps match your search.' : 'Apps will appear here soon.');
    };
    ['q', 'cat', 'sort'].forEach((id) => $('#' + id).addEventListener('input', apply));
    apply();
  }

  async function renderCategories() {
    const apps = await loadApps();
    main.innerHTML = `
      <section class="wrap page-head"><h1>Categories</h1><p>Browse apps by what you need.</p></section>
      <section class="wrap" style="padding-bottom:48px">${catsHtml(apps)}</section>`;
  }

  async function renderDetails() {
    const apps = await loadApps();
    const id = new URLSearchParams(location.search).get('id');
    const a = apps.find((x) => x.id === id);
    if (!a) {
      main.innerHTML = `<section class="wrap page-head">
        <div class="empty"><h1>App not found</h1>
        <p style="margin-top:10px">This app may have been removed. <a href="apps.html">Browse all apps</a>.</p></div>
      </section>`;
      return;
    }
    document.title = `${a.name} – LALIT STORE`;

    const ok = hasDownload(a);
    const showPremium = a.premiumAuthorized === true && (a.premiumFeatures || []).length > 0;
    const list = (arr) => (arr && arr.length ? `<ul>${arr.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '<p>Not listed.</p>');
    const fav = isFav(a.id);

    main.innerHTML = `
      <section class="wrap">
        <div class="detail">
          <div class="app-icon">${a.icon
            ? `<img src="${esc(a.icon)}" alt="${esc(a.name)} icon">`
            : `<span class="ph">${esc(a.name.charAt(0))}</span>`}</div>
          <div>
            <h1 style="font-size:clamp(1.7rem,4.5vw,2.5rem)">${esc(a.name)}</h1>
            <p class="prose">${esc(a.developer || '')}</p>
            <dl>
              <div><dt>Version</dt><dd>${esc(a.version)}</dd></div>
              <div><dt>APK size</dt><dd>${esc(a.apkSize || '—')}</dd></div>
              <div><dt>Last updated</dt><dd>${fmtDate(a.updated)}</dd></div>
              <div><dt>Category</dt><dd>${esc(a.category)}</dd></div>
            </dl>
            <div class="actions">
              <a class="btn primary big" data-dl="${esc(a.id)}"
                 href="${ok ? esc(a.downloadUrl) : '#'}"
                 ${ok ? 'target="_blank" rel="noopener noreferrer"' : 'aria-disabled="true"'}>Download APK</a>
              <button class="btn ghost fav-btn" data-fav="${esc(a.id)}" aria-pressed="${fav}">${fav ? 'Saved to favorites' : 'Add to favorites'}</button>
              <button class="btn ghost" data-share="${esc(a.id)}">Share app</button>
            </div>
            ${ok ? '' : '<p class="warn">The download link for this app is unavailable right now. Please check back soon.</p>'}
            <p class="count-note" style="margin-top:14px">Downloads on this device: <span id="dlcount">${dlCount(a.id)}</span> (global count not available)</p>
          </div>
        </div>
      </section>

      <section class="wrap details-body">
        <div class="prose">
          ${(a.screenshots || []).length ? `<h2>Screenshots</h2>
            <div class="shots">${a.screenshots.map((s) => `<img src="${esc(s)}" alt="${esc(a.name)} screenshot" loading="lazy">`).join('')}</div>` : ''}
          <h2>About this app</h2>
          <p class="pre">${esc(a.description || 'No description yet.')}</p>
          ${a.whatsNew ? `<h2>What's new</h2><p class="pre">${esc(a.whatsNew)}</p>` : ''}
          ${showPremium ? `<h2>Premium features</h2>${list(a.premiumFeatures)}` : ''}
          <h2>Permissions</h2>${list(a.permissions)}
          <h2>How to install</h2>
          <ol>
            <li>Tap Download APK.</li>
            <li>If Android asks, allow installs from your browser for this download.</li>
            <li>Open the downloaded file and tap Install.</li>
          </ol>
        </div>
      </section>`;
  }

  async function renderFavorites() {
    const apps = await loadApps();
    const list = favs().map((id) => apps.find((a) => a.id === id)).filter(Boolean);
    main.innerHTML = `
      <section class="wrap page-head"><h1>Favorites</h1><p>Saved in this browser.</p></section>
      <section class="wrap" style="padding-bottom:48px">
        ${list.length
          ? `<div class="grid">${list.map((a) => `<div class="fav-item">${card(a)}
              <button class="btn ghost small" data-unfav="${esc(a.id)}">Remove</button></div>`).join('')}</div>`
          : emptyState('No favorites yet. Open any app and tap "Add to favorites".')}
      </section>`;
  }

  async function renderLatest() {
    const apps = await loadApps();
    const list = [...apps].sort((a, b) => ts(b.updated) - ts(a.updated)).slice(0, 60);
    main.innerHTML = `
      <section class="wrap page-head"><h1>Latest Updates</h1><p>Apps updated most recently.</p></section>
      <section class="wrap" style="padding-bottom:48px">
        ${list.length ? `<ul class="updates">${list.map((a) => `
          <li class="update">
            <div class="app-icon sm">${a.icon ? `<img src="${esc(a.icon)}" alt="" loading="lazy">` : `<span class="ph">${esc(a.name.charAt(0))}</span>`}</div>
            <div>
              <h3><a href="app-details.html?id=${encodeURIComponent(a.id)}">${esc(a.name)}</a></h3>
              <p>Version ${esc(a.version)} · ${fmtDate(a.updated)}${a.apkSize ? ' · ' + esc(a.apkSize) : ''}</p>
              ${a.whatsNew ? `<p class="pre">${esc(a.whatsNew)}</p>` : ''}
            </div>
            ${hasDownload(a)
              ? `<a class="btn ghost small" data-dl="${esc(a.id)}" href="${esc(a.downloadUrl)}" target="_blank" rel="noopener noreferrer">Get update</a>`
              : '<span class="count-note">Link unavailable</span>'}
          </li>`).join('')}</ul>`
          : emptyState('No updates yet.')}
      </section>`;
  }

  const LEGAL = {
    about: ['About Us', `
      <p>LALIT STORE is a simple place to find and download Android apps as APK files. Every app has its own page with version, file size, developer, permissions and install steps.</p>
      <h2>How downloads work</h2>
      <p>APK files are hosted on GitHub Releases. When you tap Download, the file is fetched from that release page. We list and describe the apps; we do not change the files.</p>`],
    contact: ['Contact Us', () => CONFIG.contactEmail
      ? `<p>For questions, copyright requests or app listing requests, email <a href="mailto:${esc(CONFIG.contactEmail)}">${esc(CONFIG.contactEmail)}</a>.</p>`
      : '<p>Contact details are not available yet. Please check back soon.</p>'],
    privacy: ['Privacy Policy', `
      <p>LALIT STORE does not require an account and does not ask you for personal information.</p>
      <h2>What is stored</h2>
      <p>Your favorites and the download counts shown on the Downloaded on This Device section are saved only in your browser's local storage. They are never sent to us.</p>
      <h2>Third-party services</h2>
      <p>Downloads, fonts and social links are provided by GitHub, Google Fonts and the linked channels. Those services follow their own privacy policies.</p>`],
    terms: ['Terms & Conditions', `
      <p>By using LALIT STORE you agree to use downloaded apps only where you have the right to do so.</p>
      <h2>Apps</h2>
      <p>Apps belong to their respective developers and remain subject to their own licenses and terms. We may add, update or remove listings at any time.</p>
      <h2>Your responsibility</h2>
      <p>Check permissions and only install apps you trust.</p>`],
    disclaimer: ['Disclaimer', `
      <p>LALIT STORE does not create or own the apps listed here. Apps are provided as published by their developers.</p>
      <h2>Install carefully</h2>
      <p>Android may warn you when installing apps from outside the Play Store. Only install apps you trust. We are not responsible for losses or damage caused by third-party apps.</p>
      <h2>Information may change</h2>
      <p>Versions, sizes and details can change. Check the release page before installing.</p>`]
  };

  function renderLegal(key) {
    const [title, body] = LEGAL[key];
    const html = typeof body === 'function' ? body() : body;
    document.title = `${title} – LALIT STORE`;
    main.innerHTML = `<section class="wrap legal"><h1>${esc(title)}</h1>${html}</section>`;
  }

  const ROUTES = {
    home: renderHome,
    apps: renderApps,
    categories: renderCategories,
    details: renderDetails,
    favorites: renderFavorites,
    latest: renderLatest,
    about: () => renderLegal('about'),
    contact: () => renderLegal('contact'),
    privacy: () => renderLegal('privacy'),
    terms: () => renderLegal('terms'),
    disclaimer: () => renderLegal('disclaimer')
  };

  /* ---------- Actions ---------- */
  async function share(a) {
    const url = new URL(`app-details.html?id=${encodeURIComponent(a.id)}`, location.href).href;
    if (navigator.share) {
      try { await navigator.share({ title: a.name, text: `${a.name} on LALIT STORE`, url }); } catch { /* cancelled */ }
      return;
    }
    try { await navigator.clipboard.writeText(url); toast('Link copied'); }
    catch { toast(url); }
  }

  document.addEventListener('click', (e) => {
    const dl = e.target.closest('[data-dl]');
    if (dl) {
      if (dl.getAttribute('aria-disabled') === 'true' || dl.getAttribute('href') === '#') {
        e.preventDefault();
        toast('Download link is unavailable right now.');
        return;
      }
      bumpDl(dl.dataset.dl);
      const c = $('#dlcount');
      if (c) c.textContent = dlCount(dl.dataset.dl);
      return;
    }

    const fav = e.target.closest('[data-fav]');
    if (fav) {
      const on = toggleFav(fav.dataset.fav);
      fav.setAttribute('aria-pressed', String(on));
      fav.textContent = on ? 'Saved to favorites' : 'Add to favorites';
      toast(on ? 'Added to favorites' : 'Removed from favorites');
      return;
    }

    const unfav = e.target.closest('[data-unfav]');
    if (unfav) {
      toggleFav(unfav.dataset.unfav);
      toast('Removed from favorites');
      renderFavorites();
      return;
    }

    const sh = e.target.closest('[data-share]');
    if (sh) {
      const a = byId(sh.dataset.share);
      if (a) share(a);
    }
  });

  async function init() {
    main = $('#main');
    renderChrome();
    main.innerHTML = '<div class="wrap" style="padding:72px 0"><p class="count-note">Loading apps…</p></div>';
    try {
      await (ROUTES[page] || ROUTES.home)();
    } catch {
      main.innerHTML = `<section class="wrap page-head">${emptyState('Could not load apps. Check your connection and refresh the page.')}</section>`;
    }
  }

  init();
})();
