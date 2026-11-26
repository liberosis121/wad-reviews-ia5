// The reviews, in memory. Starts from a copy of the three seed reviews of
// src/data.js (never mutated). Spec: docs/api/README.md (Data, General rules).
import { PRODUCTS, SEED_REVIEWS } from './data.js';

const PRODUCT_IDS = new Set(PRODUCTS.map((p) => p.id)); // case-sensitive

// Two authors are the same author when equal after trim() and lowercasing (D3).
const authorKey = (author) => author.trim().toLowerCase();

export function createStore() {
  // Kept in the order of creation, oldest first; the seed was created r1, r2, r3.
  // "Newest first" is the reverse of this order, whatever the createdAt values say.
  let reviews = SEED_REVIEWS.map((r) => ({ ...r }));
  // The next id is one past the highest used so far; it only grows, so an id is
  // never used twice, not even after a delete, and an error does not use one up.
  let nextNumber = Math.max(...reviews.map((r) => Number(r.id.slice(1)))) + 1;

  const ofProduct = (productId) => reviews.filter((r) => r.productId === productId);

  return {
    hasProduct: (id) => PRODUCT_IDS.has(id),
    hasReview: (id) => reviews.some((r) => r.id === id),

    /** The reviews of a product, newest first. */
    listNewestFirst: (productId) => ofProduct(productId).reverse().map((r) => ({ ...r })),

    hasAuthor: (productId, author) => {
      const key = authorKey(author);
      return ofProduct(productId).some((r) => authorKey(r.author) === key);
    },

    create: (productId, { author, rating, text }) => {
      const review = {
        id: `r${nextNumber}`,
        productId,
        author,
        rating,
        text,
        createdAt: new Date().toISOString(),
      };
      nextNumber += 1;
      reviews.push(review);
      return { ...review };
    },

    remove: (id) => {
      reviews = reviews.filter((r) => r.id !== id);
    },

    /** { count, average } with average = round(100 x sum / count) / 100, null when count is 0. */
    rating: (productId) => {
      const list = ofProduct(productId);
      if (list.length === 0) return { count: 0, average: null };
      const sum = list.reduce((s, r) => s + r.rating, 0);
      return { count: list.length, average: Math.round((100 * sum) / list.length) / 100 };
    },
  };
}
