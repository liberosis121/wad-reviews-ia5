# Reviews API — specification

This is the contract of the reviews API of the shop. It is written before any
route exists; where the code and this spec disagree, the spec is right.

- `README.md` (this file): the endpoints, the data, the review object, the
  errors, the order in which a request is checked, and the decisions D1–D5.
- [`reviews.md`](reviews.md): each endpoint with its request table, its answers
  table, the exact messages and the examples. The examples are sent, in the
  order written, to a freshly started server.

The server listens on port 3001 (`npm start`; the port comes from the `PORT`
environment variable when it is set). Every request and answer body is JSON.

## Endpoints

Five endpoints, no more.

| Method | Path | What it does |
|---|---|---|
| `GET` | `/api/health` | answers `{"ok": true}`: the server is up |
| `GET` | `/api/products/:id/reviews` | the reviews of one product, newest first, a page at a time |
| `POST` | `/api/products/:id/reviews` | adds a review to one product |
| `GET` | `/api/products/:id/rating` | how many reviews a product has, and their average |
| `DELETE` | `/api/reviews/:id` | removes one review |

In the first three product endpoints `:id` is a product id; in the last one it
is a review id. Any other method and path answers `404 NOT_FOUND` (see
*General rules*).

## Data

- The shop has eight products. Their ids are `tshirt`, `hoodie`, `somi`,
  `cap`, `tote`, `socks`, `jacket` and `scarf`. There is no other product, and
  no endpoint lists, adds or removes products.
- Reviews live in memory. Every start of the server begins from the three seed
  reviews below, and from nothing else: no database, no file.

| id | product | author | rating | text | createdAt |
|---|---|---|---|---|---|
| `r1` | `cap` | `Minh` | 5 | `Fits well, the strap is easy to adjust.` | `2026-11-02T03:15:00.000Z` |
| `r2` | `cap` | `Lan` | 4 | `Good colour, a little small.` | `2026-11-05T10:40:00.000Z` |
| `r3` | `tote` | `Huy` | 3 | `Strong canvas, but the handles are short.` | `2026-11-08T07:05:00.000Z` |

The seed reviews were created in the order `r1`, `r2`, `r3`.

## The review object

A review has exactly these six fields, in this order, and no other field:

| Field | Type | Limits | Set by |
|---|---|---|---|
| `id` | string | the letter `r` followed by a whole number, for example `r4`; clients treat it as an opaque string | server |
| `productId` | string | the id of one of the eight products; it is the `:id` of the path the review was posted to | server |
| `author` | string | 1 to 60 characters after the spaces at its start and end are removed; stored without those spaces, letter case kept | client |
| `rating` | number | a whole number from 1 to 5 | client |
| `text` | string | 0 to 500 characters after the spaces at its start and end are removed; stored without those spaces; `""` when the client sends none | client |
| `createdAt` | string | the time the review was created, as an ISO 8601 UTC string with milliseconds and a final `Z`, such as `2026-11-17T08:00:00.000Z` | server |

## General rules

- **Format.** Every answer is JSON with `Content-Type: application/json`,
  except the `204` of `DELETE`, which has no body.
- **Body.** The body of a request is read before the path is looked at (see
  *The order of the checks*), whatever the method and the path.
  - A request that has no body, or whose `Content-Type` is not
    `application/json` (the media type is compared ignoring letter case and
    parameters such as `charset`), has the body `{}`; whatever it carries is
    ignored.
  - A body of `Content-Type: application/json` that is empty (zero bytes) is
    the body `{}`.
  - Any other body of `Content-Type: application/json` is parsed. When it is
    not valid JSON, or when its top level is not an object (`[]`, `"x"`, `5`,
    `null`), the answer is `400 INVALID_JSON`.
  - A body of `Content-Type: application/json` of more than 102 400 bytes
    (100 kB) answers `413 PAYLOAD_TOO_LARGE` in the error shape; this is
    decided before the body is parsed. A body of another `Content-Type` is not
    read, so its size does not matter.
  - In a `POST` body, a field other than `author`, `rating` and `text` — an
    `id`, a `createdAt`, an `average`, anything — is ignored: it is not stored
    and not in the answer.
