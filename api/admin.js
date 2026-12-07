import { sql, ensure, isAdmin, checkPassword, sign, fail } from './_lib.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Метод не підтримується' });
  try {
    const b = req.body || {};
    if (b.action === 'login') {
      if (!process.env.ADMIN_PASSWORD) return res.status(500).json({ error: 'У Vercel не задано змінну ADMIN_PASSWORD' });
      if (checkPassword(b.password)) return res.status(200).json({ token: sign() });
      await sleep(800);
      return res.status(401).json({ error: 'Невірний пароль' });
    }
    if (!isAdmin(req)) return res.status(401).json({ error: 'Потрібен вхід' });
    await ensure();
    switch (b.action) {
      case 'save': {
        const p = b.product || {};
        const name = String(p.name || '').trim().slice(0, 200);
        const price = Number(p.price);
        if (!name || !(price >= 0)) return res.status(400).json({ error: 'Вкажіть назву та ціну' });
        const cat = String(p.cat || '').slice(0, 100), descr = String(p.desc || '').slice(0, 5000);
        const old = Number(p.old) || 0, unit = String(p.unit || 'кг').slice(0, 20);
        const stock = [0, 1, 2].includes(+p.stock) ? +p.stock : 0, emoji = String(p.emoji || '🌾').slice(0, 8);
        const imgs = JSON.stringify(Array.isArray(p.imgs) ? p.imgs.slice(0, 10) : []), hidden = !!p.hidden;
        if (p.id) await sql`update products set name=${name},cat=${cat},descr=${descr},price=${price},old=${old},unit=${unit},stock=${stock},emoji=${emoji},imgs=${imgs}::jsonb,hidden=${hidden} where id=${parseInt(p.id)}`;
        else await sql`insert into products(name,cat,descr,price,old,unit,stock,emoji,imgs,hidden) values(${name},${cat},${descr},${price},${old},${unit},${stock},${emoji},${imgs}::jsonb,${hidden})`;
        break;
      }
      case 'delete': await sql`delete from products where id=${parseInt(b.id)}`; break;
      case 'status': {
        const s = Number(b.status);
        if (!(s >= 0 && s <= 5)) return res.status(400).json({ error: 'Невірний статус' });
        await sql`update orders set status=${s} where id=${parseInt(b.id)}`;
        break;
      }
      case 'addCat': {
        const n = String(b.name || '').trim().slice(0, 100);
        if (!n) return res.status(400).json({ error: 'Порожня назва' });
        await sql`insert into categories(name) values(${n}) on conflict do nothing`;
        break;
      }
      case 'delCat': await sql`delete from categories where name=${String(b.name || '')}`; break;
      default: return res.status(400).json({ error: 'Невідома дія' });
    }
    res.status(200).json({ ok: true });
  } catch (e) { fail(res, e); }
}
