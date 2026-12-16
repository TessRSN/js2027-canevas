// GET  /api/comments  → tous les commentaires visibles
// POST /api/comments  → publie un commentaire { target, label, name, text }

import { randomUUID } from 'node:crypto';
import { load, update, json } from './_store.js';

// Copie GitHub Pages autorisée à lire et à publier. L'en-tête est toujours envoyé, quelle que
// soit l'origine : la réponse GET est gardée en cache par le CDN et servie aux deux adresses.
const CORS = {
  'access-control-allow-origin': 'https://tessrsn.github.io',
  'access-control-allow-methods': 'GET, POST',
  'access-control-allow-headers': 'content-type',
};
const cors = () => CORS;

const clean = (v, max) => String(v ?? '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, max);

export function OPTIONS(request) {
  return new Response(null, { status: 204, headers: cors(request) });
}

export async function GET(request) {
  try {
    const { data } = await load();
    return json({ comments: data.comments }, 200, {
      ...cors(request),
      'cache-control': 'public, max-age=0, s-maxage=20, stale-while-revalidate=40',
    });
  } catch (e) {
    console.error(e);
    return json({ error: 'Impossible de lire les commentaires.' }, 500, cors(request));
  }
}

export async function POST(request) {
  const h = cors(request);
  let body;
  try { body = await request.json(); } catch { return json({ error: 'Requête invalide.' }, 400, h); }

  // Champ piège invisible : les robots le remplissent, les humains non.
  if (body.website) return json({ ok: true, comment: null }, 200, h);

  const comment = {
    id: randomUUID(),
    target: clean(body.target, 200),
    label: clean(body.label, 300),
    name: clean(body.name, 80),
    text: clean(body.text, 4000),
    date: new Date().toISOString(),
  };
  if (!comment.target) return json({ error: 'Section manquante.' }, 400, h);
  if (!comment.text) return json({ error: 'Le commentaire est vide.' }, 400, h);

  try {
    await update(data => {
      data.comments = data.comments || [];
      if (data.comments.length >= 5000) throw new Error('Limite de commentaires atteinte.');
      data.comments.push(comment);
    });
    return json({ ok: true, comment }, 201, h);
  } catch (e) {
    console.error(e);
    const detail = String((e && (e.name + ': ' + e.message)) || e).slice(0, 300);
    return json({ error: 'Le commentaire n’a pas pu être enregistré. Réessayez dans un instant.', detail }, 500, h);
  }
}
