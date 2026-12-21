# Layer Bros 🦖🖨️

A 3D-print shop run by two brothers, Ethan and Justin. It's a real (tiny) business, built to learn how businesses work.

**Live site:** https://hdohnert.github.io/layer-bros/

## Files you'll change
| File | What it does |
|---|---|
| `products.js` | The catalog. Copy a block to add a product. Change `price` to run a sale. |
| `config.js` | Venmo username, Zelle contact, order email, and the cost numbers (filament, electricity, labor). |
| `images/` | Put photos of your real prints here, then add `photo: "images/dragon.jpg"` to the product. |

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
2. Swap emoji pictures for real photos of your prints.

Designs come from creators on MakerWorld, credited in `products.js`.
