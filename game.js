/* =========================================================================
   PopuCar v1.0 — game.js

   The file is split into numbered sections, top to bottom:
     1.  Settings & colors
     2.  Vehicle data            <-- edit this to add cars / real numbers
     3.  Categories              <-- what the cars "battle" on (sales for now)
     4.  Game state              <-- the game's "memory" of what is happening
     5.  Random pair picker      <-- the shuffled-deck logic (no repeats)
     6.  Screen size & layout
     7.  Drawing helpers
     8.  Car stencil drawings
     9.  Screens (start, question, reveal, game over)
     10. Input (touch, pointer, mouse, keyboard)
     11. Game actions
     12. Main loop & startup
   ========================================================================= */

"use strict";

/* ---------------------------------------------------------------------------
   1. SETTINGS & COLORS
--------------------------------------------------------------------------- */

const SETTINGS = {
  title: "PopuCar",
  version: "1.0",
  recentMemory: 10,       // a car can't come back until this many other cars have appeared
  pieDuration: 1400,      // how long the pie chart animation lasts, in milliseconds
  flameDuration: 900,     // correct pick: how long the exhaust flames last (ms)
  sputterDuration: 1400,  // wrong pick: how long the sputter-and-stall lasts (ms)
  trafficDuration: 950,   // Top Seller correct pick: rush of traffic (ms)
  shineDuration: 1000,    // Higher Price correct pick: shine + dollar signs (ms)
  maxContentWidth: 1100,  // stops the layout getting too stretched on big monitors
  bestScoreKey: "populcar-best-streak" // name used to save best streaks in the browser
};

const COLORS = {
  background: "#10131a",
  card: "#1b2232",
  text: "#f4f6fb",
  muted: "#8d97ab",
  carA: "#5b9cff",      // blue  = the first car (and its pie slice)
  carB: "#ffb547",      // amber = the second car (and its pie slice)
  correct: "#3ddc97",
  wrong: "#ff5d6c",
  button: "#5b9cff",
  buttonText: "#0d1220",
  disabled: "#2a3243"
};

/* Optional images. Put your files in an "images" folder next to index.html
   using these exact names. Any file that's missing is simply skipped and the
   game falls back to its built-in drawings, so you can add them one at a time. */
const ASSETS = {
  logo: "images/logo-web.png",                 // game title artwork (transparent PNG)
  backgroundPortrait: "images/bg-portrait.jpg", // used when the screen is taller than wide (phones)
  backgroundLandscape: "images/bg-landscape.jpg", // used on wide screens (desktop, sideways phones)
  homeDim: 0.45,  // how much to darken the background on the home screen (0 = none, 1 = black)
  playDim: 0.75   // darker during play so the cards stay easy to read
};

/* ---------------------------------------------------------------------------
   2. VEHICLE DATA

   Source: 2026_car_data_updated.csv (203 vehicles).
     sales      - 2026 US sales, made comparable as January–November.
                  Brands that report every month (Toyota, Ford, Honda, Hyundai,
                  Kia, Mazda, Subaru and their luxury brands) are actual
                  Jan–Nov figures. Brands that report less often (GM, Stellantis,
                  Nissan, Tesla, BMW, Audi, Porsche, VW) were stretched from
                  their latest period to 11 months, so they're ESTIMATES.
     price      - starting MSRP in US dollars
     horsepower - base horsepower
     powertrain - "Gas", "Hybrid", "Electric", or a mix like "Gas or Hybrid"
     estimated  - true when the sales number is an estimate (shown with "≈")
   type picks the stencil drawing: "sedan", "suv", "truck", "van" or "coupe".

   Optional:
     image - a path like "images/ford-f-series.png". If it loads, the photo is
             shown instead of the stencil (for a future version).
--------------------------------------------------------------------------- */

const DATA_IS_PLACEHOLDER = false;

