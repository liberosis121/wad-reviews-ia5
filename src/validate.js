// Check 4 of the order of the checks: the fields. Every invalid field is
// reported, not only the first. Spec: docs/api/reviews.md (Messages tables, D1, D2).

const AUTHOR_MESSAGE = 'Must be a string of 1 to 60 characters.';
const RATING_MESSAGE = 'Must be a whole number from 1 to 5.';
const TEXT_MESSAGE = 'Must be a string of at most 500 characters.';
const LIMIT_MESSAGE = 'Must be a whole number from 1 to 50.';
const PAGE_MESSAGE = 'Must be a whole number from 1 up.';

// Lengths are counted in Unicode code points.
const length = (s) => [...s].length;

/**
 * Fields of a POST body. Returns { fields, value }: `fields` is empty when the
 * body is valid; `value` is { author, rating, text } with author and text trimmed.
 */
export function validateReview(body) {
  const fields = {};
  const value = {};

  const author = Object.hasOwn(body, 'author') ? body.author : undefined;
  if (typeof author === 'string' && length(author.trim()) >= 1 && length(author.trim()) <= 60) {
    value.author = author.trim();
  } else {
    fields.author = AUTHOR_MESSAGE;
  }

  const rating = Object.hasOwn(body, 'rating') ? body.rating : undefined;
  if (typeof rating === 'number' && Number.isInteger(rating) && rating >= 1 && rating <= 5) {
    value.rating = rating;
  } else {
    fields.rating = RATING_MESSAGE;
  }

  // D2: missing -> "", empty is valid, null or any other non-string is invalid.
  if (!Object.hasOwn(body, 'text')) {
    value.text = '';
  } else if (typeof body.text === 'string' && length(body.text.trim()) <= 500) {
    value.text = body.text.trim();
  } else {
    fields.text = TEXT_MESSAGE;
  }

  return { fields, value };
}

// D1: decimal digits only; judged after URL decoding (URLSearchParams decodes);
// leading zeros are read as decimal; given twice or empty is invalid; missing is the default.
function readCount(params, name, min, max, fallback, message, fields) {
  const values = params.getAll(name);
  if (values.length === 0) return fallback;
  if (values.length === 1 && /^[0-9]+$/.test(values[0])) {
    const n = Number(values[0]);
    if (n >= min && n <= max) return n;
  }
  fields[name] = message;
  return undefined;
}

/** `limit` and `page` of a listing, from the raw query string of the request URL. */
export function validateListQuery(url) {
  const q = url.indexOf('?');
  const params = new URLSearchParams(q < 0 ? '' : url.slice(q + 1));
  const fields = {};
  const limit = readCount(params, 'limit', 1, 50, 10, LIMIT_MESSAGE, fields);
  const page = readCount(params, 'page', 1, Number.MAX_SAFE_INTEGER, 1, PAGE_MESSAGE, fields); // 9007199254740991
  return { fields, value: { limit, page } };
}
