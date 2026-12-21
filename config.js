// ============================================================
//  LAYER BROS SETTINGS  —  change these and the whole site updates
// ============================================================
window.LB_CONFIG = {
  shopName: "Layer Bros",
  tagline: "Cool stuff, printed layer by layer by Ethan & Justin",

  // ---- PAYMENT (placeholders: swap in the real ones!) ----
  venmoUser: "LayerBros-PLACEHOLDER",          // Venmo username, no @
  zelleContact: "zelle-placeholder@example.com", // Zelle email or phone
  orderEmail: "orders-placeholder@example.com",  // where order emails go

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
