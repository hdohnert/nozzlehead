// ============================================================
//  LAYER BROS SETTINGS  —  change these and the whole site updates
// ============================================================
window.LB_CONFIG = {
  shopName: "Nozzlehead",
  tagline: "Cool stuff, printed by Ethan & Justin",

  // ---- PAYMENT ----
  venmoUser: "NozzleheadPrints",                     // Venmo business username, no @ (blank = hide Venmo)
  zelleContact: "(917) 562-5291",      // Zelle phone number
  zelleName: "Harry Dohnert",          // name customers see in Zelle before they send
  orderEmail: "hello@nozzleheadprints.com",      // where order emails go

  // ---- ORDER SYSTEM ----
  // Web app URL of the Google Apps Script in /apps-script. While it's blank,
  // checkout falls back to the "email us your order" button.
  orderEndpoint: "https://script.google.com/macros/s/AKfycbxx5J7z0EfhH1P_xW44gYq3lM1c4LVrOLC9IMG6iqQIzdwfKCM3SnNurrvQLgnXucU/exec",

  // ---- COST ASSUMPTIONS (used by the dashboard + profit math) ----
  filamentPerKg: 20.00,     // $ per kilogram of filament
  electricityPerKwh: 0.36,  // $ per kWh, Con Edison Westchester (EnergySage, Dec 2026)
  printerKw: 0.22,          // average printer + AMS draw while printing (kW)
  laborPerHour: 10.00,      // what Ethan & Justin pay themselves per hour of hands-on work
  packagingEach: 0.10,      // bag + sticker per item
  oopsBuffer: 0.10          // +10% filament for failed prints ("oops tax")
};

// Cost of making ONE item: returns the pieces so we can teach where money goes
window.lbCost = function (p) {
  const c = window.LB_CONFIG;
  const filament = (p.grams / 1000) * c.filamentPerKg * (1 + c.oopsBuffer);
  const power = p.hours * c.printerKw * c.electricityPerKwh;
  const labor = (p.handsOnMin / 60) * c.laborPerHour;
  const pack = c.packagingEach;
  const total = filament + power + labor + pack;
  return { filament, power, labor, pack, total, profit: p.price - total };
};
