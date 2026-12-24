// ============================================================
//  THE NOZZLEHEAD CATALOG
//  To add a product: copy one block, change the details, save.
//  Add new products at the END of the list: the shop shows newest first.
//  featured:true pins a product to the top of the shop (in list order).
//  grams / hours come from the MakerWorld print profile.
//  handsOnMin = OUR work time per item (start print, clean, check, bag).
//
//  PHOTOS & VIDEOS: put files in the /media folder, then list them in
//  "media". The first photo becomes the picture on the shop card.
//    media: [
//      { type:"photo",     src:"media/rex-1.jpg" },
//      { type:"photo",     src:"media/rex-2.jpg" },
//      { type:"video",     src:"media/rex-wiggle.mp4" },
//      { type:"timelapse", src:"media/rex-timelapse.mp4" },
//      { type:"youtube",   id:"dQw4w9WgXcQ", label:"time-lapse" }   // big videos
//    ]
//  Keep each video under 25 MB (or put it on YouTube and use "youtube").
//  No media yet? Leave media:[] and the emoji shows instead.
// ============================================================
window.LB_PRODUCTS = [
  { id:"flexi-rex", featured:true, name:"Flexi Rex", category:"Fidgets", emoji:"🦖", color:"#C8F2D9", hot:true,
    price:5, grams:14, hours:1.0, handsOnMin:5,
    blurb:"Wiggly T-rex with extra-strong links. Balances on its tail!",
    media:[], designer:"doctor.lex", url:"https://makerworld.com/en/models/103585-flexi-rex-with-stronger-links" },

  { id:"flexi-dragon", featured:true, name:"Flexi Dragon", category:"Fidgets", emoji:"🐉", color:"#FFD9C7", hot:true,
    price:12, grams:40, hours:3.3, handsOnMin:8,
    blurb:"The legend. Every joint moves. Pick your color combo.",
    media:[], designer:"D3Craft", url:"https://makerworld.com/en/models/2207601-flexi-dragon" },

  { id:"axolotl", featured:true, name:"Crystal Axolotl", category:"Fidgets", emoji:"🦎", color:"#FFD6EC", hot:true,
    price:8, grams:25, hours:2.0, handsOnMin:6,
    blurb:"Flexy, sparkly, multi-color axolotl. Way too cute.",
    media:[], designer:"Creonic Lab", url:"https://makerworld.com/models/2296638" },

  { id:"axolotl-key", name:"Axolotl Keychain", category:"Keychains", emoji:"🩷", color:"#FFE6F3",
    price:5, grams:10, hours:0.8, handsOnMin:5,
    blurb:"Mini axolotl for your backpack zipper.",
    media:[], designer:"Creonic Lab", url:"https://makerworld.com/models/2296638" },

  { id:"spinner", name:"Ball Fidget Spinner", category:"Fidgets", emoji:"🌀", color:"#D3E2FF",
    price:4, grams:8, hours:0.4, handsOnMin:4,
    blurb:"Prints with the bearings inside. Spins forever.",
    media:[], designer:"EPATA Designs", url:"https://makerworld.com/en/models/2270210" },

  { id:"twisty", name:"Twisty Fidget Ball", category:"Fidgets", emoji:"🔮", color:"#E6DBFF",
    price:6, grams:26, hours:1.4, handsOnMin:5,
    blurb:"Twist it into a spiral, then twist it back. Very satisfying.",
    media:[], designer:"T.3dPrints", url:"https://makerworld.com/models/2789148" },

  { id:"infinity", name:"Infinity Cube", category:"Fidgets", emoji:"🧊", color:"#CFF4FF",
    price:6, grams:20, hours:1.25, handsOnMin:6,
    blurb:"Folds and folds and folds and never stops.",
    media:[], designer:"MakerWorld community", url:"https://makerworld.com/en/models/2457737-infinity-cube" },

  { id:"name-key", name:"Your Name Keychain", category:"Custom", emoji:"🔑", color:"#FFF0B3", hot:true,
    price:5, grams:5, hours:0.3, handsOnMin:8,
    blurb:"Your name in 2 colors. Put the name in your order notes.",
    media:[], designer:"Ballache", url:"https://makerworld.com/models/1320280" },

  { id:"nameplate", name:"Door / Desk Nameplate", category:"Custom", emoji:"🪧", color:"#FFE2B8",
    price:12, grams:62, hours:2.1, handsOnMin:10,
    blurb:"Big multi-color name sign for your room door or desk.",
    media:[], designer:"3D On Fire", url:"https://makerworld.com/en/models/3349557-customizable-nameplate-generator-multi-color" },

  { id:"hoop", name:"Desktop Basketball Hoop", category:"Sports", emoji:"🏀", color:"#FFD0B0", hot:true,
    price:10, grams:32, hours:1.7, handsOnMin:10,
    blurb:"Mini hoop with backboard and net. Desk trick shots only.",
    media:[], designer:"Steed's Yachts", url:"https://www.makerworld.com/en/models/1268209" },

  { id:"phone-stand", name:"Animal Phone Stand", category:"Desk Stuff", emoji:"🐸", color:"#D7F5C4",
    price:8, grams:40, hours:1.4, handsOnMin:6,
    blurb:"Frog, bunny, pig or cat holds your phone. Great gift for parents and teachers.",
    media:[], designer:"Printasy", url:"https://www.makerworld.com/en/models/2697231" },

  { id:"puzzle-bot", name:"Brain Bot Puzzle Box", category:"Puzzles", emoji:"🤖", color:"#D9DEEA",
    price:18, grams:75, hours:8.4, handsOnMin:10,
    blurb:"Crack the puzzle box and find the secret robot inside.",
    media:[], designer:"locatiadesigns", url:"https://www.makerworld.com/en/models/658123" },

  { id:"snowman", name:"Snowman Ornament", category:"Holiday", emoji:"☃️", color:"#E3F1FF",
    price:4, grams:15, hours:1.2, handsOnMin:5,
    blurb:"Merry Christmas snowman for the tree. Limited time!",
    media:[], designer:"ELKOLONO", url:"https://makerworld.com/en/models/2111376-snowman-christmas-ball" },

  { id:"bounce-hammer", name:"Bounce Hammer", category:"Fidgets", emoji:"🔨", color:"#FFE9B8", hot:true,
    price:8, grams:30, hours:2.0, handsOnMin:6,
    blurb:"Bonk! A springy hammer that bounces right back. Super satisfying to click.",
    media:[], designer:"Jasa Designs", url:"https://makerworld.com/models/3763052" }
];
