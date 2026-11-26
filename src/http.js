// HTTP plumbing of the reviews API: the error shape and the reading of the body.
// Spec: docs/api/README.md (General rules, Errors, check 1 of The order of the checks).

// The five rows of the table "Errors": code, status and the exact message.
const ERRORS = {
  VALIDATION_REVIEW: { code: 'VALIDATION', status: 400, message: 'The review has invalid fields.' },
  VALIDATION_QUERY: { code: 'VALIDATION', status: 400, message: 'The query has invalid parameters.' },
  INVALID_JSON: { code: 'INVALID_JSON', status: 400, message: 'The request body is not valid JSON.' },
  NOT_OBJECT: { code: 'INVALID_JSON', status: 400, message: 'The request body must be a JSON object.' },
  PRODUCT_NOT_FOUND: { code: 'NOT_FOUND', status: 404, message: 'Product not found.' },
  REVIEW_NOT_FOUND: { code: 'NOT_FOUND', status: 404, message: 'Review not found.' },
  ENDPOINT_NOT_FOUND: { code: 'NOT_FOUND', status: 404, message: 'Endpoint not found.' },
  CONFLICT: { code: 'CONFLICT', status: 409, message: 'This author has already reviewed this product.' },
  TOO_LARGE: { code: 'PAYLOAD_TOO_LARGE', status: 413, message: 'The request body is larger than 100 kB.' },
  INTERNAL: { code: 'INTERNAL', status: 500, message: 'Something went wrong on the server.' },
};

/** An error that is answered in the error shape. `fields` only for VALIDATION. */
export class ApiError extends Error {
  constructor(kind, fields) {
    super(ERRORS[kind].message);
    this.kind = kind;
    this.fields = fields;
  }
}

export function sendJson(res, status, body) {
  res.status(status).set('Content-Type', 'application/json; charset=utf-8').send(JSON.stringify(body));
}

export function sendError(res, err) {
  const spec = ERRORS[err instanceof ApiError ? err.kind : 'INTERNAL'];
  const error = { code: spec.code, message: spec.message };
  if (spec.code === 'VALIDATION') error.fields = err.fields;
  sendJson(res, spec.status, { error });
}

export const MAX_BODY_BYTES = 102400; // 100 kB

// The media type, compared ignoring letter case and parameters such as charset.
function isJsonContentType(header) {
  if (typeof header !== 'string') return false;
  return header.split(';')[0].trim().toLowerCase() === 'application/json';
}

const utf8 = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });

function parseBody(buffer) {
  if (buffer.length === 0) return {}; // an empty JSON body is {}
  let value;
  try {
    value = JSON.parse(utf8.decode(buffer));
  } catch {
    throw new ApiError('INVALID_JSON');
  }
  if (value === null || typeof value !== 'object' || Array.isArray(value)) throw new ApiError('NOT_OBJECT');
  return value;
}

/**
 * Check 1 of the order of the checks, for every request: the body, before the
 * path is looked at. Size first (413), then JSON (400). The result is
 * `res.locals.body`.
 *   - not application/json: the body is not read, it is {};
 *   - application/json, empty: {};
 *   - application/json, more than 102 400 bytes: 413, decided before parsing;
 *   - application/json otherwise: parsed; not valid / not an object: 400.
 */
export function readBody(req, res, next) {
  if (!isJsonContentType(req.headers['content-type'])) {
    req.resume(); // not read: its size does not matter
    res.locals.body = {};
    next();
    return;
  }
  const chunks = [];
  let size = 0;
  let finished = false;
  req.on('data', (chunk) => {
    size += chunk.length;
    // Keep counting an oversized body, but stop keeping it.
    if (size <= MAX_BODY_BYTES) chunks.push(chunk);
    else chunks.length = 0;
  });
  req.on('end', () => {
    if (finished) return;
    finished = true;
    try {
      if (size > MAX_BODY_BYTES) throw new ApiError('TOO_LARGE');
      res.locals.body = parseBody(Buffer.concat(chunks, size));
      next();
    } catch (err) {
      next(err);
    }
  });
  req.on('error', (err) => {
    if (finished) return;
    finished = true;
    next(err);
  });
}
