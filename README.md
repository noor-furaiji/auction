# AutoMatch Korea · Auction Catalog

Weekly buyer catalog for Korean used-car auctions.

- **Buyer link:** `index.html` (shows the cars in `catalog.json`)
- **Builder:** `admin.html` (upload the auction Excel, set EUR/USD rates, then download the buyer file, `catalog.json` or an English Excel)

## Weekly update
1. Open `admin.html`, enter the auction date and the EUR/USD rates, and upload the auction Excel.
2. Click **Download catalog.json**.
3. In this repo, go to **Add file → Upload files**, drop `catalog.json`, and **Commit**. The buyer link updates in about a minute.

Translations live in `js/dict.js`. Words added in the builder are saved on that device only.
