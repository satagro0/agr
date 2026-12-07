import { sql, ensure, isAdmin, fail } from './_lib.js';

export default async function handler(req, res) {
  try {
    if (!isAdmin(req)) return res.status(401).json({ error: 'Потрібен вхід' });
    await ensure();
    const rows = await sql`select * from orders order by id desc`;
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({ orders: rows });
  } catch (e) { fail(res, e); }
}