- **Unknown paths.** Any method and path that is not a row of the endpoint
  table answers `404 NOT_FOUND`, under `/api` or not (`GET /api/nope`,
  `GET /nope`, `PUT /api/products/cap/reviews`, `GET /api/reviews/r1`).
  `OPTIONS` is such a method too: it answers `404 NOT_FOUND`, never a list of
  allowed methods. `HEAD` on one of the three `GET` endpoints answers what the
  `GET` would, without the body, as HTTP requires.
- **Trailing slash.** A path with one `/` at its end is the same path:
  `GET /api/products/cap/reviews/` is the listing of `cap`.
- **Case.** Product ids and review ids are case-sensitive: `CAP` is not a
  product and `R1` is not a review.
- **Query parameters.** Only `limit` and `page` of the listing mean anything.
  Any other query parameter, on any endpoint, is ignored.
- **Lengths** of `author` and `text` are counted in Unicode code points, not in
  bytes or UTF-16 units.
- **Review ids.** A new review gets the id `r` followed by the next whole
  number, starting at `r4` (`r1` to `r3` are the seed): the first review
  created is `r4`, the next `r5`, and so on. A review id is never used twice,
  not even after the review is deleted. An answer that is an error creates
  nothing and does not use up an id.
- **Newest first** means the review created last comes first; reviews created
  at the same millisecond are ordered by the order of their creation, the one
  created last first. The order never depends on anything but creation.
- **Average.** `average` is `round(100 × sum ÷ count) ÷ 100`, where `sum` is the
  sum of the ratings, `count` their number, and `round` rounds halves up. It is
  a JSON number, written without trailing zeros: `4.33`, `4.5`, `4`.
- **Unexpected errors.** Anything the server did not foresee answers
  `500 INTERNAL` in the error shape — never a stack trace, never an HTML page.

## Errors

Every error answer, from every endpoint, has the same shape:

```json
{"error": {"code": "VALIDATION", "message": "The review has invalid fields.", "fields": {"rating": "Must be a whole number from 1 to 5."}}}
```

- `code` is one of the codes of the table below.
- `message` is one sentence for a person, exactly the one of the table.
- `fields` appears only with `VALIDATION`. It is an object with one message
  for each invalid field of the request, and nothing for the valid ones. The
  messages are in `reviews.md`. An error with any other code has no `fields`.
- The body has no key other than `error`.

| Code | Status | Message | When it is used |
|---|---|---|---|
| `VALIDATION` | 400 | `The review has invalid fields.` for a `POST`; `The query has invalid parameters.` for a listing | a body field of a `POST`, or the `limit` or `page` of a listing, breaks a rule; `fields` names every field that does |
| `INVALID_JSON` | 400 | `The request body is not valid JSON.` when the body is not valid JSON; `The request body must be a JSON object.` when its top level is not an object | a body of `Content-Type: application/json` that does not parse, or that parses to an array, a string, a number, a boolean or `null` |
| `NOT_FOUND` | 404 | `Product not found.` for an unknown product id; `Review not found.` for an unknown review id; `Endpoint not found.` for a method and path that is not in the endpoint table | the product, the review or the endpoint does not exist (a deleted review does not exist) |
| `CONFLICT` | 409 | `This author has already reviewed this product.` | a `POST` whose author already has a review of that product |
| `PAYLOAD_TOO_LARGE` | 413 | `The request body is larger than 100 kB.` | a body of `Content-Type: application/json` of more than 102 400 bytes |
| `INTERNAL` | 500 | `Something went wrong on the server.` | an unexpected error |

