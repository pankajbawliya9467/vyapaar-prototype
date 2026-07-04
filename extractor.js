// extractor.js
const catalog = require('./catalog');

// Simple quantity mapping (Hindi/English number words)
const numberWords = {
  "ek": 1, "do": 2, "teen": 3, "char": 4, "paanch": 5,
  "chhe": 6, "saat": 7, "aath": 8, "nau": 9, "das": 10,
  "one": 1, "two": 2, "three": 3, "four": 4, "five": 5,
  "six": 6, "seven": 7, "eight": 8, "nine": 9, "ten": 10
};

/**
 * Detect intent: ORDER or QUERY or OTHER
 */
function detectIntent(message) {
  const msg = message.toLowerCase().trim();
  const orderKeywords = ["bhejo", "bhejna", "dena", "order", "chahiye", "bhej do", "bhejna hai", "bhej dijiye", "de do", "bhejna bhai"];
  const queryKeywords = ["rate", "price", "bhav", "kitne ka", "kitna", "kya", "kab", "delivery", "stock", "paisa", "balance", "pending"];

  if (orderKeywords.some(kw => msg.includes(kw))) return "ORDER";
  if (queryKeywords.some(kw => msg.includes(kw))) return "QUERY";
  return "OTHER";
}

/**
 * Extract items and quantities from a text order string.
 * Returns array of { sku, name, quantity, unit_price, total }
 */
function extractItems(message) {
  const msg = message.toLowerCase().replace(/[.,?!]/g, '');
  const tokens = msg.split(/\s+/); // Split by whitespace

  const items = [];
  let currentItem = null;

  // Simple pattern: <quantity> <product alias> (e.g., "2 maggi", "do tata namak")
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    let quantity = null;
    let productAlias = '';

    // Check if token is a number or number word
    if (/^\d+$/.test(token)) {
      quantity = parseInt(token);
      if (i + 1 < tokens.length) productAlias = tokens[i + 1];
    } else if (numberWords[token]) {
      quantity = numberWords[token];
      if (i + 1 < tokens.length) productAlias = tokens[i + 1];
    }

    // If quantity found, try to match alias with catalog
    if (quantity && productAlias) {
      const product = findProductByAlias(productAlias);
      if (product) {
        items.push({
          sku: product.sku,
          name: product.name,
          quantity: quantity,
          unit_price: product.selling_price,
          total: quantity * product.selling_price
        });
        i++; // Skip next token as it's product
        continue;
      }
    }

    // Fallback: try to find product alias without explicit quantity (assume quantity 1)
    const product = findProductByAlias(token);
    if (product) {
      items.push({
        sku: product.sku,
        name: product.name,
        quantity: 1,
        unit_price: product.selling_price,
        total: product.selling_price
      });
    }
  }

  return items;
}

/**
 * Find product by matching alias (fuzzy simple: includes check)
 */
function findProductByAlias(alias) {
  if (!alias) return null;
  const lowerAlias = alias.toLowerCase().trim();
  for (const product of catalog) {
    for (const aliasEntry of product.aliases) {
      if (aliasEntry.toLowerCase() === lowerAlias) return product;
    }
  }
  // If exact match not found, try partial match (e.g., "maggi" in "maggi masala")
  // but we already have aliases so above should work.
  // As a fallback, check if alias is part of any alias or name.
  for (const product of catalog) {
    const fullList = [product.name.toLowerCase(), ...product.aliases.map(a => a.toLowerCase())];
    for (const entry of fullList) {
      if (entry.includes(lowerAlias) || lowerAlias.includes(entry)) return product;
    }
  }
  return null;
}

module.exports = { detectIntent, extractItems };