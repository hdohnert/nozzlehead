# Nozzlehead 🦖🖨️

A 3D-print shop run by two brothers, Ethan and Justin. It's a real (tiny) business, built to learn how businesses work.

**Live site:** https://nozzleheadprints.com

## Files you'll change
| File | What it does |
|---|---|
| `products.js` | The catalog. Copy a block to add a product. Change `price` to run a sale. |
| `config.js` | Venmo business name, Zelle number, order email, and the cost numbers (filament, electricity, labor). |
| `media/` | Real photos, videos and print time-lapses. List them in the product's `media: [...]` in `products.js`. |

## Pages
- `index.html`: the shop
- `cart.html`: cart and checkout (Venmo or Zelle, then the customer emails the order)
- **Boss HQ** (the sales/costs/profit dashboard) is no longer on this public site. It's a private Claude page that syncs across devices.

## How we figure out cost
```
cost per item = filament (grams × $20/kg + 10% oops)
              + electricity (print hours × 0.22 kW × $0.36/kWh)
              + our hands-on time (minutes × $10/hr)
              + $0.10 bag
```

## Before going live
1. Set `venmoUser` in `config.js` (and `VENMO_USER` in the script properties) once the Venmo business profile exists.
2. Add real photos and videos (below).

## Adding photos, videos and time-lapses
1. On GitHub, open the `media` folder → **Add file → Upload files**, then drag in your pictures and videos. Use simple names like `dragon-1.jpg` or `dragon-timelapse.mp4`.
2. Open `products.js`, find the product, and fill in `media`:
   ```js
   media:[
     { type:"photo",     src:"media/dragon-1.jpg" },
     { type:"video",     src:"media/dragon-wiggle.mp4" },
     { type:"timelapse", src:"media/dragon-timelapse.mp4" }
   ],
   ```
3. Commit. The site updates in about a minute.

- The first photo becomes the shop-card picture. Click a card to see the whole gallery.
- Every `timelapse` also shows up in the **Watch it print** section.
- Keep videos under 25 MB. The Bambu app can export time-lapses from the printer camera. For bigger videos, upload them to YouTube and use `{ type:"youtube", id:"VIDEO_ID", label:"time-lapse" }`.

Designs come from creators on MakerWorld, credited in `products.js`.

## Order emails & texts

- `apps-script/Code.gs` is the order system (a Google Apps Script web app). Checkout POSTs each order to it;
  it logs the order on the **Orders** tab of the Nozzlehead Google Sheet, emails a receipt through **Brevo**,
  texts through **Twilio** (only if the buyer opted in), and adds opted-in buyers to the marketing lists.
- Change an order's **Status** to **Ready** on the Orders tab and the buyer is told automatically.
- Marketing emails: send from Brevo to the marketing list. Marketing texts: run `textBlast("message")` in Apps Script (max ~4/month).
- Keys live in Apps Script → Project Settings → Script properties, never in this repo.
- Paste the web app URL into `orderEndpoint` in `config.js` to switch it on.
