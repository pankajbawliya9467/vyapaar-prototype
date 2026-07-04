// catalog.js
// Hardcoded FMCG product list with aliases
// Later database se replace karoge.

const products = [
  {
    sku: "MAGGI_MASALA_4P",
    name: "Maggi Masala 4-Pack",
    mrp: 120,
    selling_price: 110,
    unit: "pack",
    aliases: [
      "maggi", "maggi masala", "bada maggi", "maggi 4 pack",
      "4 pack maggi", "maggi 4p", "maggi bada", "maggi masala 4"
    ]
  },
  {
    sku: "TATA_SALT_1KG",
    name: "Tata Salt 1kg",
    mrp: 22,
    selling_price: 20,
    unit: "kg",
    aliases: [
      "tata namak", "namak", "salt", "tata salt", "1 kg namak",
      "tata salt 1kg", "tata namak 1kg"
    ]
  },
  {
    sku: "SURF_EXCEL_2KG",
    name: "Surf Excel Quick Wash 2kg",
    mrp: 450,
    selling_price: 420,
    unit: "pack",
    aliases: [
      "surf excel", "surf", "surf excel 2kg", "surf 2kg",
      "surf excel powder", "surf quick wash", "surf excel matic"
    ]
  },
  {
    sku: "PARLE_G_800G",
    name: "Parle-G Biscuit 800g",
    mrp: 70,
    selling_price: 65,
    unit: "pack",
    aliases: [
      "parle g", "parle biscuit", "parle g 800gm", "parle g 800",
      "parle g bada", "parle g gold"
    ]
  },
  {
    sku: "TATA_TEA_PREMIUM_500G",
    name: "Tata Tea Premium 500g",
    mrp: 290,
    selling_price: 270,
    unit: "pack",
    aliases: [
      "tata tea", "chai patti", "tata chai", "tata tea 500gm",
      "tata tea premium", "tea 500g"
    ]
  },
  {
    sku: "COCONUT_OIL_PARACHUTE_500ML",
    name: "Parachute Coconut Oil 500ml",
    mrp: 140,
    selling_price: 130,
    unit: "bottle",
    aliases: [
      "coconut oil", "nariyal tel", "parachute oil", "parachute coconut",
      "parachute 500ml", "nariyal tail", "parachute tel"
    ]
  },
  {
    sku: "DAL_FRY_1KG",
    name: "Dal Fry Masala 1kg",
    mrp: 320,
    selling_price: 300,
    unit: "pack",
    aliases: [
      "dal fry masala", "dal masala", "fry masala"
    ]
  },
  {
    sku: "RICE_BASMATI_5KG",
    name: "India Gate Basmati Rice 5kg",
    mrp: 650,
    selling_price: 620,
    unit: "bag",
    aliases: [
      "basmati rice", "india gate rice", "rice 5kg", "basmati 5kg",
      "india gate basmati"
    ]
  },
  {
    sku: "TOOTHPASTE_COLGATE_200G",
    name: "Colgate Strong Teeth 200g",
    mrp: 85,
    selling_price: 80,
    unit: "tube",
    aliases: [
      "colgate", "toothpaste", "colgate toothpaste", "colgate 200g",
      "colgate strong teeth"
    ]
  },
  {
    sku: "SOAP_LUX_125G",
    name: "Lux Soap 125g (Pack of 3)",
    mrp: 108,
    selling_price: 100,
    unit: "pack",
    aliases: [
      "lux soap", "lux", "sabun", "lux 125g", "lux sabun"
    ]
  }
];

module.exports = products;