const VEHICLES = [
  { name: "Ford F-Series", type: "truck", powertrain: "Gas or Hybrid", stats: { sales: 702427, price: 39330, horsepower: 325 } },
  { name: "Chevrolet Silverado", type: "truck", powertrain: "Gas", estimated: true, stats: { sales: 510138, price: 38000, horsepower: 310 } },
  { name: "Honda CR-V", type: "suv", powertrain: "Gas or Hybrid", stats: { sales: 403579, price: 32315, horsepower: 190 } },
  { name: "Ram Pickup", type: "truck", powertrain: "Gas", estimated: true, stats: { sales: 397648, price: 41000, horsepower: 305 } },
  { name: "Toyota RAV4", type: "suv", powertrain: "Hybrid", stats: { sales: 328801, price: 33350, horsepower: 226 } },
  { name: "Tesla Model Y", type: "suv", powertrain: "Electric", estimated: true, stats: { sales: 320822, price: 40000, horsepower: 295 } },
  { name: "Toyota Camry", type: "sedan", powertrain: "Hybrid", stats: { sales: 310871, price: 28855, horsepower: 225 } },
  { name: "GMC Sierra", type: "truck", powertrain: "Gas", estimated: true, stats: { sales: 308781, price: 39000, horsepower: 310 } },
  { name: "Toyota Tacoma", type: "truck", powertrain: "Gas or Hybrid", stats: { sales: 255674, price: 32545, horsepower: 228 } },
  { name: "Nissan Rogue", type: "suv", powertrain: "Gas or Hybrid", estimated: true, stats: { sales: 247203, price: 29500, horsepower: 201 } },
  { name: "Toyota Corolla", type: "sedan", powertrain: "Gas or Hybrid", stats: { sales: 237138, price: 22925, horsepower: 169 } },
  { name: "Chevrolet Equinox", type: "suv", powertrain: "Gas", estimated: true, stats: { sales: 234151, price: 28600, horsepower: 175 } },
  { name: "Ford Explorer", type: "suv", powertrain: "Gas", stats: { sales: 231955, price: 38465, horsepower: 300 } },
  { name: "Honda Civic", type: "sedan", powertrain: "Gas or Hybrid", stats: { sales: 231473, price: 25890, horsepower: 150 } },
  { name: "Hyundai Tucson", type: "suv", powertrain: "Gas or Hybrid", stats: { sales: 214215, price: 29700, horsepower: 187 } },
  { name: "Chevrolet Trax", type: "suv", powertrain: "Gas", estimated: true, stats: { sales: 205223, price: 21900, horsepower: 137 } },
  { name: "Subaru Forester", type: "suv", powertrain: "Gas or Hybrid", stats: { sales: 189010, price: 29995, horsepower: 180 } },
  { name: "Kia Sportage", type: "suv", powertrain: "Gas or Hybrid", stats: { sales: 183133, price: 28690, horsepower: 187 } },
  { name: "Honda Accord", type: "sedan", powertrain: "Gas or Hybrid", stats: { sales: 175084, price: 29690, horsepower: 192 } },
  { name: "Jeep Grand Cherokee", type: "suv", powertrain: "Gas or Hybrid", estimated: true, stats: { sales: 170823, price: 37000, horsepower: 293 } },
  { name: "Subaru CrossTrek", type: "suv", powertrain: "Gas or Hybrid", stats: { sales: 169720, price: 26995, horsepower: 180 } },
  { name: "Jeep Wrangler", type: "suv", powertrain: "Gas or Hybrid", estimated: true, stats: { sales: 160125, price: 33000, horsepower: 270 } },
  { name: "Hyundai Elantra", type: "sedan", powertrain: "Gas or Hybrid", stats: { sales: 148929, price: 24120, horsepower: 147 } },
  { name: "Chevrolet Traverse", type: "suv", powertrain: "Gas", estimated: true, stats: { sales: 146876, price: 40000, horsepower: 328 } },
  { name: "Ford Maverick", type: "truck", powertrain: "Gas or Hybrid", stats: { sales: 145267, price: 28145, horsepower: 191 } },
  { name: "Ford Transit", type: "van", powertrain: "Gas or Electric", stats: { sales: 141774, price: 47400, horsepower: 275 } },
  { name: "Hyundai Santa Fe", type: "suv", powertrain: "Gas or Hybrid", stats: { sales: 137608, price: 35050, horsepower: 277 } },
  { name: "Kia Telluride", type: "suv", powertrain: "Gas", stats: { sales: 136952, price: 39190, horsepower: 274 } },
  { name: "Ford Bronco", type: "suv", powertrain: "Gas", stats: { sales: 135988, price: 42490, horsepower: 300 } },
  { name: "Nissan Sentra", type: "sedan", powertrain: "Gas", estimated: true, stats: { sales: 135378, price: 22000, horsepower: 149 } },
  { name: "Toyota Grand Highlander", type: "suv", powertrain: "Gas or Hybrid", stats: { sales: 134781, price: 42260, horsepower: 265 } },
  { name: "Toyota Tundra", type: "truck", powertrain: "Gas or Hybrid", stats: { sales: 133341, price: 41260, horsepower: 358 } },
  { name: "Kia K4 / Forte", type: "sedan", powertrain: "Gas", stats: { sales: 132109, price: 22290, horsepower: 147 } },
  { name: "Subaru Outback", type: "suv", powertrain: "Gas", stats: { sales: 131973, price: 32995, horsepower: 180 } },
  { name: "Tesla Model 3", type: "sedan", powertrain: "Electric", estimated: true, stats: { sales: 130731, price: 37000, horsepower: 286 } },
  { name: "Honda HR-V", type: "suv", powertrain: "Gas", stats: { sales: 130642, price: 26200, horsepower: 158 } },
  { name: "Toyota 4Runner", type: "suv", powertrain: "Gas or Hybrid", stats: { sales: 127611, price: 42270, horsepower: 278 } },
  { name: "Ford Bronco Sport", type: "suv", powertrain: "Gas", stats: { sales: 126626, price: 31695, horsepower: 180 } },
  { name: "Chrysler Pacifica", type: "van", powertrain: "Gas or Hybrid", estimated: true, stats: { sales: 124191, price: 41000, horsepower: 287 } },
  { name: "Hyundai Palisade", type: "suv", powertrain: "Gas or Hybrid", stats: { sales: 119447, price: 39435, horsepower: 287 } },
  { name: "Mazda CX-5", type: "suv", powertrain: "Gas", stats: { sales: 114538, price: 31485, horsepower: 187 } },
  { name: "Lexus RX", type: "suv", powertrain: "Gas or Hybrid", stats: { sales: 111107, price: 51325, horsepower: 275 } },
  { name: "Chevrolet Trailblazer", type: "suv", powertrain: "Gas", estimated: true, stats: { sales: 111089, price: 23100, horsepower: 137 } },
  { name: "Mazda CX-50", type: "suv", powertrain: "Gas or Hybrid", stats: { sales: 110886, price: 29900, horsepower: 187 } },
  { name: "Honda Pilot", type: "suv", powertrain: "Gas", stats: { sales: 110768, price: 43990, horsepower: 285 } },
  { name: "Nissan Pathfinder", type: "suv", powertrain: "Gas", estimated: true, stats: { sales: 110118, price: 37500, horsepower: 284 } },
  { name: "Toyota Corolla Cross", type: "suv", powertrain: "Gas or Hybrid", stats: { sales: 109827, price: 26085, horsepower: 169 } },
  { name: "Toyota Sienna", type: "van", powertrain: "Hybrid", stats: { sales: 105395, price: 41320, horsepower: 245 } },
  { name: "Volkswagen Tiguan", type: "suv", powertrain: "Gas", estimated: true, stats: { sales: 103000, price: 31000, horsepower: 201 } },
  { name: "Nissan Kicks", type: "suv", powertrain: "Gas", estimated: true, stats: { sales: 102112, price: 22500, horsepower: 141 } },
  { name: "Chevrolet Tahoe", type: "suv", powertrain: "Gas", estimated: true, stats: { sales: 97252, price: 59000, horsepower: 355 } },
  { name: "Kia Sorento", type: "suv", powertrain: "Gas or Hybrid", stats: { sales: 94021, price: 32190, horsepower: 191 } },
  { name: "Chevrolet Colorado", type: "truck", powertrain: "Gas", estimated: true, stats: { sales: 89055, price: 32000, horsepower: 237 } },
  { name: "Nissan Frontier", type: "truck", powertrain: "Gas", estimated: true, stats: { sales: 81445, price: 31000, horsepower: 310 } },
  { name: "GMC Yukon", type: "suv", powertrain: "Gas", estimated: true, stats: { sales: 80746, price: 62000, horsepower: 355 } },
  { name: "Honda Odyssey", type: "van", powertrain: "Gas", stats: { sales: 78435, price: 42795, horsepower: 280 } },
  { name: "BMW X5", type: "suv", powertrain: "Gas or Hybrid", estimated: true, stats: { sales: 77937, price: 67000, horsepower: 375 } },
  { name: "Dodge Durango", type: "suv", powertrain: "Gas", estimated: true, stats: { sales: 74959, price: 40000, horsepower: 293 } },
  { name: "GMC Terrain", type: "suv", powertrain: "Gas", estimated: true, stats: { sales: 74780, price: 33000, horsepower: 175 } },
  { name: "Ford Expedition", type: "suv", powertrain: "Gas", stats: { sales: 74709, price: 64415, horsepower: 400 } },
  { name: "Kia Carnival", type: "van", powertrain: "Gas or Hybrid", stats: { sales: 74657, price: 38935, horsepower: 287 } },
  { name: "BMW X3", type: "suv", powertrain: "Gas", estimated: true, stats: { sales: 73490, price: 50000, horsepower: 255 } },
  { name: "Kia K5", type: "sedan", powertrain: "Gas", stats: { sales: 73284, price: 28935, horsepower: 191 } },
  { name: "Kia Seltos", type: "suv", powertrain: "Gas", stats: { sales: 72654, price: 23690, horsepower: 147 } },
  { name: "Nissan Altima", type: "sedan", powertrain: "Gas", estimated: true, stats: { sales: 72603, price: 27500, horsepower: 188 } },
  { name: "Hyundai Kona", type: "suv", powertrain: "Gas or Electric", stats: { sales: 67075, price: 25350, horsepower: 147 } },
  { name: "Lexus NX", type: "suv", powertrain: "Gas or Hybrid", stats: { sales: 63747, price: 45175, horsepower: 203 } },
  { name: "Ford Ranger", type: "truck", powertrain: "Gas", stats: { sales: 62427, price: 33550, horsepower: 270 } },
  { name: "Hyundai Sonata", type: "sedan", powertrain: "Gas or Hybrid", stats: { sales: 60556, price: 28995, horsepower: 191 } },
  { name: "Buick Envista", type: "suv", powertrain: "Gas", estimated: true, stats: { sales: 58837, price: 24000, horsepower: 137 } },
  { name: "Jeep Compass", type: "suv", powertrain: "Gas", estimated: true, stats: { sales: 58467, price: 28000, horsepower: 200 } },
  { name: "Honda Passport", type: "suv", powertrain: "Gas", stats: { sales: 58240, price: 44750, horsepower: 285 } },
  { name: "Volkswagen Atlas", type: "suv", powertrain: "Gas", estimated: true, stats: { sales: 56375, price: 40000, horsepower: 269 } },
  { name: "Ram ProMaster", type: "van", powertrain: "Gas or Electric", estimated: true, stats: { sales: 53814, price: 45000, horsepower: 276 } },
  { name: "Lexus TX", type: "suv", powertrain: "Gas or Hybrid", stats: { sales: 52624, price: 57890, horsepower: 275 } },
  { name: "Jeep Wagoneer / Grand Wagoneer", type: "suv", powertrain: "Gas", estimated: true, stats: { sales: 52118, price: 63000, horsepower: 420 } },
  { name: "Volkswagen Jetta", type: "sedan", powertrain: "Gas", estimated: true, stats: { sales: 51671, price: 23000, horsepower: 147 } },
  { name: "Toyota Highlander", type: "suv", powertrain: "Gas or Hybrid", stats: { sales: 49884, price: 46270, horsepower: 265 } },
  { name: "GMC Acadia", type: "suv", powertrain: "Gas", estimated: true, stats: { sales: 48803, price: 44000, horsepower: 328 } },
  { name: "Acura MDX", type: "suv", powertrain: "Gas", stats: { sales: 48119, price: 51800, horsepower: 290 } },
  { name: "Chevrolet Express", type: "van", powertrain: "Gas", estimated: true, stats: { sales: 47841, price: 44000, horsepower: 401 } },
  { name: "Honda Ridgeline", type: "truck", powertrain: "Gas", stats: { sales: 44999, price: 40595, horsepower: 280 } },
  { name: "Ford Mustang", type: "coupe", powertrain: "Gas", stats: { sales: 44384, price: 32515, horsepower: 315 } },
  { name: "Chevrolet Suburban", type: "suv", powertrain: "Gas", estimated: true, stats: { sales: 43902, price: 62000, horsepower: 355 } },
  { name: "Buick Encore GX", type: "suv", powertrain: "Gas", estimated: true, stats: { sales: 43719, price: 26000, horsepower: 137 } },
  { name: "Mazda CX-90", type: "suv", powertrain: "Gas or Hybrid", stats: { sales: 43593, price: 38800, horsepower: 280 } },
  { name: "GMC Canyon", type: "truck", powertrain: "Gas", estimated: true, stats: { sales: 40999, price: 38000, horsepower: 310 } },
  { name: "Audi Q5", type: "suv", powertrain: "Gas", estimated: true, stats: { sales: 40955, price: 51000, horsepower: 268 } },
  { name: "Mazda CX-30", type: "suv", powertrain: "Gas", stats: { sales: 40609, price: 27870, horsepower: 186 } },
  { name: "Subaru Ascent", type: "suv", powertrain: "Gas", stats: { sales: 39579, price: 40795, horsepower: 260 } },
  { name: "Mazda Mazda3", type: "sedan", powertrain: "Gas", stats: { sales: 39020, price: 25885, horsepower: 186 } },
  { name: "Jeep Gladiator", type: "truck", powertrain: "Gas", estimated: true, stats: { sales: 37820, price: 38000, horsepower: 285 } },
  { name: "Buick Enclave", type: "suv", powertrain: "Gas", estimated: true, stats: { sales: 37554, price: 45000, horsepower: 328 } },
  { name: "Nissan Murano", type: "suv", powertrain: "Gas", estimated: true, stats: { sales: 37224, price: 41000, horsepower: 241 } },
  { name: "BMW 3 Series", type: "sedan", powertrain: "Gas or Hybrid", estimated: true, stats: { sales: 36651, price: 47000, horsepower: 255 } },
  { name: "Cadillac Escalade", type: "suv", powertrain: "Gas", estimated: true, stats: { sales: 36243, price: 87000, horsepower: 420 } },
  { name: "Volkswagen Taos", type: "suv", powertrain: "Gas", estimated: true, stats: { sales: 35860, price: 26000, horsepower: 158 } },
  { name: "Toyota Prius", type: "sedan", powertrain: "Hybrid", stats: { sales: 35275, price: 28550, horsepower: 194 } },
  { name: "Hyundai Ioniq 5", type: "suv", powertrain: "Electric", stats: { sales: 35035, price: 36900, horsepower: 168 } },
  { name: "Chevrolet Blazer", type: "suv", powertrain: "Gas", estimated: true, stats: { sales: 34111, price: 37000, horsepower: 228 } },
  { name: "Genesis GV70", type: "suv", powertrain: "Gas or Electric", stats: { sales: 32819, price: 48900, horsepower: 300 } },
  { name: "Lincoln MKX/Nautilus", type: "suv", powertrain: "Gas or Hybrid", stats: { sales: 32763, price: 55990, horsepower: 250 } },
  { name: "Ford E-Series", type: "van", powertrain: "Gas", stats: { sales: 32711, price: 41500, horsepower: 325 } },
  { name: "Toyota bZ4X", type: "suv", powertrain: "Electric", stats: { sales: 32134, price: 34900, horsepower: 168 } },
  { name: "Toyota Land Cruiser", type: "suv", powertrain: "Hybrid", stats: { sales: 30963, price: 57600, horsepower: 326 } },
  { name: "Infiniti QX60", type: "suv", powertrain: "Gas", estimated: true, stats: { sales: 30913, price: 51000, horsepower: 268 } },
  { name: "Lexus GX", type: "suv", powertrain: "Gas", stats: { sales: 30446, price: 68335, horsepower: 349 } },
  { name: "Acura ADX", type: "suv", powertrain: "Gas", stats: { sales: 29979, price: 35000, horsepower: 190 } },
  { name: "BMW 4 Series", type: "coupe", powertrain: "Gas", estimated: true, stats: { sales: 29447, price: 50000, horsepower: 255 } },
  { name: "Ford Escape", type: "suv", powertrain: "Gas or Hybrid", stats: { sales: 29051, price: 31845, horsepower: 180 } },
  { name: "Hyundai Venue", type: "suv", powertrain: "Gas", stats: { sales: 28754, price: 22510, horsepower: 121 } },
  { name: "BMW X1", type: "suv", powertrain: "Gas", estimated: true, stats: { sales: 27471, price: 42000, horsepower: 241 } },
  { name: "Lexus IS", type: "sedan", powertrain: "Gas", stats: { sales: 25898, price: 45500, horsepower: 311 } },
  { name: "Buick Envision", type: "suv", powertrain: "Gas", estimated: true, stats: { sales: 25882, price: 37000, horsepower: 228 } },
  { name: "Toyota Sequoia", type: "suv", powertrain: "Hybrid", stats: { sales: 25669, price: 64025, horsepower: 437 } },
  { name: "Jeep Cherokee", type: "suv", powertrain: "Hybrid", estimated: true, stats: { sales: 25562, price: 37000, horsepower: 210 } },
  { name: "Genesis GV80", type: "suv", powertrain: "Gas", stats: { sales: 25534, price: 57700, horsepower: 300 } },
  { name: "Volkswagen Atlas Cross Sport", type: "suv", powertrain: "Gas", estimated: true, stats: { sales: 25260, price: 38000, horsepower: 269 } },
  { name: "Kia Niro", type: "suv", powertrain: "Hybrid or Electric", stats: { sales: 24966, price: 27390, horsepower: 139 } },
  { name: "Chevrolet Corvette", type: "coupe", powertrain: "Gas or Hybrid", estimated: true, stats: { sales: 24447, price: 70000, horsepower: 490 } },
  { name: "Acura Integra", type: "sedan", powertrain: "Gas", stats: { sales: 23954, price: 33400, horsepower: 200 } },
  { name: "Lincoln Aviator", type: "suv", powertrain: "Gas", stats: { sales: 23730, price: 58605, horsepower: 400 } },
  { name: "BMW 5 Series", type: "sedan", powertrain: "Gas or Hybrid", estimated: true, stats: { sales: 22598, price: 59000, horsepower: 255 } },
  { name: "Chevrolet Equinox EV", type: "suv", powertrain: "Electric", estimated: true, stats: { sales: 22188, price: 35000, horsepower: 220 } },
  { name: "Toyota Crown Signia", type: "suv", powertrain: "Hybrid", stats: { sales: 21997, price: 44590, horsepower: 240 } },
  { name: "Audi Q3", type: "suv", powertrain: "Gas", estimated: true, stats: { sales: 21836, price: 40000, horsepower: 228 } },
  { name: "Nissan Versa", type: "sedan", powertrain: "Gas", estimated: true, stats: { sales: 21009, price: 18000, horsepower: 122 } },
  { name: "Porsche Macan", type: "suv", powertrain: "Electric", estimated: true, stats: { sales: 20865, price: 77000, horsepower: 360 } },
  { name: "Cadillac XT5", type: "suv", powertrain: "Gas", estimated: true, stats: { sales: 20203, price: 43000, horsepower: 235 } },
  { name: "Acura RDX", type: "suv", powertrain: "Gas", stats: { sales: 20038, price: 44700, horsepower: 272 } },
  { name: "Lincoln Navigator", type: "suv", powertrain: "Gas", stats: { sales: 19789, price: 99995, horsepower: 440 } },
  { name: "Nissan Armada", type: "suv", powertrain: "Gas", estimated: true, stats: { sales: 19580, price: 57000, horsepower: 425 } },
  { name: "Ford Mustang Mach E", type: "suv", powertrain: "Electric", stats: { sales: 19498, price: 37995, horsepower: 264 } },
  { name: "Porsche Cayenne", type: "suv", powertrain: "Gas or Hybrid", estimated: true, stats: { sales: 19094, price: 90000, horsepower: 348 } },
  { name: "Hyundai Santa Cruz", type: "truck", powertrain: "Gas", stats: { sales: 17385, price: 29750, horsepower: 191 } },
  { name: "Audi A5", type: "sedan", powertrain: "Gas", estimated: true, stats: { sales: 17352, price: 49000, horsepower: 268 } },
  { name: "Audi Q7", type: "suv", powertrain: "Gas", estimated: true, stats: { sales: 16810, price: 61000, horsepower: 329 } },
  { name: "BMW 2 Series", type: "coupe", powertrain: "Gas", estimated: true, stats: { sales: 16430, price: 40000, horsepower: 241 } },
  { name: "Lexus ES", type: "sedan", powertrain: "Hybrid or Electric", stats: { sales: 16339, price: 43435, horsepower: 203 } },
  { name: "Subaru Impreza", type: "sedan", powertrain: "Gas", stats: { sales: 15674, price: 24595, horsepower: 180 } },
  { name: "Subaru WRX", type: "sedan", powertrain: "Gas", stats: { sales: 15218, price: 33690, horsepower: 271 } },
  { name: "Honda Prologue", type: "suv", powertrain: "Electric", stats: { sales: 15028, price: 41495, horsepower: 220 } },
  { name: "Kia EV9", type: "suv", powertrain: "Electric", stats: { sales: 14830, price: 54900, horsepower: 215 } },
  { name: "Cadillac CT5", type: "sedan", powertrain: "Gas", estimated: true, stats: { sales: 14574, price: 49000, horsepower: 237 } },
  { name: "Porsche 911", type: "coupe", powertrain: "Gas or Hybrid", estimated: true, stats: { sales: 14395, price: 128000, horsepower: 388 } },
  { name: "Cadillac Optiq", type: "suv", powertrain: "Electric", estimated: true, stats: { sales: 14218, price: 53000, horsepower: 300 } },
  { name: "Tesla Cybertruck", type: "truck", powertrain: "Electric", estimated: true, stats: { sales: 14161, price: 60000, horsepower: 600 } },
  { name: "Cadillac Lyriq", type: "suv", powertrain: "Electric", estimated: true, stats: { sales: 13683, price: 59000, horsepower: 365 } },
  { name: "Audi Q8", type: "suv", powertrain: "Gas", estimated: true, stats: { sales: 12759, price: 75000, horsepower: 335 } },
  { name: "Mazda CX-70", type: "suv", powertrain: "Gas or Hybrid", stats: { sales: 12067, price: 42750, horsepower: 280 } },
  { name: "Infiniti QX80", type: "suv", powertrain: "Gas", estimated: true, stats: { sales: 11891, price: 84000, horsepower: 450 } },
  { name: "Lexus RZ", type: "suv", powertrain: "Electric", stats: { sales: 11289, price: 46000, horsepower: 221 } },
  { name: "GMC Savana", type: "van", powertrain: "Gas", estimated: true, stats: { sales: 11204, price: 44000, horsepower: 401 } },
  { name: "Genesis G70", type: "sedan", powertrain: "Gas", stats: { sales: 10866, price: 43450, horsepower: 300 } },
  { name: "Dodge Charger", type: "coupe", powertrain: "Gas or Electric", estimated: true, stats: { sales: 10751, price: 50000, horsepower: 420 } },
  { name: "Chevrolet Bolt", type: "suv", powertrain: "Electric", estimated: true, stats: { sales: 9888, price: 29000, horsepower: 210 } },
  { name: "BMW 7 Series", type: "sedan", powertrain: "Gas or Hybrid", estimated: true, stats: { sales: 9436, price: 97000, horsepower: 375 } },
  { name: "Audi A3", type: "sedan", powertrain: "Gas", estimated: true, stats: { sales: 9399, price: 39000, horsepower: 201 } },
  { name: "Mazda MX-5 Miata", type: "coupe", powertrain: "Gas", stats: { sales: 8676, price: 31665, horsepower: 181 } },
  { name: "Toyota C-HR", type: "suv", powertrain: "Electric", stats: { sales: 8610, price: 38450, horsepower: 338 } },
  { name: "Lincoln Corsair / MKC", type: "suv", powertrain: "Gas or Hybrid", stats: { sales: 8414, price: 39985, horsepower: 250 } },
  { name: "Lexus UX", type: "suv", powertrain: "Hybrid", stats: { sales: 8320, price: 38525, horsepower: 196 } },
  { name: "Toyota Crown", type: "sedan", powertrain: "Hybrid", stats: { sales: 8019, price: 41440, horsepower: 236 } },
  { name: "Cadillac Vistiq", type: "suv", powertrain: "Electric", estimated: true, stats: { sales: 7932, price: 78000, horsepower: 615 } },
  { name: "BMW X2", type: "suv", powertrain: "Gas", estimated: true, stats: { sales: 7775, price: 44000, horsepower: 241 } },
  { name: "Kia EV6", type: "suv", powertrain: "Electric", stats: { sales: 7643, price: 42900, horsepower: 167 } },
  { name: "Audi A6", type: "sedan", powertrain: "Gas", estimated: true, stats: { sales: 7397, price: 66000, horsepower: 362 } },
  { name: "Toyota GR86", type: "coupe", powertrain: "Gas", stats: { sales: 6818, price: 32695, horsepower: 228 } },
  { name: "Hyundai IONIQ 9", type: "suv", powertrain: "Electric", stats: { sales: 6790, price: 58955, horsepower: 215 } },
  { name: "Lexus LX", type: "suv", powertrain: "Gas or Hybrid", stats: { sales: 6713, price: 106850, horsepower: 409 } },
  { name: "Volkswagen Golf GTI", type: "sedan", powertrain: "Gas", estimated: true, stats: { sales: 6706, price: 33000, horsepower: 241 } },
  { name: "Chevrolet Silverado EV", type: "truck", powertrain: "Electric", estimated: true, stats: { sales: 6511, price: 75000, horsepower: 510 } },
  { name: "Subaru Trailseeker", type: "suv", powertrain: "Electric", stats: { sales: 6328, price: 39995, horsepower: 375 } },
  { name: "GMC Hummer EV", type: "truck", powertrain: "Electric", estimated: true, stats: { sales: 6140, price: 97000, horsepower: 570 } },
  { name: "Subaru Solterra", type: "suv", powertrain: "Electric", stats: { sales: 5928, price: 38495, horsepower: 215 } },
  { name: "Cadillac Escalade IQ", type: "suv", powertrain: "Electric", estimated: true, stats: { sales: 5875, price: 127000, horsepower: 680 } },
  { name: "GMC Sierra EV", type: "truck", powertrain: "Electric", estimated: true, stats: { sales: 5751, price: 64000, horsepower: 510 } },
  { name: "Chevrolet Blazer EV", type: "suv", powertrain: "Electric", estimated: true, stats: { sales: 5411, price: 45000, horsepower: 220 } },
  { name: "Infiniti QX65", type: "suv", powertrain: "Gas", estimated: true, stats: { sales: 5171, price: 52000, horsepower: 268 } },
  { name: "Cadillac CT4", type: "sedan", powertrain: "Gas", estimated: true, stats: { sales: 4772, price: 35000, horsepower: 237 } },
  { name: "BMW iX", type: "suv", powertrain: "Electric", estimated: true, stats: { sales: 4358, price: 88000, horsepower: 402 } },
  { name: "Subaru Uncharted", type: "suv", powertrain: "Electric", stats: { sales: 3998, price: 36445, horsepower: 221 } },
  { name: "Cadillac XT6", type: "suv", powertrain: "Gas", estimated: true, stats: { sales: 3821, price: 49000, horsepower: 310 } },
  { name: "Honda Prelude", type: "coupe", powertrain: "Hybrid", stats: { sales: 3663, price: 38000, horsepower: 200 } },
  { name: "Kia Soul", type: "suv", powertrain: "Gas", stats: { sales: 3480, price: 20490, horsepower: 147 } },
  { name: "Genesis G80", type: "sedan", powertrain: "Gas", stats: { sales: 3233, price: 58890, horsepower: 300 } },
  { name: "Nissan Z", type: "coupe", powertrain: "Gas", estimated: true, stats: { sales: 3046, price: 43000, horsepower: 400 } },
  { name: "Nissan Leaf", type: "suv", powertrain: "Electric", estimated: true, stats: { sales: 2750, price: 30000, horsepower: 174 } },
  { name: "Subaru BRZ", type: "coupe", powertrain: "Gas", stats: { sales: 2623, price: 37055, horsepower: 228 } },
  { name: "Toyota Supra", type: "coupe", powertrain: "Gas", stats: { sales: 2459, price: 56250, horsepower: 382 } },
  { name: "BMW Z4", type: "coupe", powertrain: "Gas", estimated: true, stats: { sales: 2424, price: 54000, horsepower: 255 } },
  { name: "Kia EV3", type: "suv", powertrain: "Electric", stats: { sales: 2392, price: 35000, horsepower: 201 } },
  { name: "Subaru Legacy", type: "sedan", powertrain: "Gas", stats: { sales: 2210, price: 26810, horsepower: 182 } },
  { name: "Hyundai Ioniq 6", type: "sedan", powertrain: "Electric", stats: { sales: 1348, price: 39095, horsepower: 149 } },
  { name: "Genesis G90", type: "sedan", powertrain: "Gas", stats: { sales: 1219, price: 92700, horsepower: 375 } },
  { name: "Lexus LC", type: "coupe", powertrain: "Gas or Hybrid", stats: { sales: 1208, price: 101100, horsepower: 471 } },
  { name: "Acura TLX", type: "sedan", powertrain: "Gas", stats: { sales: 1104, price: 45400, horsepower: 272 } },
  { name: "Genesis GV60", type: "suv", powertrain: "Electric", stats: { sales: 1032, price: 52525, horsepower: 225 } },
  { name: "Toyota Mirai", type: "sedan", powertrain: "Electric", stats: { sales: 263, price: 51795, horsepower: 182 } },
  { name: "Lexus RC", type: "coupe", powertrain: "Gas", stats: { sales: 240, price: 46720, horsepower: 241 } },
  { name: "Lexus LS", type: "sedan", powertrain: "Gas", stats: { sales: 153, price: 81685, horsepower: 416 } },
  { name: "Acura ZDX", type: "suv", powertrain: "Electric", stats: { sales: 113, price: 64500, horsepower: 358 } },
  { name: "Toyota Venza", type: "suv", powertrain: "Hybrid", stats: { sales: 13, price: 35070, horsepower: 219 } }
];

