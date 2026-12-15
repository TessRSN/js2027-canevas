// Gestion des commentaires, protégée par le mot de passe ADMIN_PASSWORD
// (variable d'environnement définie dans Vercel).
// GET    /api/admin           → tous les commentaires
// DELETE /api/admin?id=...    → supprime un commentaire

import { timingSafeEqual, createHash } from 'node:crypto';
import { load, update, json } from './_store.js';

const NO_STORE = { 'cache-control': 'no-store' };

function authorized(request) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return 'missing';
  const given = request.headers.get('x-admin-password') || '';
  const a = createHash('sha256').update(given).digest();
  const b = createHash('sha256').update(expected).digest();
  return timingSafeEqual(a, b) ? 'ok' : 'bad';
}

function deny(state) {
  return state === 'missing'
    ? json({ error: 'Le mot de passe de gestion n’est pas encore configuré dans Vercel (variable ADMIN_PASSWORD).' }, 503, NO_STORE)
    : json({ error: 'Mot de passe incorrect.' }, 401, NO_STORE);
}

export async function GET(request) {
  const s = authorized(request);
  if (s !== 'ok') return deny(s);
  const { data } = await load();
  return json({ comments: data.comments || [] }, 200, NO_STORE);
}

export async function DELETE(request) {
  const s = authorized(request);
  if (s !== 'ok') return deny(s);
  const id = new URL(request.url).searchParams.get('id');
  if (!id) return json({ error: 'Identifiant manquant.' }, 400, NO_STORE);
  const removed = await update(data => {
    const before = (data.comments || []).length;
    data.comments = (data.comments || []).filter(c => c.id !== id);
    return before - data.comments.length;
  });
  return json({ ok: true, removed }, 200, NO_STORE);
}
