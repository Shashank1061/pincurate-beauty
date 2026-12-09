# Pincurate — Amazon India beauty discovery storefront

A fast, static React storefront for curated Amazon India beauty finds, plus a built-in **Pin & Product Studio** (creator-only) for managing the catalog and exporting 1000×1500 Pinterest pin graphics.

- Static output (`dist/`): host it anywhere, no server or database.
- The creator studio is a separate lazy-loaded chunk; shoppers do not download it until they open creator mode.
- Every product gets a crawlable share page, so Pinterest shows a real preview.

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173  (creator mode is on automatically in dev)
npm run check      # lint + tests + production build
```

## Managing your catalog

The starter catalogue contains 10 researched Amazon.in product references. The bundled illustrations are original editorial artwork, not photographs of the actual products.

1. Open the site once at **`/#studio`** (this unlocks creator mode in that browser; shoppers never see the studio).
2. Add products (Amazon URL or ASIN), set your brand, Pinterest handle and **Associate tag**, design pins.
3. Click **Export `defaultCatalog.js`**, replace `src/data/defaultCatalog.js`, add any new images to `public/images/`, commit and deploy.

Studio edits are a private local draft until you export. After a redeploy, everyone (including you) sees the deployed catalog; drafts based on an older catalog are discarded automatically.
`npm test` verifies the catalog (unique ids, real boards, valid ASINs, images that exist) so typos fail in CI instead of in production.

## Configuration (environment variables)

Copy `.env.example`. All are optional and baked in at build time.

| Variable | What it does |
| --- | --- |
| `VITE_SITE_URL` | Public URL (include sub-path if any). Enables `sitemap.xml`, canonical/Open Graph tags, JSON-LD and the `/p/<id>/` Pinterest share pages. **Set this for production.** |
| `VITE_PINTEREST_VERIFY` | Pinterest domain-claim code (`p:domain_verify`). |
| `VITE_NEWSLETTER_ENDPOINT` | Endpoint accepting `POST {"email"}` (Formspree, Buttondown...). Empty hides the newsletter box. |

## Deploy

| Host | Steps |
| --- | --- |
| **GitHub Pages** | Push to `main`, set Pages source to *GitHub Actions*. `.github/workflows/deploy.yml` lints, tests, builds and publishes. Optional repo variables: `SITE_URL`, `PINTEREST_VERIFY`, `NEWSLETTER_ENDPOINT`. |
| **Netlify** | Connect the repo (settings come from `netlify.toml`) and add the env vars. |
| **Vercel** | Import the repo (`vercel.json` included) and add the env vars. |
| **Docker / any VPS** | `docker build --build-arg VITE_SITE_URL=https://shop.example.com -t pincurate .` then `docker run -p 8080:80 atelier-finds` |

Caching is preconfigured: hashed `/assets/*` are immutable, `/images/*` refresh within a day, HTML always revalidates.

## Pinterest workflow

1. Deploy with `VITE_SITE_URL` set, claim your domain in Pinterest Business (add `VITE_PINTEREST_VERIFY`).
2. Point each Pin at `https://your-site/p/<product-id>/` (the studio and the "Pin It" buttons use this automatically). Pinterest reads the Open Graph tags there; people land on the product in the storefront.
3. Submit `https://your-site/sitemap.xml` to Google Search Console.

## Before you go live (important)

- **Product IDs are research leads, not live availability guarantees.** Open every Amazon.in listing before publishing and confirm the ASIN still matches the selected product/variant.
- **No fixed prices or ratings are shown.** Shoppers are sent to Amazon.in to see current price, availability, variants and reviews.
- **The Associate tag is intentionally blank.** Add your own India Associates tracking ID only after Amazon issues it. Until then, links are untagged and the site is not earning commissions.
- **Before applying**, add original editorial content, check all product listings, and replace the temporary pre-approval notice with Amazon's required Associates disclosure once you are accepted.
- Keep the temporary price/availability notice visible before approval. Once accepted, replace it with Amazon India’s exact required Associates disclosure in both the header and footer.
- Product images should be yours or properly licensed.

## Scaling notes

- The grid pages 12 finds at a time, so hundreds of products stay fast.
- Past a few hundred products, or with multiple editors, move the catalog to a CMS or JSON API: replace the `DEFAULT_PRODUCTS` import in `src/App.jsx` with a fetch and have `plugins/seo.js` read the same source at build time.
- Convert new images to WebP at about 900px wide (the bundled ones went from 4.7 MB to 0.5 MB).

## Project layout

```
src/App.jsx              state, filters, deep links (#find=, #board=)
src/components/          UI (PinStudioModal is lazy-loaded, creator-only)
src/data/defaultCatalog.js   your catalog (exported by the studio)
src/utils/affiliate.js   ASIN parsing, tagged Amazon links, Pin links
plugins/seo.js           sitemap, robots, JSON-LD, /p/<id>/ share pages
```

## Live product admin (Supabase)

The live admin is available at `https://YOUR-SITE/#admin`. It replaces the old browser-only draft workflow with a shared catalogue: product changes are saved to Supabase and appear on the public storefront without editing source files or rebuilding the site.

### One-time setup

1. Create a Supabase project at https://supabase.com/.
2. In **Authentication → Users**, create one administrator user with your email and a strong password. Disable public sign-ups in **Authentication → Settings** so visitors cannot create accounts.
3. In **Storage**, create a bucket named `product-images` and set it to **Public** (visitors need to display the uploaded product photos).
4. Open **SQL Editor**, copy `supabase/setup.sql`, replace every occurrence of `admin@example.com` with the exact administrator email, and run it.
5. In **Project Settings → API**, copy the Project URL and the publishable/anon key. Never put a `service_role` or secret key in the website.
6. In Netlify → Site configuration → Environment variables, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` with those values. Trigger a fresh deploy.
7. Open `/#admin`, sign in with the admin user, and click **Publish starter products** once. After that, additions, edits, image uploads and deletions are saved to the shared cloud catalogue.

The SQL policies allow public read access to product records and public image viewing, but restrict product writes and image uploads/deletes to the single email configured in the SQL policies. Keep public sign-ups disabled and do not expose a Supabase service-role key in Vite environment variables.

### Existing local Pin & Product Studio

The old `/#studio` tool remains available for local Pinterest graphic creation. It is a browser-local draft/export tool; use `/#admin` for live catalogue changes that visitors should see.