const TYPE_LABELS = { sedan: "Sedan", suv: "SUV", truck: "Truck", van: "Van", coupe: "Coupe" };

/* ---------------------------------------------------------------------------
   3. CATEGORIES

   A category is one way to compare two cars. v1.0 only uses "sales".
   To add one later:
     1. Add the number to each car's stats, e.g. stats: { sales: 123, horsepower: 400 }
     2. Un-comment (or copy) a block below
     3. Change categoryKey to that name (a menu could set this in a future version)
   higherWins: true means the bigger number wins; false means the smaller wins
   (useful for "which costs less?").
--------------------------------------------------------------------------- */

const CATEGORIES = {
  sales: {
    title: "Top Seller",
    icon: "#1",
    blurb: "Which sold more in the US in 2026?",
    question: "Which sold more in the US in 2026?",
    hint: "Tap the car you think sold more",
    higherWins: true,
    verb: "outsold",
    format: function (n) { return n.toLocaleString("en-US") + " sold YTD"; },
    winEffect: "traffic"   // correct-answer animation for this mode
  },

  price: {
    title: "Higher Price",
    icon: "$",
    blurb: "Which costs more to start?",
    question: "Which has the higher starting price?",
    hint: "Tap the pricier car",
    higherWins: true,
    verb: "starts higher than",
    format: function (n) { return "$" + n.toLocaleString("en-US"); },
    winEffect: "shine"
  },

  horsepower: {
    title: "More Horsepower",
    icon: "HP",
    blurb: "Which has more base horsepower?",
    question: "Which has more base horsepower?",
    hint: "Tap the more powerful car",
    higherWins: true,
    verb: "out-powers",
    format: function (n) { return n + " hp"; },
    winEffect: "flames"
  }
};

