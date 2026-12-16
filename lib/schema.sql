-- One store. Applied by `npm run db:migrate`; safe to run again.
-- Money is stored in the currency's smallest unit (Rs. 1,500 is 150000).

CREATE TABLE IF NOT EXISTS images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  data bytea NOT NULL,
  width int NOT NULL,
  height int NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS settings (
  id int PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  name text NOT NULL DEFAULT 'My Store',
  logo text NOT NULL DEFAULT '',
  announcement text NOT NULL DEFAULT '',
  hero_title text NOT NULL DEFAULT 'Dressed for wherever the day goes.',
  hero_text text NOT NULL DEFAULT '',
  hero_image text NOT NULL DEFAULT '',
  about text NOT NULL DEFAULT '',
  accent text NOT NULL DEFAULT '#f06a2a',
  currency text NOT NULL DEFAULT 'PKR',
  shipping_fee int NOT NULL DEFAULT 0 CHECK (shipping_fee >= 0),
  free_shipping_over int NOT NULL DEFAULT 0 CHECK (free_shipping_over >= 0),
  email text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  address text NOT NULL DEFAULT '',
  instagram text NOT NULL DEFAULT ''
);
INSERT INTO settings (id) VALUES (1) ON CONFLICT DO NOTHING;

CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  position int NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  color text NOT NULL DEFAULT '',
  price int NOT NULL CHECK (price > 0),
  compare_at int CHECK (compare_at > price),
  category_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  images text[] NOT NULL DEFAULT '{}',
  featured boolean NOT NULL DEFAULT false,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS products_category ON products (category_id);

CREATE TABLE IF NOT EXISTS product_sizes (
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  size text NOT NULL,
  stock int NOT NULL CHECK (stock >= 0),
  position int NOT NULL DEFAULT 0,
  PRIMARY KEY (product_id, size)
);

CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  number int GENERATED ALWAYS AS IDENTITY (START WITH 1001),
  token text NOT NULL UNIQUE,
  request_key uuid NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'confirmed', 'shipped', 'delivered', 'cancelled')),
  customer_name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  address text NOT NULL,
  city text NOT NULL,
  note text NOT NULL DEFAULT '',
  currency text NOT NULL,
  subtotal int NOT NULL,
  shipping int NOT NULL,
  total int NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS orders_created ON orders (created_at DESC);

CREATE TABLE IF NOT EXISTS order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id uuid REFERENCES products(id) ON DELETE SET NULL,
  name text NOT NULL,
  image text NOT NULL DEFAULT '',
  size text NOT NULL,
  price int NOT NULL,
  quantity int NOT NULL CHECK (quantity > 0)
);
CREATE INDEX IF NOT EXISTS order_items_order ON order_items (order_id);

-- The admin login itself is in the environment (ADMIN_EMAIL, ADMIN_PASSWORD), never here.
CREATE TABLE IF NOT EXISTS admin_sessions (
  token_hash text PRIMARY KEY,
  login_check text NOT NULL,
  expires_at timestamptz NOT NULL
);

CREATE TABLE IF NOT EXISTS rate_limits (
  key text PRIMARY KEY,
  count int NOT NULL,
  resets_at timestamptz NOT NULL
);
