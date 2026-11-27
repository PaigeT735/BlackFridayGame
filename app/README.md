# The Local Lap — app

The React app behind the landing page's **Enter website** button. Its built
files live in `../website`, so GitHub Pages (or any static host) serves it at
`/website/` with no server needed.

## What it does

- Finds you with your browser's location, or an Eircode/Irish address (looked up with OpenStreetMap Nominatim).
- Turns a search like "wireless headphones" into a shop type (electronics) and shows the nearby shops of that type on a Leaflet map, using live OpenStreetMap data from the Overpass API.
- Each shop has walking distance, opening hours when listed, its website, and Google Maps walking directions.
- Check in at a shop to get 10 coins (once per shop). Spend coins on demo rewards and build a pixel character. All of this is saved in the browser only.

OpenStreetMap knows what *type* of shop something is, not what it has in stock, so results are "shops likely to sell this", not confirmed stock.

## Working on it

```sh
cd app
npm install
npm run dev      # app on http://localhost:5173, plus the optional API server
npm test         # unit tests
npm run build    # writes the static site into ../website
```

After `npm run build`, commit the changed `website/` folder.

## Optional: store catalogue search

`server.js` can check shops that publish a Shopify UCP catalogue for real product
names and prices. That needs Node running, so it isn't available on a static
host. To use it: `npm run build:server && npm start`, then open
http://localhost:8787.

## Data and limits

- Map tiles and shop data: © OpenStreetMap contributors. The public servers are free but rate-limited, so a busy event should use a paid provider.
- Location is only used for the current search and never stored.
- Rewards are demo coupons until shops agree to take part.
