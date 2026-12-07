import { sql, ensure, fail } from './_lib.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Метод не підтримується' });
  try {
    await ensure();
    const b = req.body || {};
    const d = String(b.phone || '').replace(/\D/g, '');
    if (!/^(380|0)\d{9}$/.test(d)) return res.status(400).json({ error: 'Невірний номер телефону' });
    const phone = '+380' + d.slice(-9);
    const name = String(b.name || '').slice(0, 100);
    const comment = String(b.comment || '').slice(0, 1000);
    const want = Array.isArray(b.items) ? b.items.slice(0, 100) : [];
    // Ціни беруться з бази, а не з браузера
    const prods = await sql`select id,name,unit,price from products where hidden=false and stock<2`;
    const map = new Map(prods.map((p) => [p.id, p]));
    const items = [];
    let total = 0;
    for (const i of want) {
      const p = map.get(parseInt(i.id));
      const q = Number(i.qty);
      if (!p || !(q > 0) || q > 100000) continue;
      items.push({ id: p.id, name: p.name, unit: p.unit, price: p.price, qty: q });
      total += p.price * q;
    }
    if (!items.length) return res.status(400).json({ error: 'Порожнє замовлення' });
    total = Math.round(total * 100) / 100;
    const [o] = await sql`insert into orders(name,phone,comment,items,total) values(${name},${phone},${comment},${JSON.stringify(items)}::jsonb,${total}) returning id`;

    const tok = process.env.TELEGRAM_BOT_TOKEN, chat = process.env.TELEGRAM_CHAT_ID;
    if (tok && chat) {
      try {
        const text = `🛒 Нове замовлення №${o.id}\n👤 ${name || '—'}\n📞 ${phone}\n` +
          items.map((x) => `• ${x.name} — ${x.qty} ${x.unit}`).join('\n') +
          `\n💰 ${total} грн` + (comment ? `\n💬 ${comment}` : '');
        await fetch(`https://api.telegram.org/bot${tok}/sendMessage`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chat_id: chat, text }),
        });
      } catch (e) { console.error('telegram', e); }
    }
    res.status(200).json({ id: o.id });
  } catch (e) { fail(res, e); }
}
