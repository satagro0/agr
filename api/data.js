import { sql, ensure, isAdmin, shapeP, fail } from './_lib.js';

export default async function handler(req, res) {
  try {
    await ensure();
    const prods = isAdmin(req)
      ? await sql`select * from products order by id`
      : await sql`select * from products where hidden=false order by id`;
    const cats = await sql`select name from categories order by name`;
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({ products: prods.map(shapeP), categories: cats.map((c) => c.name) });
  } catch (e) { fail(res, e); }
}
