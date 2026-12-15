/* Commentaires intégrés au canevas, sans compte.
   Ajoute une bulle 💬 à côté des titres, des lignes de l'horaire et des thèmes.
   Les commentaires sont enregistrés par /api/comments (Vercel). */
(() => {
  const API = location.hostname.endsWith('github.io') ? 'https://js2027-canevas.vercel.app' : '';
  const NAME_KEY = 'cm-name';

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
  style.textContent = css;
  document.head.appendChild(style);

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
    let key = baseKey || slug(label), k = key, n = 2;
    while (used.has(k)) k = key + '-' + n++;
    used.add(k);
    const btn = h('button', { type: 'button', class: 'cm-btn', 'data-cm': k });
    btn.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); openFor(k); });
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
      const server = Array.isArray(data.comments) ? data.comments : [];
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
    for (const t of targets.values()) {
      const n = forKey(t.key).length;
      t.btn.innerHTML = ICON + (n ? `<span>${n}</span>` : '');
      t.btn.classList.toggle('has', n > 0);
      t.btn.setAttribute('aria-label', `Commenter « ${t.label} »` + (n ? ` (${n} commentaire${n > 1 ? 's' : ''})` : ''));
      t.btn.title = n ? `${n} commentaire${n > 1 ? 's' : ''}` : 'Ajouter un commentaire';
    }
    const total = comments.length;
    fab.querySelector('span').textContent = total ? `Commentaires · ${total}` : 'Commentaires';
  }

  // ---------- Bandeau d'explication ----------
  const note = h('div', { class: 'cm-note' });
  note.innerHTML = '<b>Pour commenter :</b> cliquez sur la bulle ' +
    '<span style="display:inline-block;width:15px;height:15px;vertical-align:-2px">' + ICON + '</span>' +
    ' à côté d’un titre, d’une ligne de l’horaire ou d’un thème, puis écrivez votre nom et votre commentaire. ' +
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
    h('div', { class: 'cm-meta' }, h('b', {}, c.name || 'Anonyme'), fmt(c.date)),
    h('div', { class: 'cm-txt' }, c.text));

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

  // ---------- Démarrage ----------
  scan();
  refreshCounts();
  fetchComments();
  setInterval(() => { if (document.visibilityState === 'visible') fetchComments(); }, 60000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') fetchComments(); });
})();
