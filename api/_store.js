// Stockage des commentaires : un seul fichier JSON dans Vercel Blob (store privé).
// Chaque écriture est conditionnelle (ifMatch sur l'ETag) : si deux personnes
// publient en même temps, la seconde relit le fichier et réessaie, rien n'est perdu.
// Les fichiers dont le nom commence par « _ » ne deviennent pas des routes Vercel.

import { get, put, BlobPreconditionFailedError } from '@vercel/blob';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

// Mode test local : imite l'ETag de Vercel Blob pour éprouver la gestion des conflits.
const localEtag = s => createHash('md5').update(s).digest('hex');
function localRead() { try { return readFileSync(LOCAL, 'utf8'); } catch { return null; } }

const PATH = 'commentaires/commentaires.json';
const LOCAL = process.env.LOCAL_DEV_STORE; // test local seulement : chemin d'un fichier JSON

async function readText(stream) {
  return await new Response(stream).text();
}

let blobUrl = null; // adresse complète du fichier, connue après la première lecture

// fresh = true : relecture qui ne doit jamais venir d'un cache (avant une écriture).
// Un paramètre unique dans l'adresse force la lecture à la source.
export async function load(fresh = false) {
  if (LOCAL) {
    await new Promise(r => setTimeout(r, Math.random() * 20)); // latence simulée
    const s = localRead();
    return s ? { data: JSON.parse(s), etag: localEtag(s) } : { data: { comments: [] }, etag: null };
  }
  const target = fresh && blobUrl ? blobUrl + '?v=' + Date.now() + Math.random().toString(36).slice(2) : PATH;
  const res = await get(target, { access: 'private', useCache: false });
  if (res && res.blob && res.blob.url) blobUrl = res.blob.url.split('?')[0];
  if (!res || res.statusCode !== 200) return { data: { comments: [] }, etag: null };
  // La lecture peut renvoyer un ETag « faible » (W/"…", contenu compressé en transit) :
  // l'écriture conditionnelle attend la forme simple "…", sinon elle refuse toujours.
  const etag = String(res.blob.etag || '').replace(/^W\//, '') || null;
  return { data: JSON.parse(await readText(res.stream)), etag };
}

async function save(data, etag) {
  const body = JSON.stringify(data);
  if (LOCAL) {
    const cur = localRead();
    if ((cur === null ? null : localEtag(cur)) !== etag) throw new BlobPreconditionFailedError();
    writeFileSync(LOCAL, body);
    return;
  }
  const opts = { access: 'private', contentType: 'application/json', addRandomSuffix: false, cacheControlMaxAge: 60 };
  if (etag) opts.ifMatch = etag; // implique allowOverwrite
  await put(PATH, body, opts);
}

// Applique fn(data) et enregistre, en réessayant si quelqu'un a écrit entre-temps.
export async function update(fn) {
  let lastError = null;
  for (let i = 0; i < 12; i++) {
    const { data, etag } = await load(true);
    const result = fn(data);
    try {
      await save(data, etag);
      return result;
    } catch (e) {
      const conflict = e instanceof BlobPreconditionFailedError || /already exists|precondition/i.test(String(e && e.message));
      if (!conflict) throw e;
      lastError = e;
      // Attente croissante (0,1 s → 2 s) : couvre aussi un cache lent à se rafraîchir.
      await new Promise(r => setTimeout(r, Math.min(2000, 100 * 2 ** i) + Math.random() * 200));
    }
  }
  throw new Error('Conflit d’écriture persistant : ' + (lastError && lastError.message));
}

export function json(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', ...headers },
  });
}
