/** Sample products. The photos in public/sample are from Unsplash (free to use, https://unsplash.com/license). */
const photo = (name) => `/sample/${name}.webp`;
const CATEGORIES = ["Outerwear", "Shirts & Tees", "Knitwear", "Trousers & Denim", "Dresses", "Shoes"];
const TOPS = ["S", "M", "L", "XL"], WAIST = ["30", "32", "34", "36"], SHOE = ["40", "41", "42", "43", "44"];
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// name, colour, price, old price, category, sizes, featured, photos, description
const PRODUCTS = [
  ["Harbour Bomber Jacket", "Terracotta", 8990, 10990, 0, TOPS, true, ["bomber"], "A light bomber with a smooth shell, ribbed collar and cuffs, and two zipped side pockets. Warm enough for evenings, easy to carry at noon."],
  ["Foreman Denim Jacket", "Indigo", 9490, null, 0, TOPS, true, ["denim-jacket"], "Stiff raw denim that softens with wear. Corduroy collar, two chest pockets and contrast stitching."],
  ["Daylight Suit Blazer", "Sand", 14990, 17990, 0, TOPS, true, ["blazer"], "A relaxed single-breasted blazer with soft shoulders. Wear it open over a plain tee."],
  ["Cable Roll-Neck", "Cream", 7490, null, 2, TOPS, true, ["cable-knit"], "A chunky cable knit with a roomy body and full sleeves. Wash cold and dry flat."],
  ["Nightfall Crew Knit", "Navy", 6290, null, 2, TOPS, true, ["navy-knit"], "A mid-weight crew neck in flecked navy yarn with ribbed edges. Sits well under a jacket."],
  ["Roadside Cuffed Chino", "Khaki", 5990, null, 3, WAIST, true, ["chino"], "A tapered cotton chino with a little stretch and an elastic cuff at the ankle."],
  ["Blackout Slim Jean", "Black", 6490, 7490, 3, WAIST, true, ["jean-1", "jean-2", "jean-3"], "Black denim cut slim through the leg, with light wear at the thigh. Turn up the hem to show the selvedge."],
  ["Court Low Trainer", "White and tan", 11990, null, 5, SHOE, true, ["trainer"], "A low leather trainer with a suede toe and a cushioned rubber sole."],
  ["Column Jersey Dress", "Clay", 8490, null, 4, ["XS", "S", "M", "L"], false, ["dress"], "A long, close-fitting jersey dress with an open back. Stretches with you and does not crease."],
  ["Boulevard Pleated Trouser", "Stone", 6990, null, 3, WAIST, false, ["trouser"], "A straight, full-length trouser with a pressed crease and deep pockets. Works with trainers or leather shoes."],
  ["Everyday Tee", "White", 2290, null, 1, TOPS, false, ["tee-white"], "A plain cotton tee with a neat collar that keeps its shape in the wash."],
  ["Everyday Tee", "Sage", 2290, null, 1, TOPS, false, ["tee-sage"], "The Everyday Tee in washed sage. Soft from the first wear."],
  ["Marl Pocket Tee", "Sky blue", 2490, null, 1, TOPS, false, ["tee-blue"], "A light marl tee with rolled sleeves and a relaxed body."],
];

export async function sample(db) {
  if ((await db.query("SELECT 1 FROM products LIMIT 1")).rowCount) return 0;
  const ids = [];
  for (const [i, name] of CATEGORIES.entries()) {
    ids.push((await db.query("INSERT INTO categories (name, slug, position) VALUES ($1, $2, $3) ON CONFLICT (slug) DO UPDATE SET name = excluded.name RETURNING id", [name, slugify(name), i])).rows[0].id);
  }
  for (const [i, [name, color, price, was, cat, sizes, featured, photos, text]] of PRODUCTS.entries()) {
    const { rows } = await db.query(
      `INSERT INTO products (slug, name, color, price, compare_at, category_id, featured, images, description, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, now() - $10 * interval '1 hour') RETURNING id`,
      [slugify(`${name} ${color}`), name, color, price * 100, was && was * 100, ids[cat], featured, photos.map(photo), text, i]);
    for (const [p, size] of sizes.entries()) await db.query("INSERT INTO product_sizes (product_id, size, stock, position) VALUES ($1, $2, $3, $4)", [rows[0].id, size, (i + p) % 7 === 3 ? 0 : 6 + ((i * 3 + p * 5) % 12), p]);
  }
  // Only fills what the owner has not set.
  await db.query(
    `UPDATE settings SET hero_image = $1, hero_text = $2, about = $3, shipping_fee = 25000, free_shipping_over = 1000000,
       announcement = 'Free delivery on orders over Rs. 10,000. Pay when it arrives.' WHERE id = 1 AND hero_image = '' AND announcement = ''`,
    [photo("hero"), "Jackets, knits, denim and the plain tees that hold them together.", "Good clothes, fairly priced, delivered to your door."]);
  return PRODUCTS.length;
}
