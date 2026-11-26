// The Express app: the reviews API of docs/api/ (README.md and reviews.md).
//
// The order of the checks (README.md) is the order of the code below:
//   1. the body          -> readBody (src/http.js), the first middleware, for every request
//   2. the endpoint      -> findRoute + the method lookup in `dispatch`
//   3. the product / the review -> first lines of each handler
//   4. the fields        -> validateListQuery / validateReview (src/validate.js)
//   5. the conflict      -> last check of the POST handler
import express from 'express';
import { ApiError, readBody, sendError, sendJson } from './http.js';
import { createStore } from './store.js';
import { validateListQuery, validateReview } from './validate.js';

export const app = express();
const store = createStore();

app.disable('x-powered-by');
app.disable('etag'); // no conditional GET: every answer is a full answer

// ---------------------------------------------------------------- handlers

const health = (req, res) => sendJson(res, 200, { ok: true });

// Check 3 for the product endpoints.
function requireProduct(id) {
  if (!store.hasProduct(id)) throw new ApiError('PRODUCT_NOT_FOUND');
}

function listReviews(req, res, { id }) {
  requireProduct(id); // 3: the product, before limit and page
  const { fields, value } = validateListQuery(req.url); // 4
  if (Object.keys(fields).length > 0) throw new ApiError('VALIDATION_QUERY', fields);
  const { limit, page } = value;
  const all = store.listNewestFirst(id);
  const start = (page - 1) * limit;
  sendJson(res, 200, { reviews: all.slice(start, start + limit), page, limit, total: all.length });
}

function createReview(req, res, { id }) {
  requireProduct(id); // 3: the product, before the fields (D5)
  const { fields, value } = validateReview(res.locals.body); // 4: every invalid field
  if (Object.keys(fields).length > 0) throw new ApiError('VALIDATION_REVIEW', fields);
  if (store.hasAuthor(id, value.author)) throw new ApiError('CONFLICT'); // 5: only after the fields
  sendJson(res, 201, store.create(id, value));
}

function rating(req, res, { id }) {
  requireProduct(id); // 3
  sendJson(res, 200, { productId: id, ...store.rating(id) });
}

function deleteReview(req, res, { id }) {
  if (!store.hasReview(id)) throw new ApiError('REVIEW_NOT_FOUND'); // 3: the review
  store.remove(id);
  res.status(204).end(); // no body, no Content-Type
}

// ---------------------------------------------------------------- routes

// The five rows of the endpoint table. HEAD is answered as the GET of the same path.
const ROUTES = {
  health: { GET: health },
  reviews: { GET: listReviews, POST: createReview },
  rating: { GET: rating },
  review: { DELETE: deleteReview },
};

function decode(segment) {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment; // not a valid escape: it is no id either
  }
}

// The path of a request against the paths of the table. Literal segments are
// case-sensitive; one `/` at the end is the same path; an id is not empty.
function findRoute(url) {
  const q = url.indexOf('?');
  let path = q < 0 ? url : url.slice(0, q);
  if (path.length > 1 && path.endsWith('/')) path = path.slice(0, -1);
  const s = path.split('/'); // '/api/health' -> ['', 'api', 'health']
  if (s[0] !== '' || s[1] !== 'api') return null;
  if (s.length === 3 && s[2] === 'health') return { name: 'health', params: {} };
  if (s.length === 5 && s[2] === 'products' && s[3] !== '' && s[4] === 'reviews') return { name: 'reviews', params: { id: decode(s[3]) } };
  if (s.length === 5 && s[2] === 'products' && s[3] !== '' && s[4] === 'rating') return { name: 'rating', params: { id: decode(s[3]) } };
  if (s.length === 4 && s[2] === 'reviews' && s[3] !== '') return { name: 'review', params: { id: decode(s[3]) } };
  return null;
}

// Checks 2 to 5.
function dispatch(req, res) {
  const route = findRoute(req.url);
  const method = req.method === 'HEAD' ? 'GET' : req.method;
  const handler = route && Object.hasOwn(ROUTES[route.name], method) ? ROUTES[route.name][method] : null;
  if (!handler) throw new ApiError('ENDPOINT_NOT_FOUND'); // 2: no row of the table (OPTIONS included)
  handler(req, res, route.params);
}

// ---------------------------------------------------------------- wiring

app.use(readBody); // 1: the body, before the path is looked at
app.use(dispatch);

// Every error is answered in the error shape, never as a stack trace or HTML.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (!(err instanceof ApiError)) console.error(err);
  if (res.headersSent) {
    res.destroy();
    return;
  }
  sendError(res, err);
});

export default app;