// The order the modes appear on the home screen
const MODE_ORDER = ["sales", "price", "horsepower"];

// Which battle is being played — set when the player picks a mode
let categoryKey = "sales";

/* ---------------------------------------------------------------------------
   4. GAME STATE
   screen can be: "start", "question", "reveal" or "gameover"
--------------------------------------------------------------------------- */

const game = {
  screen: "start",
  streak: 0,
  best: loadBest("sales"),
  newBest: false,       // did this run beat the old best?
  carA: null,
  carB: null,
  picked: null,         // "A" or "B" — what the player tapped
  winner: null,         // "A" or "B" — the right answer
  revealStartTime: 0
};

// Each mode keeps its own best streak
function bestKey(mode) {
  return mode === "sales" ? SETTINGS.bestScoreKey : SETTINGS.bestScoreKey + "-" + mode;
}

function loadBest(mode) {
  try {
    return parseInt(localStorage.getItem(bestKey(mode)), 10) || 0;
  } catch (err) {
    return 0; // some private-browsing modes block storage; that's fine
  }
}

function saveBest(mode, value) {
  try {
    localStorage.setItem(bestKey(mode), String(value));
  } catch (err) {
    // ignore — the best score just won't be remembered
  }
}

/* ---------------------------------------------------------------------------
   5. RANDOM PAIR PICKER (the "shuffled deck")

   Think of every car as a playing card. We shuffle the deck and deal two
   cards per round. When the deck runs out we reshuffle — but the last few
   cars shown are held back so they can't appear again right away.
   Result: very random, but every car gets a turn before any car repeats much.
--------------------------------------------------------------------------- */

let deck = [];
let recentCars = [];

function shuffle(list) {
  // Fisher–Yates shuffle: a fair, standard way to mix a list randomly
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = copy[i];
    copy[i] = copy[j];
    copy[j] = temp;
  }
  return copy;
}

function carsForCategory() {
  // Only cars that actually have a number for the current category can play
  return VEHICLES.filter(function (car) {
    return typeof car.stats[categoryKey] === "number";
  });
}

function refillDeck() {
  const usable = carsForCategory();
  let fresh = usable.filter(function (car) { return recentCars.indexOf(car) === -1; });
  if (fresh.length < 2) fresh = usable; // tiny data set: allow everything
  deck = shuffle(fresh);
}

function rememberCar(car) {
  recentCars.push(car);
  if (recentCars.length > SETTINGS.recentMemory) recentCars.shift();
}

function pickPair() {
  for (let attempt = 0; attempt < 20; attempt++) {
    if (deck.length < 2) refillDeck();

    const first = deck.pop();
    // Find a partner with a DIFFERENT number (a tie would have no right answer)
    const partnerIndex = deck.findIndex(function (car) {
      return car.stats[categoryKey] !== first.stats[categoryKey];
    });
    if (partnerIndex === -1) { deck = []; continue; }

    const second = deck.splice(partnerIndex, 1)[0];
    rememberCar(first);
    rememberCar(second);

    // Randomly decide which one is on top/left
    return Math.random() < 0.5 ? [first, second] : [second, first];
  }
  throw new Error("PopuCar needs at least two cars with different numbers.");
}

/* ---------------------------------------------------------------------------
   6. SCREEN SIZE & LAYOUT
   W and H are the canvas size in CSS pixels. The layout object holds the
   rectangles (x, y, w, h) for every area of the screen.
--------------------------------------------------------------------------- */

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

let W = 0;
let H = 0;
const layout = {};

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  W = Math.max(1, Math.round(rect.width));
  H = Math.max(1, Math.round(rect.height));

  // Draw at the screen's true sharpness (retina screens have 2–3x pixels)
  const ratio = Math.min(window.devicePixelRatio || 1, 3);
  canvas.width = Math.round(W * ratio);
  canvas.height = Math.round(H * ratio);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

  computeLayout();
}

function computeLayout() {
  const contentW = Math.min(W, SETTINGS.maxContentWidth);
  const left = (W - contentW) / 2;
  const pad = Math.round(Math.max(10, Math.min(W, H) * 0.035));
  const headerH = Math.round(clamp(H * 0.13, 64, 110));
  const footerH = Math.round(clamp(H * 0.13, 72, 110));
  const top = headerH;
  const bottom = H - footerH;
  const areaH = bottom - top;
  const innerX = left + pad;
  const innerW = contentW - pad * 2;

  layout.pad = pad;
  layout.header = { x: left, y: 0, w: contentW, h: headerH };
  layout.portrait = H > W;

  if (layout.portrait) {
    // Phone held upright: car A on top, chart in the middle, car B below
    const middleH = Math.round(areaH * 0.3);
    const cardH = Math.round((areaH - middleH) / 2);
    layout.cardA  = { x: innerX, y: top, w: innerW, h: cardH };
    layout.middle = { x: innerX, y: top + cardH, w: innerW, h: middleH };
    layout.cardB  = { x: innerX, y: top + cardH + middleH, w: innerW, h: cardH };
  } else {
    // Wide screen: car A left, chart in the middle, car B right
    const middleW = Math.round(Math.min(innerW * 0.28, areaH));
    const cardW = Math.round((innerW - middleW) / 2);
    layout.cardA  = { x: innerX, y: top, w: cardW, h: areaH };
    layout.middle = { x: innerX + cardW, y: top, w: middleW, h: areaH };
    layout.cardB  = { x: innerX + cardW + middleW, y: top, w: cardW, h: areaH };
  }

  const buttonW = Math.min(innerW, 320);
  const buttonH = Math.min(56, footerH - pad * 2);
  layout.mainButton = {
    x: (W - buttonW) / 2,
    y: bottom + (footerH - buttonH) / 2,
    w: buttonW,
    h: buttonH
  };

  // "‹ Menu" link in the top-left corner during play
  layout.homeLink = { x: left, y: 0, w: Math.min(150, contentW * 0.4), h: headerH * 0.55 };

  // Game over: "Play again" + "Change mode" buttons (side by side if they fit)
  const twoW = Math.min(260, (innerW - pad) / 2);
  if (twoW >= 150) {
    const startX = (W - (twoW * 2 + pad)) / 2;
    layout.secondButton = { x: startX, y: layout.mainButton.y, w: twoW, h: buttonH };
    layout.replayButton = { x: startX + twoW + pad, y: layout.mainButton.y, w: twoW, h: buttonH };
    layout.gameOverBottom = layout.mainButton.y - pad;
  } else {
    layout.replayButton = layout.mainButton;
    layout.secondButton = { x: layout.mainButton.x, y: layout.mainButton.y - buttonH - pad * 0.7, w: buttonW, h: buttonH };
    layout.gameOverBottom = layout.secondButton.y - pad;
  }

  // Home screen: title area + one tile per game mode
  const homeW = Math.min(innerW, 900);
  const homeX = (W - homeW) / 2;
  const tileGap = Math.round(pad * 0.7);
  const count = MODE_ORDER.length;
  layout.modeTiles = [];
  if (layout.portrait) {
    layout.homeTitle = { x: homeX, y: pad, w: homeW, h: H * 0.2 };
    layout.homeTagY = H * 0.2 + pad * 1.4;
    layout.homeLabelY = H * 0.33;
    const tileH = Math.round(clamp(H * 0.12, 64, 104));
    const tileW = Math.min(homeW, 520);
    let y = H * 0.33 + pad * 1.5;
    for (let i = 0; i < count; i++) {
      layout.modeTiles.push({ x: (W - tileW) / 2, y: y, w: tileW, h: tileH });
      y += tileH + tileGap;
    }
  } else {
    layout.homeTitle = { x: homeX, y: pad * 0.5, w: homeW, h: H * 0.22 };
    layout.homeTagY = H * 0.22 + pad * 1.8;
    layout.homeLabelY = H * 0.4;
    const tileW = Math.round((homeW - tileGap * (count - 1)) / count);
    const tileH = Math.round(clamp(H * 0.4, 90, 220));
    for (let i = 0; i < count; i++) {
      layout.modeTiles.push({ x: homeX + i * (tileW + tileGap), y: H * 0.4 + pad * 1.3, w: tileW, h: tileH });
    }
  }
}

