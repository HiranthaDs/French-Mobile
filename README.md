# French Mobile storefront

React storefront for French Mobile, built with Vite. The production build pre-renders every product and category page as HTML so crawlers can read product content, titles, descriptions, canonical URLs and structured data before JavaScript runs.

The storefront uses an orange theme, a local [Apple iPhone 18 Pro hero animation](https://www.apple.com/iphone-18-pro/), photographic and icon based category cards, and a product detail layout with gallery, variant selection, installment information, tabs, and "You May Also Like" recommendations. The homepage highlights iPhone 18 Pro with an [Apple Newsroom image](https://www.apple.com/newsroom/2026/09/apple-debuts-iphone-18-pro-and-iphone-18-pro-max/), while its availability is confirmed with the shop rather than assumed from the product Sheet.

The homepage has crawlable local store details for Kollupitiya and Liberty Plaza. `public/french-mobile-kollupitiya-phone-shop.jpg` is the preferred 1200×630 image in Open Graph, Twitter and WebPage structured data. Search engines choose their own thumbnail; metadata cannot force its display. Snowfall is rendered only during December in the Asia/Colombo time zone.

## Run locally

```bash
npm install
npm run dev
```

## Build for production

```bash
npm run build
```

The `main` branch is connected to Cloudflare Workers Builds. The build runs `npm run build` and deploys the static assets in `dist/`. The `.node-version` file pins Node.js 22.21.0. Build and deploy commands are configured in the Cloudflare dashboard.

Deploy the **contents of `dist/`** at the root of `https://frenchmobiles.com/`. Do not deploy only the Vite source `index.html`; the pre-rendered pages live in `dist/`. The build pulls the published Google Sheet into `src/products.json`, then generates the homepage, seven category pages, product pages, two local landing pages, `robots.txt` and `sitemap.xml`. Run the build after product changes in the Sheet. If the Sheet is temporarily unavailable, the build uses the most recent product snapshot.

Product photos are downloaded from the Sheet's image URLs, converted to local WebP files, and checked during the build. The storefront uses those local files, so remote image hosts cannot replace failed photos with a repeated generic picture. Four current gallery URLs reject downloads; their products still have other working photos. Images refresh after 24 hours, or immediately with `FORCE_IMAGE_REFRESH=1 npm run data:sync`.

The old `product-details.html?id=...`, `category.html?category=...`, `cart.html`, `about-us.html` and `i.html` links redirect to the new routes. `ADMIN.html` is copied into the production output. The existing admin and published Sheet remain the product editing workflow.

## Search setup after deployment

1. Confirm `https://frenchmobiles.com/`, `/phone-shop-kollupitiya/`, `/phone-shop-liberty-plaza/`, a category page and a product page return the new HTML with HTTP 200. Confirm `https://frenchmobiles.com/sitemap.xml` and `/robots.txt` load publicly.
2. In Google Search Console, verify the domain, submit `https://frenchmobiles.com/sitemap.xml`, and inspect the homepage and both local pages. Check the rendered HTML and indexing status. This requires the owner's Search Console access.
3. Ensure the verified Google Business Profile uses the same business name, Liberty Plaza address, phone number, website and accurate opening hours. These details and customer reviews affect local search visibility.
4. If the production host serves a browser-check page to crawlers, configure its security layer to allow verified search engine crawlers to receive the actual HTML. A sitemap and metadata cannot compensate for an inaccessible page.

Search ranking and indexing depend on Google and cannot be guaranteed by code changes alone.
