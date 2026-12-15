/* Commentaires intégrés au canevas, sans compte.
   Ajoute une bulle 💬 à côté des titres, des lignes de l'horaire et des thèmes.
   Les commentaires sont enregistrés par /api/comments (Vercel). */
(() => {
  const API = location.hostname.endsWith('github.io') ? 'https://js2027-canevas.vercel.app' : '';
  const NAME_KEY = 'cm-name';
  // Chaque page a ses propres commentaires : <script src="commentaires.js" data-page="court">
  // préfixe les sections par « court: ». Sans data-page (page complète), on garde les clés d'origine.
  const SCRIPT = document.currentScript;
  const PAGE = (SCRIPT && SCRIPT.dataset.page) || '';
  const PREFIX = PAGE ? PAGE + ':' : '';
  const ofPage = c => PREFIX ? String(c.target || '').startsWith(PREFIX) : !String(c.target || '').includes(':');

  // ---------- Styles ----------
  const css = `
.cm-note{background:#fff6dc;border-bottom:2px solid #FFCC4E;padding:10px max(5vw,16px);font-size:14.5px;color:#1b1f24}
.cm-note b{color:#003469}
.cm-btn{display:inline-flex;align-items:center;gap:4px;vertical-align:middle;margin-left:8px;padding:2px 8px;border:1px solid color-mix(in srgb,currentColor 35%,transparent);border-radius:999px;background:transparent;color:inherit;font:600 13px/1.4 inherit;font-family:inherit;cursor:pointer;opacity:.55;transition:opacity .15s,background .15s}
.cm-btn:hover,.cm-btn:focus-visible,.cm-btn.has{opacity:1}
.cm-btn.has{background:#fff6dc;border-color:#FFCC4E;color:#003469}
.cm-btn svg{width:15px;height:15px;flex:none}
.cm-btn:focus-visible{outline:2px solid #0061AF;outline-offset:2px}
.row.cm-row{grid-template-columns:5.2em minmax(0,1fr) auto}
.row.cm-row>.cm-btn{align-self:start;margin:2px 0 0}
.day h3 .cm-btn{opacity:.85}
.cm-active{outline:3px solid #FFCC4E;outline-offset:4px;border-radius:2px}
.cm-fab{position:fixed;left:16px;bottom:16px;z-index:40;display:inline-flex;align-items:center;gap:8px;padding:10px 16px;border:0;border-radius:999px;background:#003469;color:#fff;font:600 15px/1.2 inherit;font-family:inherit;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.18)}
.cm-fab svg{width:18px;height:18px}
.cm-fab:focus-visible{outline:3px solid #FFCC4E;outline-offset:2px}
.cm-panel{position:fixed;top:0;right:0;bottom:0;z-index:50;width:min(440px,100vw);display:flex;flex-direction:column;background:var(--bg,#fff);color:var(--ink,#1b1f24);border-left:1px solid var(--rule,#dfe3e8);box-shadow:-8px 0 30px rgba(0,0,0,.15);transform:translateX(105%);transition:transform .2s ease;visibility:hidden}
.cm-panel.open{transform:none;visibility:visible}
@media(max-width:640px){.cm-panel{top:auto;width:100vw;height:88vh;border-left:0;border-top:1px solid var(--rule,#dfe3e8);border-radius:14px 14px 0 0;transform:translateY(105%)}}
.cm-head{padding:16px 18px 12px;border-bottom:1px solid var(--rule,#dfe3e8);display:grid;grid-template-columns:1fr auto;gap:4px 12px;align-items:start}
.cm-head small{color:var(--mut,#5a6270);font-size:13px}
.cm-head h2{font-size:19px;margin:2px 0 0;line-height:1.25}
.cm-x{border:0;background:transparent;font-size:26px;line-height:1;cursor:pointer;color:inherit;padding:2px 6px;border-radius:6px}
.cm-x:focus-visible{outline:2px solid #0061AF}
.cm-all{grid-column:1/-1;justify-self:start;border:0;background:none;padding:0;color:#0061AF;font:inherit;font-size:14px;text-decoration:underline dotted;text-underline-offset:3px;cursor:pointer}
.cm-list{flex:1;overflow-y:auto;padding:8px 18px;overscroll-behavior:contain}
.cm-empty{color:var(--mut,#5a6270);font-size:15px;padding:12px 0}
.cm-c{padding:12px 0;border-bottom:1px solid var(--rule,#dfe3e8)}
.cm-c:last-child{border-bottom:0}
.cm-meta{font-size:13px;color:var(--mut,#5a6270);margin-bottom:3px}
.cm-meta b{color:var(--head,#003469);font-size:14px;margin-right:6px}
.cm-txt{white-space:pre-wrap;overflow-wrap:anywhere;font-size:15px;line-height:1.5}
.cm-grp{margin:14px 0 2px;font-size:15px;color:var(--head,#003469)}
.cm-grp button{border:0;background:none;padding:0;color:inherit;font:inherit;font-weight:700;text-align:left;cursor:pointer;text-decoration:underline dotted;text-underline-offset:3px}
.cm-grp em{font-weight:400;color:var(--mut,#5a6270);font-size:13px}
.cm-form{border-top:1px solid var(--rule,#dfe3e8);padding:12px 18px 16px;display:grid;gap:8px;background:var(--bg,#fff)}
.cm-form label{font-size:13px;color:var(--mut,#5a6270);display:grid;gap:3px}
.cm-form input,.cm-form textarea{font:inherit;font-size:15px;padding:8px 10px;border:1px solid var(--rule,#c9cfd6);border-radius:8px;background:var(--bg,#fff);color:var(--ink,#1b1f24);width:100%}
.cm-form textarea{min-height:92px;resize:vertical}
.cm-form input:focus,.cm-form textarea:focus{outline:2px solid #0061AF;outline-offset:0;border-color:transparent}
.cm-row2{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.cm-send{border:0;border-radius:8px;background:#003469;color:#fff;font:600 15px/1 inherit;font-family:inherit;padding:11px 18px;cursor:pointer}
.cm-send[disabled]{opacity:.6;cursor:default}
.cm-send:focus-visible{outline:3px solid #FFCC4E;outline-offset:2px}
.cm-status{font-size:14px;color:var(--mut,#5a6270)}
.cm-status.err{color:#b9443e}
.cm-panel [hidden]{display:none!important}
.cm-hp{position:absolute!important;left:-9999px!important;width:1px;height:1px;overflow:hidden}
.cm-hint{font-size:12.5px;color:var(--mut,#5a6270)}
@media print{.cm-btn,.cm-fab,.cm-panel,.cm-note{display:none!important}}
`;
  const style = document.createElement('style');
  style.textContent = css + `
.cm-btn.has{opacity:1;background:transparent;border:0;padding:0 2px;gap:0;color:var(--ink,#1b1f24)}
.cm-btn.has:hover .cm-av,.cm-btn.has:focus-visible .cm-av{transform:translateY(-2px)}
.cm-av{display:inline-block;width:32px;height:28px;flex:none;transition:transform .12s;vertical-align:middle}
.cm-av svg{display:block;width:32px;height:28px;overflow:visible}
.cm-av .ring{stroke:var(--bg,#fff);stroke-width:2.5}
.cm-btn.has .cm-av+.cm-av{margin-left:-5px}


.cm-add{display:inline-grid;place-items:center;width:30px;height:22px;margin-left:8px;border:1px solid color-mix(in srgb,currentColor 35%,transparent);border-radius:999px;opacity:.55;transition:opacity .15s}
.cm-add svg{width:15px;height:15px}
.cm-btn.has:hover .cm-add,.cm-btn.has:focus-visible .cm-add{opacity:1}
.day h3 .cm-btn.has{color:#fff}
.cm-pop{position:absolute;z-index:45;width:min(360px,calc(100vw - 24px));background:var(--bg,#fff);color:var(--ink,#1b1f24);border:1px solid var(--rule,#dfe3e8);border-top:4px solid #FFCC4E;box-shadow:0 10px 28px rgba(0,0,0,.2);padding:10px 14px 12px;font-size:14.5px;line-height:1.5;border-radius:4px}
.cm-pop .cm-pi{display:grid;grid-template-columns:32px 1fr;gap:0 10px;padding:8px 0;border-bottom:1px solid var(--rule,#dfe3e8)}
.cm-pop .cm-pi:last-of-type{border-bottom:0}
.cm-pop .cm-pi .cm-av .ring,.cm-c .cm-av .ring{stroke:none}
.cm-pop .cm-pm{font-size:12.5px;color:var(--mut,#5a6270)}
.cm-pop .cm-pm b{color:var(--head,#003469);font-size:13.5px;margin-right:6px}
.cm-pop .cm-pt{white-space:pre-wrap;overflow-wrap:anywhere}
.cm-pop button{margin-top:6px;border:0;background:none;padding:0;font:700 14px/1.4 inherit;font-family:inherit;color:var(--head,#003469);cursor:pointer}
.cm-pop button:hover{text-decoration:underline}
.cm-c{display:grid;grid-template-columns:32px 1fr;gap:0 10px}
.cm-c .cm-av{margin-top:1px}
@media print{.cm-pop{display:none!important}}
`;
  document.head.appendChild(style);

  // Pastille d'initiales, couleur stable par nom.
  const COLORS = ['#0061AF', '#00804A', '#C0392B', '#6B4FA8', '#B35C00', '#00707A', '#A3306B', '#003469', '#5E6B00', '#7A4A2A', '#2E7D9A', '#8E44AD'];
  const colorMap = new Map(); // nom → couleur, attribuée dans l'ordre du premier commentaire
  const personKey = name => String(name || '').trim().toLowerCase();
  function assignColors(list) {
    colorMap.clear();
    for (const c of [...list].sort((a, b) => a.date.localeCompare(b.date))) {
      const k = personKey(c.name);
      if (k && !colorMap.has(k)) colorMap.set(k, COLORS[colorMap.size % COLORS.length]);
    }
  }
  const initials = name => {
    const w = String(name || '').replace(/\(.*?\)/g, ' ').replace(/[^\p{L}\p{N}\s'-]/gu, ' ').trim().split(/[\s'-]+/).filter(Boolean);
    if (!w.length) return '?';
    return (w.length === 1 ? w[0].slice(0, 2) : w[0][0] + w[w.length - 1][0]).toUpperCase();
  };
  const colorFor = name => {
    const k = personKey(name);
    if (!k) return '#8b95a3';
    if (colorMap.has(k)) return colorMap.get(k);
    let x = 0; for (const ch of k) x = (x * 31 + ch.codePointAt(0)) >>> 0;
    return COLORS[x % COLORS.length];
  };
  // Bulle de commentaire dessinée d'un seul trait (corps arrondi + pointe), initiales au centre.
  const BUBBLE = 'M11.5 1H20.5A10.5 10.5 0 0 1 20.5 22H13L4.5 27.5L5.2 19.9A10.5 10.5 0 0 1 11.5 1Z';
  const bubble = (label, fill, ink, cls) => {
    const e = document.createElement('span');
    e.className = cls;
    e.setAttribute('aria-hidden', 'true');
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 32 28');
    const ring = document.createElementNS(NS, 'path');
    ring.setAttribute('d', BUBBLE); ring.setAttribute('class', 'ring'); ring.setAttribute('fill', 'none');
    const body = document.createElementNS(NS, 'path');
    body.setAttribute('d', BUBBLE); body.setAttribute('fill', fill);
    const t = document.createElementNS(NS, 'text');
    t.setAttribute('x', '16'); t.setAttribute('y', '11.8');
    t.setAttribute('text-anchor', 'middle'); t.setAttribute('dominant-baseline', 'central');
    t.setAttribute('fill', ink); t.setAttribute('font-size', label.length > 2 ? '10' : '11.5'); t.setAttribute('font-weight', '700');
    t.textContent = label;
    svg.append(ring, body, t);
    e.append(svg);
    return e;
  };
  const avatar = name => bubble(initials(name), colorFor(name), '#fff', 'cm-av');

  const ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12z"/></svg>';

  // ---------- Utilitaires ----------
  const txt = el => (el ? el.textContent : '').replace(/\s+/g, ' ').trim();
  const slug = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);
  const fmt = iso => {
    try { return new Date(iso).toLocaleString('fr-CA', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }); }
    catch { return ''; }
  };
  const h = (tag, attrs = {}, ...kids) => {
    const e = document.createElement(tag);
    for (const k in attrs) {
      if (k === 'class') e.className = attrs[k];
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] !== false && attrs[k] != null) e.setAttribute(k, attrs[k] === true ? '' : attrs[k]);
    }
    for (const c of kids.flat()) if (c != null) e.append(c);
    return e;
  };

  // ---------- Repérer les éléments commentables ----------
  const targets = new Map(); // key -> { key, label, el, btn }
  const used = new Set();
  function register(el, label, baseKey, place) {
    if (!label) return;
    let key = PREFIX + (baseKey || slug(label)), k = key, n = 2;
    while (used.has(k)) k = key + '-' + n++;
    used.add(k);
    const btn = h('button', { type: 'button', class: 'cm-btn', 'data-cm': k });
    btn.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); closePop(); openFor(k); });
    btn.addEventListener('mouseenter', () => { if (!noHover.matches) showPop(k); });
    btn.addEventListener('mouseleave', () => { if (!noHover.matches) hidePop(); });
    btn.addEventListener('focus', () => { if (btn.matches(':focus-visible')) showPop(k); });
    btn.addEventListener('blur', () => hidePop());
    place(btn);
    targets.set(k, { key: k, label, el, btn });
  }

  function scan() {
    const main = document.querySelector('main') || document.body;
    main.querySelectorAll('h2').forEach(el => {
      register(el, txt(el), el.id || null, b => el.append(b));
    });
    main.querySelectorAll('h3').forEach(el => {
      const parentId = el.parentElement && el.parentElement.id;
      const ownId = el.id || (parentId && el.parentElement.firstElementChild === el ? parentId : null);
      register(el, txt(el), ownId, b => el.append(b));
    });
    main.querySelectorAll('.day').forEach(day => {
      const dayName = txt(day.querySelector('h3')).split('·')[0].trim();
      day.querySelectorAll('.row').forEach(row => {
        const t = row.querySelector('.t');
        const time = !t ? '' : (t.firstChild && t.firstChild.nodeType === 3 ? t.firstChild.textContent.trim() : txt(t));
        const title = txt(row.querySelector(':scope > div:nth-child(2) > b'));
        if (!title) return;
        const label = [dayName, time, title].filter(Boolean).join(' · ');
        register(row, label, null, b => { row.classList.add('cm-row'); row.append(b); });
      });
    });
    main.querySelectorAll('tbody tr').forEach(tr => {
      const first = tr.querySelector('td');
      if (!first) return;
      const sectionTitle = txt(tr.closest('section') && tr.closest('section').querySelector('h2'));
      const label = (sectionTitle ? sectionTitle + ' · ' : '') + txt(first);
      register(tr, label, null, b => first.append(b));
    });
  }

  // ---------- Données ----------
  let comments = [];
  let loaded = false, loadError = false;
  const mine = new Map(); // commentaires publiés pendant cette visite (au cas où le cache tarde)

  async function fetchComments() {
    try {
      const r = await fetch(API + '/api/comments', { headers: { accept: 'application/json' } });
      if (!r.ok) throw new Error(r.status);
      const data = await r.json();
      const server = (Array.isArray(data.comments) ? data.comments : []).filter(ofPage);
      const ids = new Set(server.map(c => c.id));
      for (const id of [...mine.keys()]) if (ids.has(id)) mine.delete(id);
      comments = server.concat([...mine.values()]);
      loaded = true; loadError = false;
    } catch (e) {
      loadError = !loaded;
    }
    refreshCounts();
    if (panel.classList.contains('open')) renderList();
  }

  const forKey = k => comments.filter(c => c.target === k).sort((a, b) => a.date.localeCompare(b.date));

  function refreshCounts() {
    assignColors(comments);
    for (const t of targets.values()) {
      const items = forKey(t.key);
      const n = items.length;
      // Une pastille par personne (les plus récentes d'abord), 3 au maximum, puis « +N ».
      const people = [];
      for (const c of [...items].reverse()) {
        const k = (c.name || '').trim().toLowerCase();
        if (!people.some(p => p.k === k)) people.push({ k, name: c.name });
      }
      t.btn.replaceChildren();
      if (n) {
        people.slice(0, 3).forEach(p => t.btn.append(avatar(p.name)));
        if (people.length > 3) t.btn.append(bubble('+' + (people.length - 3), '#FFCC4E', '#1b1f24', 'cm-av cm-more'));
        const add = h('span', { class: 'cm-add', 'aria-hidden': 'true' }); add.innerHTML = ICON; t.btn.append(add);
      } else {
        t.btn.innerHTML = ICON;
      }
      t.btn.classList.toggle('has', n > 0);
      t.btn.setAttribute('aria-label', `Commenter « ${t.label} »` + (n ? ` (${n} commentaire${n > 1 ? 's' : ''})` : ''));
      t.btn.title = n ? '' : 'Ajouter un commentaire';
    }
    if (popKey && !pop.hidden) renderPop(popKey);
    const total = comments.length;
    fab.querySelector('span').textContent = total ? `Commentaires · ${total}` : 'Commentaires';
  }

  // ---------- Bandeau d'explication ----------
  const note = h('div', { class: 'cm-note' });
  note.innerHTML = '<b>Pour commenter :</b> cliquez sur la bulle ' +
    '<span style="display:inline-block;width:15px;height:15px;vertical-align:-2px">' + ICON + '</span>' +
    (document.querySelector('main tbody') ? ' à côté d’un titre, d’une ligne de l’horaire ou d’un thème' : ' à côté d’un titre ou d’une ligne du programme') + ', puis écrivez votre nom et votre commentaire. ' +
    'Les bulles de couleur montrent les initiales des personnes qui ont déjà commenté : passez la souris dessus pour les lire. ' +
    'Pas besoin de compte. Les commentaires sont visibles par toutes les personnes qui ont le lien de cette page.';
  document.body.prepend(note);

  // ---------- Bouton flottant ----------
  const fab = h('button', { type: 'button', class: 'cm-fab', 'aria-haspopup': 'dialog' });
  fab.innerHTML = ICON + '<span>Commentaires</span>';
  fab.addEventListener('click', () => openAll());
  document.body.append(fab);

  // ---------- Panneau ----------
  const headSmall = h('small');
  const headTitle = h('h2', { id: 'cm-title' });
  const closeBtn = h('button', { type: 'button', class: 'cm-x', 'aria-label': 'Fermer' }, '×');
  const allBtn = h('button', { type: 'button', class: 'cm-all' }, 'Voir tous les commentaires');
  const list = h('div', { class: 'cm-list', 'aria-live': 'polite' });
  const nameIn = h('input', { type: 'text', maxlength: '80', autocomplete: 'name', placeholder: 'Facultatif' });
  const textIn = h('textarea', { maxlength: '4000', required: true, placeholder: 'Votre commentaire…' });
  const hp = h('input', { type: 'text', name: 'website', tabindex: '-1', autocomplete: 'off', class: 'cm-hp', 'aria-hidden': 'true' });
  const send = h('button', { type: 'submit', class: 'cm-send' }, 'Publier');
  const status = h('span', { class: 'cm-status', role: 'status' });
  const form = h('form', { class: 'cm-form' },
    h('label', {}, 'Votre nom', nameIn),
    h('label', {}, 'Commentaire', textIn),
    hp,
    h('div', { class: 'cm-row2' }, send, status),
    h('div', { class: 'cm-hint' }, 'Ctrl + Entrée (⌘ + Entrée sur Mac) pour publier.')
  );
  const panel = h('aside', { class: 'cm-panel', role: 'dialog', 'aria-labelledby': 'cm-title' },
    h('div', { class: 'cm-head' }, h('div', {}, headSmall, headTitle), closeBtn, allBtn),
    list, form);
  document.body.append(panel);

  try { nameIn.value = localStorage.getItem(NAME_KEY) || ''; } catch {}

  let current = null;   // clé affichée, ou null pour « tous »
  let opener = null;

  function setActive(key) {
    document.querySelectorAll('.cm-active').forEach(e => e.classList.remove('cm-active'));
    const t = key && targets.get(key);
    if (t) t.el.classList.add('cm-active');
  }

  function showPanel() {
    if (!panel.classList.contains('open')) opener = document.activeElement;
    panel.classList.add('open');
  }

  function openFor(key) {
    current = key;
    const t = targets.get(key);
    headSmall.textContent = 'Commentaires sur';
    headTitle.textContent = t ? t.label : key;
    allBtn.hidden = false;
    form.hidden = false;
    status.textContent = ''; status.classList.remove('err');
    setActive(key);
    renderList();
    showPanel();
    setTimeout(() => textIn.focus(), 60);
    fetchComments();
  }

  function openAll() {
    current = null;
    headSmall.textContent = 'Canevas des Journées 2027';
    headTitle.textContent = 'Tous les commentaires';
    allBtn.hidden = true;
    form.hidden = true;
    setActive(null);
    renderList();
    showPanel();
    setTimeout(() => closeBtn.focus(), 60);
    fetchComments();
  }

  function closePanel() {
    panel.classList.remove('open');
    setActive(null);
    if (opener && document.contains(opener)) opener.focus();
  }

  closeBtn.addEventListener('click', closePanel);
  allBtn.addEventListener('click', openAll);
  addEventListener('keydown', e => { if (e.key === 'Escape' && panel.classList.contains('open')) closePanel(); });

  const commentEl = c => h('div', { class: 'cm-c' },
    avatar(c.name),
    h('div', {},
      h('div', { class: 'cm-meta' }, h('b', {}, c.name || 'Anonyme'), fmt(c.date)),
      h('div', { class: 'cm-txt' }, c.text)));

  function renderList() {
    list.replaceChildren();
    if (loadError) {
      list.append(h('p', { class: 'cm-empty' }, 'Les commentaires ne sont pas disponibles pour le moment. Réessayez un peu plus tard.'));
      return;
    }
    if (!loaded) { list.append(h('p', { class: 'cm-empty' }, 'Chargement…')); return; }

    if (current) {
      const items = forKey(current);
      if (!items.length) list.append(h('p', { class: 'cm-empty' }, 'Aucun commentaire pour l’instant. Soyez la première personne à en laisser un.'));
      items.forEach(c => list.append(commentEl(c)));
      return;
    }

    // Vue « tous » : regroupés dans l'ordre de la page, puis ceux dont la section a changé.
    if (!comments.length) { list.append(h('p', { class: 'cm-empty' }, 'Aucun commentaire pour l’instant.')); return; }
    const keys = [...targets.keys()].filter(k => forKey(k).length);
    const orphanKeys = [...new Set(comments.map(c => c.target))].filter(k => !targets.has(k));
    for (const k of keys) {
      const t = targets.get(k);
      const go = h('button', { type: 'button', onclick: () => { t.el.scrollIntoView({ behavior: 'smooth', block: 'center' }); openFor(k); } }, t.label);
      list.append(h('div', { class: 'cm-grp' }, go));
      forKey(k).forEach(c => list.append(commentEl(c)));
    }
    for (const k of orphanKeys) {
      const items = forKey(k);
      list.append(h('div', { class: 'cm-grp' }, (items[0] && items[0].label) || k, ' ', h('em', {}, '(section modifiée depuis)')));
      items.forEach(c => list.append(commentEl(c)));
    }
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const text = textIn.value.trim();
    if (!text || !current) { textIn.focus(); return; }
    const name = nameIn.value.trim();
    try { localStorage.setItem(NAME_KEY, name); } catch {}
    const t = targets.get(current);
    send.disabled = true; status.classList.remove('err'); status.textContent = 'Publication…';
    try {
      const r = await fetch(API + '/api/comments', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ target: current, label: t ? t.label : current, name, text, website: hp.value }),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(data.error || 'Erreur ' + r.status);
      if (data.comment) { mine.set(data.comment.id, data.comment); comments.push(data.comment); }
      textIn.value = '';
      status.textContent = 'Publié. Merci!';
      refreshCounts(); renderList();
      list.scrollTop = list.scrollHeight;
    } catch (err) {
      status.classList.add('err');
      status.textContent = (err && err.message && !/^Failed to fetch|NetworkError|Load failed/i.test(err.message))
        ? err.message : 'Connexion impossible. Votre texte est conservé, réessayez.';
    } finally {
      send.disabled = false;
    }
  });
  textIn.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) form.requestSubmit(); });

  // ---------- Aperçu au survol ----------
  const noHover = matchMedia('(hover: none)');
  const pop = h('div', { class: 'cm-pop', role: 'tooltip', id: 'cm-pop' });
  pop.hidden = true;
  document.body.append(pop);
  let popKey = null, popShowT = null, popHideT = null;
  const MAX_POP = 3;

  function renderPop(key) {
    const items = forKey(key);
    if (!items.length) { closePop(); return; }
    const recent = items.slice(-MAX_POP);
    pop.replaceChildren(...recent.map(c => {
      const t = c.text.length > 220 ? c.text.slice(0, 220).trimEnd() + '…' : c.text;
      return h('div', { class: 'cm-pi' }, avatar(c.name),
        h('div', {}, h('div', { class: 'cm-pm' }, h('b', {}, c.name || 'Anonyme'), fmt(c.date)), h('div', { class: 'cm-pt' }, t)));
    }));
    const more = items.length - recent.length;
    pop.append(h('button', { type: 'button', onclick: () => { const k = popKey; closePop(); openFor(k); } },
      more > 0 ? `Voir les ${items.length} commentaires ou en ajouter un →` : 'Ajouter un commentaire →'));
  }

  function placePop(btn) {
    const r = btn.getBoundingClientRect(), w = pop.offsetWidth, ph = pop.offsetHeight;
    const vw = document.documentElement.clientWidth;
    const x = Math.max(12, Math.min(r.left, vw - w - 12));
    let y = r.bottom + 8;
    if (y + ph > innerHeight - 8 && r.top - ph - 8 > 0) y = r.top - ph - 8;
    pop.style.left = (x + scrollX) + 'px';
    pop.style.top = (y + scrollY) + 'px';
  }

  function showPop(key) {
    clearTimeout(popHideT); clearTimeout(popShowT);
    if (panel.classList.contains('open') || !forKey(key).length) return;
    popShowT = setTimeout(() => {
      const t = targets.get(key); if (!t) return;
      if (popKey && popKey !== key) { const o = targets.get(popKey); if (o) o.btn.removeAttribute('aria-describedby'); }
      popKey = key;
      renderPop(key);
      pop.hidden = false;
      t.btn.setAttribute('aria-describedby', 'cm-pop');
      placePop(t.btn);
    }, popKey ? 0 : 120);
  }
  function closePop() {
    clearTimeout(popShowT); clearTimeout(popHideT);
    pop.hidden = true;
    const t = popKey && targets.get(popKey); if (t) t.btn.removeAttribute('aria-describedby');
    popKey = null;
  }
  function hidePop() { clearTimeout(popShowT); clearTimeout(popHideT); popHideT = setTimeout(closePop, 200); }

  pop.addEventListener('mouseenter', () => clearTimeout(popHideT));
  pop.addEventListener('mouseleave', () => { if (!noHover.matches) hidePop(); });
  pop.addEventListener('focusin', () => clearTimeout(popHideT));
  pop.addEventListener('focusout', e => { if (!pop.contains(e.relatedTarget)) hidePop(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !pop.hidden) closePop(); });
  addEventListener('scroll', () => {
    if (pop.hidden) return;
    const t = targets.get(popKey);
    if (t && (t.btn.matches(':hover') || pop.matches(':hover') || pop.contains(document.activeElement) || document.activeElement === t.btn)) placePop(t.btn);
    else closePop();
  }, { passive: true });

  // ---------- Démarrage ----------
  scan();
  refreshCounts();
  fetchComments();
  setInterval(() => { if (document.visibilityState === 'visible') fetchComments(); }, 60000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') fetchComments(); });
})();
