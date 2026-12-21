// Cart helpers shared by every page (cart lives in this browser's localStorage)
(function () {
  const KEY = "nozzlehead_cart";
  function read() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function write(c) { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {} updateBadge(true); }

  window.LBCart = {
    get: read,
    add(id, n = 1) { const c = read(); c[id] = (c[id] || 0) + n; if (c[id] <= 0) delete c[id]; write(c); },
    set(id, n) { const c = read(); if (n <= 0) delete c[id]; else c[id] = n; write(c); },
    clear() { write({}); },
    count() { return Object.values(read()).reduce((a, b) => a + b, 0); },
    lines() {
      const c = read();
      return Object.keys(c).map(id => {
        const p = (window.LB_PRODUCTS || []).find(x => x.id === id);
        return p ? { p, qty: c[id], sub: p.price * c[id] } : null;
      }).filter(Boolean);
    },
    total() { return this.lines().reduce((a, l) => a + l.sub, 0); }
  };

  function updateBadge(bump) {
    const el = document.querySelector(".cartbtn .count");
    if (!el) return;
    el.textContent = LBCart.count();
    if (bump) { const b = el.parentElement; b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump"); }
  }

  window.lbToast = function (msg) {
    let t = document.querySelector(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("show");
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 1800);
  };

  // photos & videos for a product (old "photo" field still works)
  window.lbMedia = p => [...(p.photo ? [{ type: "photo", src: p.photo }] : []), ...(p.media || [])];

  window.money = n => "$" + (Math.round(n * 100) / 100).toFixed(2);

  // tiny confetti burst for fun moments
  window.lbConfetti = function (x, y) {
    const colors = ["#FF6B2C", "#FFD23F", "#2E6BFF", "#7CE0C3"];
    for (let i = 0; i < 24; i++) {
      const d = document.createElement("div");
      const s = 6 + Math.random() * 6;
      Object.assign(d.style, { position: "fixed", left: x + "px", top: y + "px", width: s + "px", height: s + "px",
        background: colors[i % 4], borderRadius: i % 2 ? "50%" : "2px", zIndex: 99, pointerEvents: "none",
        transition: "transform .9s cubic-bezier(.2,.7,.3,1), opacity .9s" });
      document.body.appendChild(d);
      const a = Math.random() * Math.PI * 2, r = 60 + Math.random() * 90;
      requestAnimationFrame(() => { d.style.transform = `translate(${Math.cos(a) * r}px,${Math.sin(a) * r + 40}px) rotate(${Math.random() * 720}deg)`; d.style.opacity = 0; });
      setTimeout(() => d.remove(), 1000);
    }
  };

  document.addEventListener("DOMContentLoaded", () => updateBadge(false));
})();
