// Route temporaire : copie un seul commentaire précis vers la version courte (sans doublon).
import { update, json } from './_store.js';
const SRC = '0b3a41ed-154c-4308-bfbe-ba404c84b520', NEW = 'court-0b3a41ed-154c-4308-bfbe-ba404c84b520';
export async function POST() {
  const copied = await update(data => {
    const c = data.comments.find(x => x.id === SRC);
    if (!c || data.comments.some(x => x.id === NEW)) return 0;
    data.comments.push({ ...c, id: NEW, target: 'court:theme' });
    return 1;
  });
  return json({ copied }, 200, { 'cache-control': 'no-store' });
}