/* ---------------------------------------------------------------------------
   7. DRAWING HELPERS
--------------------------------------------------------------------------- */

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3); // starts fast, ends gently
}

function isInside(point, rect) {
  return point.x >= rect.x && point.x <= rect.x + rect.w &&
         point.y >= rect.y && point.y <= rect.y + rect.h;
}

function setFont(size, weight) {
  ctx.font = weight + " " + size + "px system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
}

// Draws text centered on (x, y). If maxWidth is given, the text shrinks to fit.
function drawText(text, x, y, size, color, options) {
  const opts = options || {};
  const weight = opts.weight || "600";
  let fontSize = Math.round(size);
  setFont(fontSize, weight);
  if (opts.maxWidth) {
    while (fontSize > 10 && ctx.measureText(text).width > opts.maxWidth) {
      fontSize -= 1;
      setFont(fontSize, weight);
    }
  }
  ctx.fillStyle = color;
  ctx.textAlign = opts.align || "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, y);
}

function roundRectPath(x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

// Shrinks a drawing slightly while a finger/mouse is pressing it
function applyPressEffect(id, rect) {
  if (pressedId === id) {
    const cx = rect.x + rect.w / 2;
    const cy = rect.y + rect.h / 2;
    ctx.translate(cx, cy);
    ctx.scale(0.97, 0.97);
    ctx.translate(-cx, -cy);
  }
}

function drawButton(id, rect, label, enabled) {
  ctx.save();
  if (enabled) applyPressEffect(id, rect);
  roundRectPath(rect.x, rect.y, rect.w, rect.h, rect.h / 2);
  ctx.fillStyle = enabled ? COLORS.button : COLORS.disabled;
  ctx.fill();
  drawText(label, rect.x + rect.w / 2, rect.y + rect.h / 2, rect.h * 0.36,
           enabled ? COLORS.buttonText : COLORS.muted, { weight: "700", maxWidth: rect.w - 24 });
  ctx.restore();
}

function drawChip(text, x, y, color) {
  setFont(12, "800");
  const w = ctx.measureText(text).width + 18;
  roundRectPath(x, y, w, 22, 11);
  ctx.fillStyle = color;
  ctx.fill();
  drawText(text, x + w / 2, y + 11.5, 12, COLORS.buttonText, { weight: "800" });
}

/* ---------------------------------------------------------------------------
   8. CAR STENCIL DRAWINGS

   Each shape is drawn on an imaginary 100 x 46 grid, then scaled to fit.
   body    = outline points of the car (front of the car is on the right)
   windows = shapes "cut out" of the body
   wheels  = x positions of the two wheel centers
--------------------------------------------------------------------------- */

const STENCILS = {
  sedan: {
    body: [[4, 38], [4, 29], [18, 25], [31, 13], [63, 13], [77, 24], [94, 27], [96, 38]],
    windows: [
      [[33, 16], [47, 16], [47, 24], [23, 24]],
      [[50, 16], [62, 16], [72, 24], [50, 24]]
    ],
    wheels: [24, 77], wheelRadius: 8
  },
  suv: {
    body: [[4, 38], [4, 15], [9, 8], [66, 8], [80, 20], [95, 23], [96, 38]],
    windows: [
      [[10, 11], [28, 11], [28, 20], [8, 20]],
      [[31, 11], [48, 11], [48, 20], [31, 20]],
      [[51, 11], [65, 11], [74, 20], [51, 20]]
    ],
    wheels: [23, 78], wheelRadius: 9
  },
  truck: {
    body: [[3, 38], [3, 21], [44, 21], [47, 7], [69, 7], [80, 20], [96, 23], [97, 38]],
    windows: [
      [[50, 10], [67, 10], [75, 20], [49, 20]]
    ],
    wheels: [20, 80], wheelRadius: 9
  },
  van: {
    body: [[3, 38], [3, 12], [7, 6], [62, 6], [82, 20], [96, 24], [97, 38]],
    windows: [
      [[8, 10], [24, 10], [24, 19], [6, 19]],
      [[27, 10], [43, 10], [43, 19], [27, 19]],
      [[46, 10], [61, 10], [73, 19], [46, 19]]
    ],
    wheels: [20, 80], wheelRadius: 8.5
  },
  coupe: {
    body: [[4, 38], [4, 30], [13, 27], [37, 14], [57, 14], [77, 26], [95, 29], [96, 38]],
    windows: [
      [[39, 17], [56, 17], [70, 25], [26, 25]]
    ],
    wheels: [23, 78], wheelRadius: 8
  }
};

function fillShape(points) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

function fillCircle(x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

// Draws a car silhouette centered at (cx, cy), "width" pixels wide.
// color = the car color, cutColor = the color behind it (used for windows).
// flip = true makes the car face left.
function drawStencil(type, cx, cy, width, color, cutColor, flip) {
  const s = STENCILS[type] || STENCILS.sedan;
  const scale = width / 100;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(flip ? -scale : scale, scale);
  ctx.translate(-50, -23);

  // Soft shadow on the ground
  ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
  ctx.beginPath();
  ctx.ellipse(50, 46, 48, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Body
  ctx.fillStyle = color;
  fillShape(s.body);

  // Windows (cut-outs)
  ctx.fillStyle = cutColor;
  s.windows.forEach(fillShape);

  // Wheel arches, tyres, hubcaps
  s.wheels.forEach(function (x) {
    ctx.fillStyle = cutColor;
    fillCircle(x, 38, s.wheelRadius + 2.5);
    ctx.fillStyle = color;
    fillCircle(x, 38, s.wheelRadius);
    ctx.fillStyle = cutColor;
    fillCircle(x, 38, s.wheelRadius * 0.38);
  });

  ctx.restore();
}

// Loads an image once and returns it when ready (or null if missing / still loading)
const imageCache = {};
function getImage(path) {
  if (!path) return null;
  if (!imageCache[path]) {
    const img = new Image();
    img.src = path;
    imageCache[path] = img;
  }
  const img = imageCache[path];
  return (img.complete && img.naturalWidth > 0) ? img : null;
}

// Future versions: if a car has an "image" path, show the photo instead.
function getCarImage(car) {
  return getImage(car.image);
}

// Draws an image so it fills a box without stretching (edges may be cropped)
function drawImageCover(img, x, y, w, h) {
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const dw = img.naturalWidth * scale;
  const dh = img.naturalHeight * scale;
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
}

// Draws an image as large as possible inside a box without cropping
function drawImageContain(img, x, y, w, h) {
  const scale = Math.min(w / img.naturalWidth, h / img.naturalHeight);
  const dw = img.naturalWidth * scale;
  const dh = img.naturalHeight * scale;
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
}

function drawBackground() {
  ctx.fillStyle = COLORS.background;
  ctx.fillRect(0, 0, W, H);
  const path = layout.portrait ? ASSETS.backgroundPortrait : ASSETS.backgroundLandscape;
  const img = getImage(path) || getImage(layout.portrait ? ASSETS.backgroundLandscape : ASSETS.backgroundPortrait);
  if (img) {
    drawImageCover(img, 0, 0, W, H);
    ctx.globalAlpha = game.screen === "start" ? ASSETS.homeDim : ASSETS.playDim;
    ctx.fillStyle = COLORS.background;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;
  }
}

/* ---------------------------------------------------------------------------
   8b. CAR REACTIONS — exhaust flames (correct) and sputter-and-stall (wrong)

   Everything here is worked out from "t", the milliseconds since the answer
   was revealed, so there's nothing to keep track of between frames.
   "s" is the car's drawing scale and "flip" means the car faces left.
--------------------------------------------------------------------------- */

// Players who turn on "reduce motion" in their device settings get no shaking
const REDUCED_MOTION = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

// A fixed pseudo-random number between 0 and 1 for particle number i
function seeded(i) {
  const x = Math.sin(i * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

// Blends two "#rrggbb" colors; f = 0 gives a, f = 1 gives b
function mixColor(a, b, f) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = function (shift) {
    return Math.round(((pa >> shift) & 255) * (1 - f) + ((pb >> shift) & 255) * f);
  };
  return "rgb(" + ch(16) + "," + ch(8) + "," + ch(0) + ")";
}

// Where the exhaust pipe is: the bottom of the car's back bumper
function exhaustPoint(carX, carY, s, flip) {
  const back = flip ? 1 : -1;               // direction pointing out the back of the car
  return { x: carX + back * 48 * s, y: carY + 12 * s, back: back };
}

// How the car itself moves: a quick lurch forward, or jolts that end in a stall
function carMotion(effect, t, s, flip) {
  const forward = flip ? -1 : 1;
  const result = { dx: 0, dy: 0, color: COLORS.text };
  if (!effect) return result;

  if (effect === "flames" && t < SETTINGS.flameDuration && !REDUCED_MOTION) {
    result.dx = forward * 5 * s * Math.sin(Math.PI * Math.min(1, t / 260));   // lurch and settle
    result.dy = Math.sin(t / 16) * 0.7 * s * (1 - t / SETTINGS.flameDuration); // engine rumble
  }

  if (effect === "shine" && t < 650) {
    result.color = mixColor(COLORS.text, "#ffd54a", 0.45 * Math.sin(Math.PI * t / 650)); // brief gold glow
  }

  if (effect === "sputter") {
    if (!REDUCED_MOTION) {
      // A jolt each time the engine coughs (the coughs get further apart)
      SPUTTER_TIMES.forEach(function (born, i) {
        const since = t - born;
        if (since >= 0 && since < 250) {
          const strength = 1 - i / SPUTTER_TIMES.length;
          result.dy -= 3 * s * strength * Math.exp(-since / 70);
          result.dx += forward * 1.5 * s * strength * Math.exp(-since / 70);
        }
      });
    }
    // After the last cough the car sags a little and fades to grey: stalled
    const stall = clamp((t - 900) / 500, 0, 1);
    if (!REDUCED_MOTION) result.dy += 1.5 * s * stall;
    result.color = mixColor(COLORS.text, "#6b7385", stall);
  }
  return result;
}

const SPUTTER_TIMES = [0, 200, 420, 700, 1050]; // when each smoke puff happens (ms)

function drawExhaustEffect(effect, t, carX, carY, s, flip) {
  const pipe = exhaustPoint(carX, carY, s, flip);
  if (effect === "flames") drawFlames(t, pipe, s);
  else drawSputter(t, pipe, s);
  drawReactionWord(effect, t, carX, carY - 27 * s, s);
}

// "VROOM!" or "sputter…" floating just above the car's roof
function drawReactionWord(effect, t, x, y, s) {
  let word, color, alpha;
  if (effect === "flames") {
    if (t > 850) return;
    word = "VROOM!";
    color = COLORS.carB;
    alpha = t < 100 ? t / 100 : 1 - (t - 100) / 750;
  } else {
    if (t < 150 || t > 1500) return;
    word = t < 700 ? "sputter…" : "sputter… sputter…";
    color = COLORS.muted;
    alpha = Math.min(1, (t - 150) / 200) * (1 - Math.max(0, (t - 1100) / 400));
  }
  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);
  drawText(word, x, y - t * 0.006 * s, clamp(7 * s, 12, 22), color, { weight: "italic 900" });
  ctx.restore();
}

// Correct answer: a short burst of flames shooting out the back
function drawFlames(t, pipe, s) {
  if (t > SETTINGS.flameDuration) return;
  ctx.save();
  ctx.globalCompositeOperation = "lighter"; // overlapping flames glow brighter

  // Bright flash at the pipe right at the start
  const flash = 1 - t / 200;
  if (flash > 0) {
    ctx.globalAlpha = flash;
    ctx.fillStyle = "#fff3b0";
    ctx.beginPath();
    ctx.ellipse(pipe.x + pipe.back * 8 * s, pipe.y, 13 * s, 5.5 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Flame particles: born one after another, each flying back and fading out
  const count = 40;
  for (let i = 0; i < count; i++) {
    const born = (i / count) * SETTINGS.flameDuration * 0.6;
    const age = (t - born) / 360;
    if (age < 0 || age > 1) continue;
    const reach = (34 + 20 * seeded(i)) * s;
    const x = pipe.x + pipe.back * reach * age;
    const y = pipe.y + (seeded(i + 99) - 0.5) * 7 * s * age - 2 * s * age;
    ctx.globalAlpha = 1 - age;
    ctx.fillStyle = age < 0.3 ? "#fff3b0" : age < 0.6 ? "#ffb547" : "#ff5d3a";
    fillCircle(x, y, Math.max(0.5, (6 - 4.2 * age) * s));
  }
  ctx.restore();
}

// Wrong answer: grey smoke puffs that get further apart, then nothing
function drawSputter(t, pipe, s) {
  ctx.save();
  SPUTTER_TIMES.forEach(function (born, i) {
    const age = (t - born) / 750;
    if (age < 0 || age > 1) return;
    const size = 1 - i / (SPUTTER_TIMES.length + 1); // later puffs are weaker
    const x = pipe.x + pipe.back * (8 + 22 * age) * s;
    const y = pipe.y - 16 * age * s;
    ctx.globalAlpha = (1 - age) * 0.75;
    ctx.fillStyle = i % 2 ? "#5a6172" : "#8d97ab";
    fillCircle(x, y, (3.5 + 9 * age) * s * size);
    fillCircle(x + pipe.back * 4 * s, y - 3 * s, (2 + 6 * age) * s * size);
  });
  ctx.restore();
}

// Top Seller correct pick: copies of the same car pop up in lanes and race off
// ("so many of these are on the road!")
function drawTraffic(t, type, carX, carY, artW, flip) {
  if (t > SETTINGS.trafficDuration) return;
  const s = artW / 100;
  const forward = flip ? -1 : 1;
  const lanes = [-25 * s, 25 * s];          // one lane above the car, one below
  const count = 6;
  const accent = flip ? COLORS.carB : COLORS.carA;

  for (let i = 0; i < count; i++) {
    const born = i * 45;                     // pop in one after another
    const leave = 260 + i * 35;              // then each one speeds off
    if (t < born) continue;
    const popIn = Math.min(1, (t - born) / 120);
    const startX = carX + (seeded(i + 7) - 0.55) * artW * 1.1;
    const drive = Math.max(0, t - leave) / 420;
    const x = startX + forward * 110 * s * drive * drive; // speeds up as it goes
    const y = carY + lanes[i % 2] + (seeded(i + 31) - 0.5) * 4 * s;
    const fade = t > SETTINGS.trafficDuration - 150 ? (SETTINGS.trafficDuration - t) / 150 : 1;

    ctx.save();
    ctx.globalAlpha = 0.9 * popIn * fade;
    drawStencil(type, x, y, artW * 0.34 * (0.6 + 0.4 * popIn), accent, COLORS.card, flip);
    // Speed lines once it's moving
    if (drive > 0.05) {
      ctx.strokeStyle = accent;
      ctx.lineWidth = Math.max(1, 1.2 * s);
      ctx.globalAlpha *= 0.6;
      for (let k = -1; k <= 1; k++) {
        const tail = x - forward * 19 * s;
        ctx.beginPath();
        ctx.moveTo(tail, y + k * 3 * s);
        ctx.lineTo(tail - forward * Math.min(28, 40 * drive) * s, y + k * 3 * s);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
}

// Higher Price correct pick: a glossy shine sweeps across the car, and dollar signs pop out
function drawShine(t, type, carX, carY, artW, flip, isStencil) {
  if (t > SETTINGS.shineDuration) return;
  const s = artW / 100;

  // 1. The shine: a bright diagonal band sliding across, only inside the car's shape
  const sweep = clamp(t / 550, 0, 1);
  if (isStencil && sweep < 1) {
    const st = STENCILS[type] || STENCILS.sedan;
    ctx.save();
    ctx.translate(carX, carY);
    ctx.scale(flip ? -s : s, s);
    ctx.translate(-50, -23);
    ctx.beginPath();
    ctx.moveTo(st.body[0][0], st.body[0][1]);
    for (let i = 1; i < st.body.length; i++) ctx.lineTo(st.body[i][0], st.body[i][1]);
    ctx.closePath();
    ctx.clip();
    const bandX = -40 + 180 * sweep;
    const g = ctx.createLinearGradient(bandX - 18, 0, bandX + 18, 0);
    g.addColorStop(0, "rgba(255, 215, 90, 0)");
    g.addColorStop(0.5, "rgba(255, 236, 160, 0.95)");
    g.addColorStop(1, "rgba(255, 215, 90, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();                          // slanted band
    ctx.moveTo(bandX - 10, 0);
    ctx.lineTo(bandX + 26, 0);
    ctx.lineTo(bandX + 6, 50);
    ctx.lineTo(bandX - 30, 50);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // 2. Little four-point sparkles twinkling on the car
  for (let i = 0; i < 4; i++) {
    const born = 120 + i * 110;
    const age = (t - born) / 320;
    if (age < 0 || age > 1) continue;
    const x = carX + (seeded(i + 3) - 0.5) * artW * 0.8;
    const y = carY + (seeded(i + 11) - 0.7) * 30 * s;
    const size = Math.sin(Math.PI * age) * 6 * s;
    ctx.save();
    ctx.globalAlpha = Math.sin(Math.PI * age);
    ctx.fillStyle = "#fff3b0";
    ctx.beginPath();
    ctx.moveTo(x, y - size);
    ctx.quadraticCurveTo(x, y, x + size, y);
    ctx.quadraticCurveTo(x, y, x, y + size);
    ctx.quadraticCurveTo(x, y, x - size, y);
    ctx.quadraticCurveTo(x, y, x, y - size);
    ctx.fill();
    ctx.restore();
  }

  // 3. Dollar signs popping up and floating away
  for (let i = 0; i < 7; i++) {
    const born = 60 + i * 70;
    const age = (t - born) / 650;
    if (age < 0 || age > 1) continue;
    const drift = (seeded(i + 50) - 0.5) * 70 * s;
    const x = carX + (seeded(i + 20) - 0.5) * artW * 0.6 + drift * age;
    const y = carY - 6 * s - 34 * s * age;
    const pop = Math.min(1, age * 5);             // quick grow-in
    ctx.save();
    ctx.globalAlpha = 1 - age * age;
    drawText("$", x, y, clamp((6 + 4 * seeded(i)) * s * pop, 4, 30), i % 2 ? COLORS.correct : "#ffd54a",
             { weight: "900" });
    ctx.restore();
  }
}

/* ---------------------------------------------------------------------------
   9. SCREENS
--------------------------------------------------------------------------- */

function revealProgress() {
  return clamp((performance.now() - game.revealStartTime) / SETTINGS.pieDuration, 0, 1);
}

function revealDone() {
  return revealProgress() >= 1;
}

// ----- Home screen: title + game mode selection -----
function drawStartScreen() {
  const cx = W / 2;
  const small = Math.min(W, H);
  const t = layout.homeTitle;

  // Title: your logo image if present, otherwise text with two little cars
  const logo = getImage(ASSETS.logo);
  if (logo) {
    drawImageContain(logo, t.x, t.y, t.w, t.h);
  } else {
    const titleSize = clamp(t.h * 0.42, 34, 84);
    drawText(SETTINGS.title, cx, t.y + t.h * 0.42, titleSize, COLORS.text, { weight: "800", maxWidth: t.w });
    const artW = clamp(titleSize * 1.1, 40, 90);
    drawStencil("sedan", cx - artW * 0.6, t.y + t.h * 0.88, artW, COLORS.carA, COLORS.background, false);
    drawStencil("truck", cx + artW * 0.6, t.y + t.h * 0.88, artW, COLORS.carB, COLORS.background, true);
  }

  drawText("Two cars. One right answer. How long can your streak last?", cx, layout.homeTagY,
           clamp(small * 0.038, 13, 20), COLORS.muted, { maxWidth: W - 40 });
  drawText("CHOOSE A MODE", cx, layout.homeLabelY, clamp(small * 0.032, 11, 15), COLORS.text, { weight: "800" });

  MODE_ORDER.forEach(function (mode, i) {
    drawModeTile(mode, layout.modeTiles[i]);
  });

  if (DATA_IS_PLACEHOLDER) {
    drawText("Sample numbers for testing — not real 2026 data", cx, H - 30, 12, COLORS.wrong, { maxWidth: W - 40 });
  } else {
    drawText("2026 US data · some figures are estimates", cx, H - 14, 11, COLORS.muted, { maxWidth: W - 80 });
  }
  drawText("v" + SETTINGS.version, W - 12, H - 14, 10, COLORS.muted, { align: "right" });
}

// One mode button: icon, name, short description and that mode's best streak
function drawModeTile(mode, r) {
  const id = "mode-" + mode;
  const cat = CATEGORIES[mode];
  const accent = [COLORS.carA, COLORS.carB, COLORS.correct][MODE_ORDER.indexOf(mode) % 3];
  const best = loadBest(mode);

  ctx.save();
  applyPressEffect(id, r);
  roundRectPath(r.x, r.y, r.w, r.h, 18);
  ctx.fillStyle = COLORS.card;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = accent;
  ctx.stroke();

  const wide = r.w > r.h * 2.2; // phones: icon on the left; desktop: icon on top
  if (wide) {
    const iconR = r.h * 0.3;
    const iconX = r.x + 16 + iconR;
    const cy = r.y + r.h / 2;
    ctx.fillStyle = accent;
    fillCircle(iconX, cy, iconR);
    drawText(cat.icon, iconX, cy, iconR * 0.8, COLORS.buttonText, { weight: "800", maxWidth: iconR * 1.6 });
    const textX = iconX + iconR + 14;
    const textW = r.x + r.w - textX - 78;
    drawText(cat.title, textX, cy - r.h * 0.15, clamp(r.h * 0.24, 15, 22), COLORS.text,
             { align: "left", weight: "800", maxWidth: textW });
    drawText(cat.blurb, textX, cy + r.h * 0.17, clamp(r.h * 0.17, 11, 15), COLORS.muted,
             { align: "left", maxWidth: textW });
    drawText("STREAK", r.x + r.w - 38, cy - r.h * 0.24, 9, COLORS.muted, { weight: "700" });
    drawText("TO BEAT", r.x + r.w - 38, cy - r.h * 0.1, 9, COLORS.muted, { weight: "700" });
    drawText(String(best), r.x + r.w - 38, cy + r.h * 0.17, clamp(r.h * 0.28, 16, 26), accent, { weight: "800" });
  } else {
    const cx = r.x + r.w / 2;
    const iconR = clamp(r.h * 0.15, 16, 30);
    ctx.fillStyle = accent;
    fillCircle(cx, r.y + r.h * 0.24, iconR);
    drawText(cat.icon, cx, r.y + r.h * 0.24, iconR * 0.8, COLORS.buttonText, { weight: "800", maxWidth: iconR * 1.6 });
    drawText(cat.title, cx, r.y + r.h * 0.52, clamp(r.h * 0.12, 15, 24), COLORS.text,
             { weight: "800", maxWidth: r.w - 20 });
    drawText(cat.blurb, cx, r.y + r.h * 0.68, clamp(r.h * 0.08, 11, 15), COLORS.muted, { maxWidth: r.w - 20 });
    drawText("Streak to beat: " + best, cx, r.y + r.h * 0.85, clamp(r.h * 0.08, 11, 15), accent, { weight: "700" });
  }
  ctx.restore();
}

// ----- Header used on question + reveal screens -----
function drawHeader(message, messageColor) {
  const hd = layout.header;
  const pad = layout.pad;
  const size = clamp(hd.h * 0.2, 13, 18);

  drawText("‹ Menu", hd.x + pad, hd.h * 0.3, size + 1, pressedId === "home" ? COLORS.muted : COLORS.text,
           { align: "left", weight: "800" });
  drawText("Streak " + game.streak + "  ·  Best " + game.best, hd.x + hd.w - pad, hd.h * 0.3,
           size, COLORS.muted, { align: "right" });
  drawText(message, W / 2, hd.h * 0.72, clamp(hd.h * 0.24, 15, 26), messageColor,
           { weight: "700", maxWidth: hd.w - pad * 2 });
}

// ----- One car card (also the tap target during the question) -----
function drawCard(car, rect, side) {
  const id = side === "A" ? "cardA" : "cardB";
  const accent = side === "A" ? COLORS.carA : COLORS.carB;
  const revealing = game.screen === "reveal";
  const gap = layout.pad * 0.5;
  const r = { x: rect.x + gap, y: rect.y + gap, w: rect.w - gap * 2, h: rect.h - gap * 2 };

  ctx.save();
  if (!revealing) applyPressEffect(id, r);

  // Card background
  roundRectPath(r.x, r.y, r.w, r.h, 18);
  ctx.fillStyle = COLORS.card;
  ctx.fill();

  // Card border: green for the winner, red for a wrong pick
  let borderColor = accent;
  let borderWidth = 2;
  ctx.globalAlpha = 0.6;
  if (revealing && side === game.winner) { borderColor = COLORS.correct; borderWidth = 4; ctx.globalAlpha = 1; }
  if (revealing && side === game.picked && side !== game.winner) { borderColor = COLORS.wrong; borderWidth = 4; ctx.globalAlpha = 1; }
  ctx.lineWidth = borderWidth;
  ctx.strokeStyle = borderColor;
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Picture (stencil for now, photo in the future)
  const artAreaH = r.h * 0.55;
  const artW = Math.min(r.w * 0.62, (artAreaH * 0.85) / 0.46);
  const artY = r.y + r.h * 0.36;
  const flip = side === "B";

  // Fun reaction on the car the player picked: flames if right, sputter if wrong
  let effect = null;
  if (revealing && side === game.picked) {
    effect = game.picked === game.winner ? (CATEGORIES[categoryKey].winEffect || "flames") : "sputter";
  }
  const motion = carMotion(effect, performance.now() - game.revealStartTime, artW / 100, flip);
  const carX = r.x + r.w / 2 + motion.dx;
  const carY = artY + motion.dy;

  ctx.save();
  roundRectPath(r.x, r.y, r.w, r.h, 18);
  ctx.clip(); // keep flames and smoke inside the card
  const photo = getCarImage(car);
  if (photo) {
    const ph = artW * (photo.naturalHeight / photo.naturalWidth);
    ctx.drawImage(photo, carX - artW / 2, carY - ph / 2, artW, ph);
  } else {
    drawStencil(car.type, carX, carY, artW, motion.color, COLORS.card, flip);
  }
  const sinceReveal = performance.now() - game.revealStartTime;
  if (effect === "traffic") drawTraffic(sinceReveal, car.type, carX, carY, artW, flip);
  else if (effect === "shine") drawShine(sinceReveal, car.type, carX, carY, artW, flip, !photo);
  else if (effect) drawExhaustEffect(effect, sinceReveal, carX, carY, artW / 100, flip);
  ctx.restore();

  // Name
  const nameSize = clamp(r.h * 0.11, 16, 28);
  drawText(car.name, r.x + r.w / 2, r.y + r.h * 0.72, nameSize, COLORS.text,
           { weight: "700", maxWidth: r.w * 0.9 });

  // Second line: type during the question, animated number during the reveal
  const lineY = r.y + r.h * 0.86;
  const lineSize = clamp(r.h * 0.075, 12, 18);
  let line = (TYPE_LABELS[car.type] || car.type) + (car.powertrain ? " · " + car.powertrain : "");
  if (revealing) {
    const value = car.stats[categoryKey];
    line = CATEGORIES[categoryKey].format(Math.round(value * easeOutCubic(revealProgress())));
    if (categoryKey === "sales" && car.estimated) line = "≈ " + line + " (est.)";
  }
  setFont(lineSize, "600");
  const lineW = ctx.measureText(line).width;
  ctx.fillStyle = accent; // color dot that matches this car's pie slice
  fillCircle(r.x + r.w / 2 - lineW / 2 - 10, lineY, 5);
  drawText(line, r.x + r.w / 2 + 4, lineY, lineSize, revealing ? accent : COLORS.muted,
           { weight: revealing ? "700" : "600", maxWidth: r.w * 0.8 });

  if (revealing && side === game.winner) {
    drawChip("WINNER", r.x + 12, r.y + 12, COLORS.correct);
  } else if (revealing && side === game.picked) {
    drawChip("YOUR PICK", r.x + 12, r.y + 12, COLORS.wrong);
  }

  ctx.restore();
}

// ----- "VS" badge between the cards -----
function drawVs() {
  const m = layout.middle;
  const radius = clamp(Math.min(m.w, m.h) * 0.22, 22, 44);
  ctx.fillStyle = COLORS.card;
  fillCircle(m.x + m.w / 2, m.y + m.h / 2, radius);
  ctx.lineWidth = 2;
  ctx.strokeStyle = COLORS.muted;
  ctx.stroke();
  drawText("VS", m.x + m.w / 2, m.y + m.h / 2, radius * 0.7, COLORS.text, { weight: "800" });
}

// ----- Animated donut (pie) chart of the two numbers -----
function drawDonut(progress) {
  const m = layout.middle;
  const cx = m.x + m.w / 2;
  const cy = m.y + m.h / 2;
  const radius = Math.min(m.w, m.h) * 0.36;
  const thickness = radius * 0.38;

  const a = game.carA.stats[categoryKey];
  const b = game.carB.stats[categoryKey];
  const shareA = a / (a + b);
  const start = -Math.PI / 2;                 // 12 o'clock
  const sweep = Math.PI * 2 * progress;       // how much of the circle is drawn so far
  const splitAngle = Math.PI * 2 * shareA;

  ctx.lineWidth = thickness;
  ctx.lineCap = "butt";

  // Empty ring underneath
  ctx.strokeStyle = COLORS.card;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();

  // Car A slice
  const endA = start + Math.min(sweep, splitAngle);
  if (endA > start) {
    ctx.strokeStyle = COLORS.carA;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, start, endA);
    ctx.stroke();
  }

  // Car B slice
  if (sweep > splitAngle) {
    ctx.strokeStyle = COLORS.carB;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, start + splitAngle, start + sweep);
    ctx.stroke();
  }

  // Winner's share in the middle
  const winnerShare = game.winner === "A" ? shareA : 1 - shareA;
  const winnerColor = game.winner === "A" ? COLORS.carA : COLORS.carB;
  drawText(Math.round(winnerShare * 100 * progress) + "%", cx, cy - radius * 0.08,
           radius * 0.42, winnerColor, { weight: "800" });
  drawText("winner's share", cx, cy + radius * 0.3, Math.max(9, radius * 0.15), COLORS.muted,
           { maxWidth: radius * 1.2 });
}

// ----- Question + reveal screens (same layout) -----
function drawPlayScreen() {
  const category = CATEGORIES[categoryKey];
  const revealing = game.screen === "reveal";
  const gotItRight = game.picked === game.winner;

  let message = category.question;
  let messageColor = COLORS.text;
  if (revealing) {
    message = gotItRight ? "Correct! Streak +1" : "Not quite — streak over";
    messageColor = gotItRight ? COLORS.correct : COLORS.wrong;
  }
  drawHeader(message, messageColor);

  drawCard(game.carA, layout.cardA, "A");
  drawCard(game.carB, layout.cardB, "B");

  if (revealing) {
    drawDonut(easeOutCubic(revealProgress()));
    drawButton("next", layout.mainButton, gotItRight ? "Next matchup" : "See results", revealDone());
  } else {
    drawVs();
    const b = layout.mainButton;
    drawText(category.hint, W / 2, b.y + b.h / 2, clamp(H * 0.022, 13, 17), COLORS.muted,
             { maxWidth: W - 40 });
  }
}

// ----- Game over / restart screen -----
function drawGameOverScreen() {
  const cx = W / 2;
  const small = Math.min(W, H);
  const area = layout.gameOverBottom; // text goes above the buttons
  const winnerCar = game.winner === "A" ? game.carA : game.carB;
  const loserCar = game.winner === "A" ? game.carB : game.carA;

  drawText("Streak over!", cx, area * 0.14, clamp(small * 0.09, 26, 56), COLORS.text, { weight: "800" });
  drawText(CATEGORIES[categoryKey].title + " mode", cx, area * 0.25, clamp(small * 0.035, 12, 16), COLORS.muted,
           { weight: "700" });
  drawText(winnerCar.name + " " + CATEGORIES[categoryKey].verb + " " + loserCar.name,
           cx, area * 0.34, clamp(small * 0.04, 13, 20), COLORS.text, { maxWidth: W - 40 });

  drawText("FINAL STREAK", cx, area * 0.48, clamp(small * 0.035, 12, 16), COLORS.muted, { weight: "700" });
  drawText(String(game.streak), cx, area * 0.66, clamp(Math.min(small * 0.25, area * 0.28), 48, 150), COLORS.carA,
           { weight: "800" });

  if (game.newBest && game.streak > 0) {
    drawText("New best streak!", cx, area * 0.88, clamp(small * 0.045, 15, 22), COLORS.correct, { weight: "800" });
  } else {
    drawText("Best: " + game.best, cx, area * 0.88, clamp(small * 0.045, 15, 22), COLORS.muted);
  }

  drawSecondaryButton("home", layout.secondButton, "Change mode");
  drawButton("restart", layout.replayButton, "Play again", true);
}

// An outlined button for less important actions
function drawSecondaryButton(id, rect, label) {
  ctx.save();
  applyPressEffect(id, rect);
  roundRectPath(rect.x, rect.y, rect.w, rect.h, rect.h / 2);
  ctx.lineWidth = 2;
  ctx.strokeStyle = COLORS.muted;
  ctx.stroke();
  drawText(label, rect.x + rect.w / 2, rect.y + rect.h / 2, rect.h * 0.34, COLORS.text,
           { weight: "700", maxWidth: rect.w - 24 });
  ctx.restore();
}

/* ---------------------------------------------------------------------------
   10. INPUT — touch, pointer (pen), mouse and keyboard

   A tap only counts if the finger goes DOWN and comes UP on the same button.
   That way, sliding a finger off a button cancels the tap.
--------------------------------------------------------------------------- */

let pressedId = null;

function getActiveButtons() {
  if (game.screen === "start") {
    return MODE_ORDER.map(function (mode, i) { return { id: "mode-" + mode, rect: layout.modeTiles[i] }; });
  }
  const home = { id: "home", rect: layout.homeLink };
  if (game.screen === "question") return [{ id: "cardA", rect: layout.cardA }, { id: "cardB", rect: layout.cardB }, home];
  if (game.screen === "reveal") return revealDone() ? [{ id: "next", rect: layout.mainButton }, home] : [home];
  if (game.screen === "gameover") return [{ id: "restart", rect: layout.replayButton }, { id: "home", rect: layout.secondButton }];
  return [];
}

function toCanvasPoint(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return { x: clientX - rect.left, y: clientY - rect.top };
}

function buttonAt(clientX, clientY) {
  const point = toCanvasPoint(clientX, clientY);
  const buttons = getActiveButtons();
  for (let i = 0; i < buttons.length; i++) {
    if (isInside(point, buttons[i].rect)) return buttons[i].id;
  }
  return null;
}

function pressStart(clientX, clientY) {
  pressedId = buttonAt(clientX, clientY);
}

function pressEnd(clientX, clientY) {
  const id = buttonAt(clientX, clientY);
  if (id && id === pressedId) handleButton(id);
  pressedId = null;
}

function pressCancel() {
  pressedId = null;
}

if (window.PointerEvent) {
  // Pointer events cover touch, mouse and pen in one go (all modern browsers)
  canvas.addEventListener("pointerdown", function (e) {
    if (!e.isPrimary) return; // ignore second fingers
    e.preventDefault();
    pressStart(e.clientX, e.clientY);
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* not critical */ }
  });
  canvas.addEventListener("pointerup", function (e) {
    if (!e.isPrimary) return;
    e.preventDefault();
    pressEnd(e.clientX, e.clientY);
  });
  canvas.addEventListener("pointercancel", pressCancel);
  canvas.addEventListener("pointermove", function (e) {
    // Show a hand cursor over buttons on desktop
    if (e.pointerType === "mouse") {
      canvas.style.cursor = buttonAt(e.clientX, e.clientY) ? "pointer" : "default";
    }
  });
} else {
  // Fallback for older browsers without pointer events
  canvas.addEventListener("touchstart", function (e) {
    e.preventDefault();
    const t = e.changedTouches[0];
    pressStart(t.clientX, t.clientY);
  }, { passive: false });
  canvas.addEventListener("touchend", function (e) {
    e.preventDefault();
    const t = e.changedTouches[0];
    pressEnd(t.clientX, t.clientY);
  }, { passive: false });
  canvas.addEventListener("touchcancel", pressCancel);
  canvas.addEventListener("mousedown", function (e) { pressStart(e.clientX, e.clientY); });
  canvas.addEventListener("mouseup", function (e) { pressEnd(e.clientX, e.clientY); });
}

// Stop page gestures: scrolling, pull-to-refresh, pinch, double-tap zoom, long-press menu
document.addEventListener("touchmove", function (e) { e.preventDefault(); }, { passive: false });
document.addEventListener("gesturestart", function (e) { e.preventDefault(); }); // iOS Safari pinch
document.addEventListener("dblclick", function (e) { e.preventDefault(); });
document.addEventListener("contextmenu", function (e) { e.preventDefault(); });
window.addEventListener("wheel", function (e) {
  if (e.ctrlKey) e.preventDefault(); // trackpad pinch-zoom on desktop
}, { passive: false });

// Keyboard (desktop): 1 / 2 or arrow keys to pick, Enter or Space for buttons
window.addEventListener("keydown", function (e) {
  if (e.repeat) return;
  const key = e.key;
  if (key === "Escape" && game.screen !== "start") {
    handleButton("home");
  } else if (game.screen === "start") {
    const index = ["1", "2", "3"].indexOf(key);
    if (index !== -1 && MODE_ORDER[index]) handleButton("mode-" + MODE_ORDER[index]);
  } else if (game.screen === "question") {
    if (key === "1" || key === "ArrowLeft" || key === "ArrowUp") handleButton("cardA");
    if (key === "2" || key === "ArrowRight" || key === "ArrowDown") handleButton("cardB");
  } else if (key === "Enter" || key === " ") {
    const buttons = getActiveButtons();
    if (buttons.length > 0) handleButton(buttons[0].id);
  }
  if (key === " " || key.indexOf("Arrow") === 0) e.preventDefault();
});

/* ---------------------------------------------------------------------------
   11. GAME ACTIONS
--------------------------------------------------------------------------- */

function handleButton(id) {
  if (id.indexOf("mode-") === 0) chooseMode(id.slice(5));
  else if (id === "home") game.screen = "start";
  else if (id === "restart") startNewRun();
  else if (id === "cardA") makeGuess("A");
  else if (id === "cardB") makeGuess("B");
  else if (id === "next") {
    if (game.picked === game.winner) nextQuestion();
    else game.screen = "gameover";
  }
}

function chooseMode(mode) {
  categoryKey = mode;
  game.best = loadBest(mode);
  deck = [];        // fresh shuffle for the new mode
  recentCars = [];
  startNewRun();
}

function startNewRun() {
  game.streak = 0;
  game.newBest = false;
  nextQuestion();
}

function nextQuestion() {
  const pair = pickPair();
  game.carA = pair[0];
  game.carB = pair[1];
  game.picked = null;
  game.winner = null;
  game.screen = "question";
}

function makeGuess(side) {
  if (game.screen !== "question") return;

  const category = CATEGORIES[categoryKey];
  const a = game.carA.stats[categoryKey];
  const b = game.carB.stats[categoryKey];
  const aWins = category.higherWins ? a > b : a < b;

  game.winner = aWins ? "A" : "B";
  game.picked = side;

  if (game.picked === game.winner) {
    game.streak += 1;
    if (game.streak > game.best) {
      game.best = game.streak;
      game.newBest = true;
      saveBest(categoryKey, game.best);
    }
  }

  game.revealStartTime = performance.now();
  game.screen = "reveal";
}

/* ---------------------------------------------------------------------------
   12. MAIN LOOP & STARTUP
   The loop redraws the whole screen about 60 times a second, like a flipbook.
--------------------------------------------------------------------------- */

function draw() {
  drawBackground();

  if (game.screen === "start") drawStartScreen();
  else if (game.screen === "question" || game.screen === "reveal") drawPlayScreen();
  else if (game.screen === "gameover") drawGameOverScreen();
}

function loop() {
  draw();
  requestAnimationFrame(loop);
}

window.addEventListener("resize", resizeCanvas);
window.addEventListener("orientationchange", function () { setTimeout(resizeCanvas, 200); });
if (window.visualViewport) window.visualViewport.addEventListener("resize", resizeCanvas);

resizeCanvas();
requestAnimationFrame(loop);
