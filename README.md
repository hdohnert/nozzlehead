# Nozzlehead 🦖🖨️

A 3D-print shop run by two brothers, Ethan and Justin. It's a real (tiny) business, built to learn how businesses work.

**Live site:** https://hdohnert.github.io/layer-bros/

## Files you'll change
| File | What it does |
|---|---|
| `products.js` | The catalog. Copy a block to add a product. Change `price` to run a sale. |
| `config.js` | Venmo username, Zelle contact, order email, and the cost numbers (filament, electricity, labor). |
| `media/` | Real photos, videos and print time-lapses. List them in the product's `media: [...]` in `products.js`. |

## Pages
- `index.html`: the shop
- `cart.html`: cart and checkout (Venmo or Zelle, then the customer emails the order)
- `hq.html`: **Boss HQ**, the sales/costs/profit dashboard. Data stays in the browser you use, so always use the same computer and hit **Backup** weekly.

## How we figure out cost
```
cost per item = filament (grams × $20/kg + 10% oops)
              + electricity (print hours × 0.22 kW × $0.36/kWh)
              + our hands-on time (minutes × $10/hr)
              + $0.10 bag
```

## Before going live
1. Replace the three `PLACEHOLDER` values in `config.js`.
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
