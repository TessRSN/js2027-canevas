// Route temporaire : supprime uniquement les deux commentaires de test listés ci-dessous.
import { update, json } from './_store.js';

const IDS = ['8471e826-7aa5-471f-9ea8-a594963ccd3f', '7130e961-0459-4ed3-851c-053631e1be8e'];

export async function POST() {
  const removed = await update(data => {
    const before = data.comments.length;
    data.comments = data.comments.filter(c => !(IDS.includes(c.id) && c.name === 'Test technique (Claude)'));
    return before - data.comments.length;
  });
  return json({ removed }, 200, { 'cache-control': 'no-store' });
}
