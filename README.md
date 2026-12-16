# Clothing store

One online clothing store with a private admin panel. Built with Next.js, React, TypeScript and PostgreSQL.

- **The store:** home page, categories, search, sale, product pages with sizes and stock, a bag, checkout with cash on delivery, and a tracking page for every order.
- **The admin panel (`/admin`):** orders, products and pictures, categories, and the store's name, logo, accent colour, home page, delivery price, currency and contact details.

## Run it

You need [Node.js](https://nodejs.org) 20.9 or newer and [PostgreSQL](https://www.postgresql.org/download/) 14 or newer.

```bash
npm ci
createdb store
cp .env.example .env.local
```

Open `.env.local`, check `DATABASE_URL`, and set `ADMIN_EMAIL` and `ADMIN_PASSWORD`. Then:

```bash
npm run db:sample
npm run dev
```

The store is at [localhost:3000](http://localhost:3000) and the admin panel at [localhost:3000/admin](http://localhost:3000/admin). To start with an empty store, run `npm run db:migrate` instead of `db:sample`.

## Settings

| Setting | What to put |
| --- | --- |
| `DATABASE_URL` | `postgresql://USER:PASSWORD@HOST:PORT/DATABASE`. Homebrew on a Mac needs no user or password: `postgresql://localhost:5432/store` |
| `ADMIN_EMAIL` | The email you sign in to `/admin` with |
| `ADMIN_PASSWORD` | At least 10 characters. Until it is set, nobody can sign in |

There is one admin login and no sign-up page. Restart the server after changing it; everyone who was signed in is then signed out. Five wrong tries block that connection for 15 minutes. Never commit `.env.local`.

## Set it up with an AI assistant

```text
Set up and run this store on my computer. Read README.md and AGENTS.md first.
1. Check that Node.js is 20.9+ and PostgreSQL is 14+ and running. Ask me before installing anything.
2. Run npm ci. Create a new, empty local database called "store". Never drop, reset or reuse another database.
3. Copy .env.example to .env.local if it is missing. Set DATABASE_URL for this computer.
   Ask me to type ADMIN_EMAIL and ADMIN_PASSWORD into the file myself. Never show or commit what is in it.
4. Run npm run db:sample, then npm run dev (use another port if 3000 is taken).
5. Check that /, /shop and /checkout open, and that /admin leads to the sign-in page. Tell me the address.
```

## Commands

```bash
npm run dev        # start on your computer
npm run db:migrate # make or update the tables (safe to repeat)
npm run db:sample  # the same, and fill an empty store with sample products
npm run lint       # check the code
npm run build      # build for production
npm run start      # run the production build
```

## Putting it online

Use a hosted PostgreSQL database, set the three settings on your host, run `npm run db:migrate` against that database, then build and start. Use `https`: the admin login needs it. Run it behind a proxy that sets `X-Forwarded-For` itself, because the limits on sign-in tries and orders rely on it. Uploaded pictures are kept in the database, so back that up.

Orders are paid in cash on delivery, and no emails are sent: new orders show in the admin panel.

## Where things are

```text
app/(shop)/     The store's pages
app/admin/      The admin panel and its actions
app/actions.ts  The bag and checkout
components/     Parts of the store and the admin panel
lib/            Database, login, pictures, limits
lib/schema.sql  The tables
scripts/        Database setup and sample products
```

Sample photos in `public/sample` are from [Unsplash](https://unsplash.com/license).