`PAYLOAD_TOO_LARGE` is the one code that does not come from the five
endpoints themselves: it answers the size of the body, before any endpoint.

## The order of the checks

A request is checked in this order, and the first check that fails gives the
answer; the checks after it are not made.

1. **The body.** Its size (`413 PAYLOAD_TOO_LARGE`), then its JSON
   (`400 INVALID_JSON`). This is first, for every request, because the body is
   read before the path is looked at: a malformed body sent to an unknown path
   or an unknown product answers `400 INVALID_JSON`.
2. **The endpoint.** A method and path that is not in the endpoint table
   answers `404 NOT_FOUND`.
3. **The product** (the three product endpoints) or **the review**
   (`DELETE`): an unknown id answers `404 NOT_FOUND`.
4. **The fields:** the `limit` and `page` of a listing, or the `author`,
   `rating` and `text` of a `POST`. Every invalid field is reported together:
   `400 VALIDATION`.
5. **The conflict** (`POST` only): an author who already reviewed the product
   answers `409 CONFLICT`.

Then the request is done. So an invalid `POST` to an unknown product answers
`404`, not `400`; an invalid `POST` by an author who already reviewed the
product answers `400`, not `409`.

## Decisions

Each decision is one sentence; the example it names is in `reviews.md`.

- **D1.** `limit` is a whole number from 1 to 50 and `page` a whole number
  from 1 to 9007199254740991, each written as decimal digits only, so any
  other value (`0`, `-1`, `abc`, `2.5`, `100`, `9007199254740992`, an empty
  value, the parameter given twice) answers `400 VALIDATION` with a message in
  `fields.limit` and/or `fields.page` for each one that is wrong, with no
  fallback value, and a missing parameter takes its default (`limit` 10,
  `page` 1). Shown by *Example D1-a*, *Example D1-b*, *Example D1-c*,
  *Example D1-d*, *Example D1-e*, *Example D1-f*, *Example D1-h* (invalid
  values) and *Example D1-g* (a missing parameter).
- **D2.** `text` is optional, a missing `text` is stored as `""`, an empty
  `text` is valid, spaces at the start and the end of `text` are removed before
  it is measured (at most 500 characters) and stored, and a `text` that is
  `null` or any other non-string is a `VALIDATION` error. Shown by
  *Example D2-a* (missing), *Example D2-b* (spaces removed), *Example D2-c*
  (empty) and *Example D2-d* (`null`).
- **D3.** Two authors are the same author for the rule of one review per
  author and product when they are equal after their spaces at the start and
  the end are removed and letter case is ignored, so `An`, `an` and ` AN `
  answer `409 CONFLICT` on a product that has one of them, and the author is
  stored as sent with only those spaces removed. Shown by *Example D3-a*
  (stored as sent, trimmed), *Example D3-b* and *Example D3-c* (the conflict).
- **D4.** A product with no reviews has `"average": null` and `"count": 0`.
  Shown by *Example D4-a* (a product that never had a review) and
  *Example D4-b* (a product whose only review was deleted).
- **D5.** The product is checked before the body fields, so a `POST` to an
  unknown product answers `404 NOT_FOUND` even when the body is invalid, and a
  body that is not valid JSON answers `400 INVALID_JSON` before both, because
  it is read before the route. Shown by *Example D5-a* (invalid body, unknown
  product) and *Example D5-b* (malformed JSON, unknown product).

## Changes

- 2026-11-26 — D1: `page` now has an upper bound, 9007199254740991 (the
  largest whole number a JSON number holds exactly). Before, "1 up" let
  `?page=99999999999999999999` through, and the server answered a `page` that
  was not the one asked for (precision lost) or `null` (309 digits or more),
  breaking the four-field list answer. Found by the assistant in request 1;
  example D1-h in `reviews.md` shows it.
- 2026-11-26 — the date of the line above first said 2026-11-27 by mistake;
  corrected to the day of its commit, `e06a09d`. No rule changed.

