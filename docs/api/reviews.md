# Reviews API — endpoints, answers and examples

The endpoint table, the data, the review object, the error shape, the order of
the checks and the decisions D1–D5 are in [`README.md`](README.md). This file
gives, for each endpoint, what it takes, what it answers, the exact messages,
and examples.

**The examples are one story.** They are sent one after the other, from the top
of this file to the bottom, to a server that was just started and holds only the
seed reviews `r1`, `r2` (on `cap`) and `r3` (on `tote`). Each example is true
only after the ones above it: an example that adds or deletes a review changes
what the next one gets. In an answer, `…` stands for the `createdAt` of a
review created by an earlier example (or by the example itself): its value is
the time of the creation. The ids of created reviews are written as they will
be: `r4`, `r5`, … in the order of creation.

In the request tables, "spaces" at the start or the end of a string means every
whitespace character that JavaScript's `String.prototype.trim()` removes (spaces,
tabs, line breaks). "Characters" are Unicode code points.

Every endpoint can also answer `400 INVALID_JSON` or `413 PAYLOAD_TOO_LARGE`
when the request carries a body that breaks the rules of *Body* in
[`README.md`](README.md), and `500 INTERNAL` for an error nobody foresaw. These
three rows are in each answers table. A `GET` carries no body in the examples of
this file, so only the `POST` and the `DELETE` have an example of them; the
last section shows `413` and `500`.

---

## GET /api/health

Tells that the server is up.

### Request

| Name | Type | Required | Limits | Default |
|---|---|---|---|---|
| (none) | — | — | no path parameter, no body field; any query parameter is ignored | — |

### Answers

| Status | Code | When |
|---|---|---|
| 200 | — | always: the body is `{"ok": true}` |
| 400 | `INVALID_JSON` | the request carries a body of `Content-Type: application/json` that is not valid JSON or not an object (no example: a `GET` has no body) |
| 413 | `PAYLOAD_TOO_LARGE` | the request carries a body of `Content-Type: application/json` of more than 102 400 bytes (no example: see the last section) |
| 500 | `INTERNAL` | an unexpected error (no example: see the last section) |

### Examples

#### Example health-1

```http
GET /api/health
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"ok": true}
```

---

## GET /api/products/:id/reviews

The reviews of one product, newest first, a page at a time.

### Request

| Name | Type | Required | Limits | Default |
|---|---|---|---|---|
| `id` (path) | string | yes | one of the eight product ids, case-sensitive | — |
| `limit` (query) | whole number | no | decimal digits only, from 1 to 50; the parameter is given once | `10` |
| `page` (query) | whole number | no | decimal digits only, from 1 to 9007199254740991 (the largest whole number a JSON number holds exactly); the parameter is given once | `1` |

- A `limit` or `page` that is not written as decimal digits only (a sign, a
  decimal point, an exponent, letters, spaces) is invalid. A value that has
  leading zeros is read as a decimal number (`010` is 10; `00` is 0, so it is
  invalid). The value is judged after the URL is decoded.
- The parameter given twice (`?limit=5&limit=6`) is invalid, even when both
  values are valid. An empty value (`?limit=`) is invalid. A parameter that is
  not in the query is missing, not invalid: it takes its default.
- No fallback: an invalid `limit` or `page` is never replaced by a default.
- Other query parameters are ignored. The content of a request body is
  ignored; a malformed JSON body still answers `400 INVALID_JSON` (see *Body*
  in [`README.md`](README.md)), because the body is read before the route.

The answer `200` has exactly these four fields:

| Field | Type | Meaning |
|---|---|---|
| `reviews` | list of reviews | the reviews of the page, newest first: the review created last is first; items number (`page` − 1) × `limit` + 1 up to `page` × `limit` of the newest-first list of the product; at most `limit` (so at most 50) reviews; empty when the page is past the end |
| `page` | number | the page of the answer: `1` when the request has no `page` |
| `limit` | number | the page size of the answer: `10` when the request has no `limit` |
| `total` | number | how many reviews the product has, the same on every page |

### Messages

| Field | Invalid when | `fields` message |
|---|---|---|
| `limit` | not a whole number from 1 to 50 written as decimal digits only; empty; given twice | `Must be a whole number from 1 to 50.` |
| `page` | not a whole number from 1 to 9007199254740991 written as decimal digits only; empty; given twice | `Must be a whole number from 1 up.` |

The `message` of the error is `The query has invalid parameters.`; `fields`
has an entry for each of the two that is invalid and none for the other.

### Answers

| Status | Code | When |
|---|---|---|
| 200 | — | the product exists and `limit` and `page` are valid (the list is empty when the product has no review or the page is past the end) |
| 400 | `VALIDATION` | the product exists and `limit` and/or `page` is invalid; `fields.limit` and/or `fields.page` |
| 400 | `INVALID_JSON` | the request carries a body of `Content-Type: application/json` that is not valid JSON or not an object (no example: a `GET` has no body) |
| 404 | `NOT_FOUND` | the product id is not one of the eight, checked before `limit` and `page`; message `Product not found.` |
| 413 | `PAYLOAD_TOO_LARGE` | the request carries a body of `Content-Type: application/json` of more than 102 400 bytes (no example: see the last section) |
| 500 | `INTERNAL` | an unexpected error (no example: see the last section) |

### Examples

#### Example list-1

No `limit`, no `page`: the defaults. The newest review of `cap` is `r2`.

```http
GET /api/products/cap/reviews
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "reviews": [
    {"id": "r2", "productId": "cap", "author": "Lan", "rating": 4, "text": "Good colour, a little small.", "createdAt": "2026-11-05T10:40:00.000Z"},
    {"id": "r1", "productId": "cap", "author": "Minh", "rating": 5, "text": "Fits well, the strap is easy to adjust.", "createdAt": "2026-11-02T03:15:00.000Z"}
  ],
  "page": 1,
  "limit": 10,
  "total": 2
}
```

#### Example D1-g

`limit` is given, `page` is missing: `page` takes its default, `1`.

```http
GET /api/products/cap/reviews?limit=1
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "reviews": [
    {"id": "r2", "productId": "cap", "author": "Lan", "rating": 4, "text": "Good colour, a little small.", "createdAt": "2026-11-05T10:40:00.000Z"}
  ],
  "page": 1,
  "limit": 1,
  "total": 2
}
```

#### Example list-page-2

The second page of one review: the older one. `total` is still 2.

```http
GET /api/products/cap/reviews?limit=1&page=2
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "reviews": [
    {"id": "r1", "productId": "cap", "author": "Minh", "rating": 5, "text": "Fits well, the strap is easy to adjust.", "createdAt": "2026-11-02T03:15:00.000Z"}
  ],
  "page": 2,
  "limit": 1,
  "total": 2
}
```

#### Example list-past-end

A page past the end is a valid request: `200` with an empty list.

```http
GET /api/products/cap/reviews?page=3
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"reviews": [], "page": 3, "limit": 10, "total": 2}
```

#### Example list-empty

A product with no review: `200` with an empty list and `total` 0.

```http
GET /api/products/hoodie/reviews
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"reviews": [], "page": 1, "limit": 10, "total": 0}
```

#### Example list-ignored

A query parameter other than `limit` and `page` is ignored.

```http
GET /api/products/cap/reviews?sort=oldest&limit=1
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "reviews": [
    {"id": "r2", "productId": "cap", "author": "Lan", "rating": 4, "text": "Good colour, a little small.", "createdAt": "2026-11-05T10:40:00.000Z"}
  ],
  "page": 1,
  "limit": 1,
  "total": 2
}
```

#### Example D1-a

`limit=0` is not in 1 to 50: `400`, a message for `limit` only.

```http
GET /api/products/cap/reviews?limit=0
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "The query has invalid parameters.", "fields": {"limit": "Must be a whole number from 1 to 50."}}}
```

#### Example D1-b

`page=-1` is not 1 or more: `400`, a message for `page` only.

```http
GET /api/products/cap/reviews?page=-1
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "The query has invalid parameters.", "fields": {"page": "Must be a whole number from 1 up."}}}
```

#### Example D1-c

`limit=abc` and `page=2.5` are both wrong: a message for each.

```http
GET /api/products/cap/reviews?limit=abc&page=2.5
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "The query has invalid parameters.", "fields": {"limit": "Must be a whole number from 1 to 50.", "page": "Must be a whole number from 1 up."}}}
```

#### Example D1-d

`limit=100` is above 50: `400`, not an answer cut to 50 reviews.

```http
GET /api/products/cap/reviews?limit=100
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "The query has invalid parameters.", "fields": {"limit": "Must be a whole number from 1 to 50."}}}
```

#### Example D1-e

An empty `limit` is invalid, not missing.

```http
GET /api/products/cap/reviews?limit=
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "The query has invalid parameters.", "fields": {"limit": "Must be a whole number from 1 to 50."}}}
```

#### Example D1-f

`page` given twice is invalid, although `1` and `2` are valid values.

```http
GET /api/products/cap/reviews?page=1&page=2
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "The query has invalid parameters.", "fields": {"page": "Must be a whole number from 1 up."}}}
```

#### Example D1-h

`page` above 9007199254740991 is out of range: `400`, not a page whose number
the answer cannot hold.

```http
GET /api/products/cap/reviews?page=9007199254740992
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "The query has invalid parameters.", "fields": {"page": "Must be a whole number from 1 up."}}}
```

#### Example list-unknown

Product ids are case-sensitive: `CAP` is not `cap`.

```http
GET /api/products/CAP/reviews
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json

{"error": {"code": "NOT_FOUND", "message": "Product not found."}}
```

#### Example list-product-first

The product is checked before `limit` and `page`: an unknown product with an
invalid `limit` answers `404`, not `400`.

```http
GET /api/products/nope/reviews?limit=0
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json

{"error": {"code": "NOT_FOUND", "message": "Product not found."}}
```

---

## POST /api/products/:id/reviews

Adds a review to one product.

### Request

| Name | Type | Required | Limits | Default |
|---|---|---|---|---|
| `id` (path) | string | yes | one of the eight product ids, case-sensitive | — |
| `author` (body) | string | yes | after the spaces at its start and end are removed: 1 to 60 characters; stored without those spaces, letter case kept | — |
| `rating` (body) | number | yes | a JSON number that is a whole number from 1 to 5 | — |
| `text` (body) | string | no | after the spaces at its start and end are removed: 0 to 500 characters; stored without those spaces; `""` is valid | `""` |

- The body is a JSON object with `Content-Type: application/json`. A request
  with no body, or with another `Content-Type`, has the body `{}`: it answers
  `400 VALIDATION` for `author` and `rating`.
- A field other than these three is ignored: not stored, not in the answer.
  The server sets `id`, `productId` (the `:id` of the path) and `createdAt`
  (the time of the request, in UTC, with milliseconds).
- `rating` is judged by its value once the JSON is parsed: `5`, `5.0` and `5e0`
  are all 5 and are valid. The string `"5"`, `4.5`, `0`, `6`, `-1`, `null`,
  `true`, a list and an object are not.
- One review per author and product: two authors are the same when their
  `author` values are equal after the spaces at the start and the end are
  removed and letters are lowercased (`An`, `an` and ` AN ` are one author).
  The same author can review another product. After a review is deleted, its
  author can review that product again.

### Messages

`400 VALIDATION` has the `message` `The review has invalid fields.` and a
`fields` object with one entry for each invalid field, and none for a valid
one. Every field is checked, not only the first.

| Field | Invalid when | `fields` message |
|---|---|---|
| `author` | missing; not a string (`null`, a number, `true`, a list, an object); 0 characters after the spaces are removed (`""`, `"   "`); more than 60 characters after they are removed | `Must be a string of 1 to 60 characters.` |
| `rating` | missing; not a JSON number; not a whole number; below 1 or above 5 | `Must be a whole number from 1 to 5.` |
| `text` | not a string (`null`, a number, `true`, a list, an object); more than 500 characters after the spaces are removed | `Must be a string of at most 500 characters.` |

A missing `text` and an empty `text` are not invalid.

### Answers

| Status | Code | When |
|---|---|---|
| 201 | — | the product exists, every field is valid and the author has no review of that product yet: the body is the new review, nothing else |
| 400 | `VALIDATION` | the product exists and at least one field is invalid; `fields` has one message per invalid field; nothing is created |
| 400 | `INVALID_JSON` | the body has `Content-Type: application/json` and is not valid JSON, or its top level is not an object (`[]`, `"x"`, `5`, `null`); this wins over every answer below it, also for an unknown product |
| 404 | `NOT_FOUND` | the product id is not one of the eight, even when the body is invalid; message `Product not found.` |
| 409 | `CONFLICT` | the fields are valid and the author already has a review of this product; nothing is created |
| 413 | `PAYLOAD_TOO_LARGE` | the body has `Content-Type: application/json` and is more than 102 400 bytes (no example that can be sent: see the last section) |
| 500 | `INTERNAL` | an unexpected error (no example: see the last section) |

### Examples

#### Example create-1

A valid review. It is the first review created, so its id is `r4`.

```http
POST /api/products/tote/reviews
Content-Type: application/json

{"author": "An", "rating": 5, "text": "Sturdy."}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"id": "r4", "productId": "tote", "author": "An", "rating": 5, "text": "Sturdy.", "createdAt": "…"}
```

#### Example ignored-fields

`id`, `productId`, `createdAt`, `average` and any other field of the body are
ignored: the id is the next one (`r5`), `productId` comes from the path.

```http
POST /api/products/tote/reviews
Content-Type: application/json

{"author": "Binh", "rating": 5, "text": "Roomy.", "id": "r99", "productId": "cap", "createdAt": "2020-01-01T00:00:00.000Z", "average": 1}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"id": "r5", "productId": "tote", "author": "Binh", "rating": 5, "text": "Roomy.", "createdAt": "…"}
```

#### Example D2-a

`text` is missing: the review is created and `text` is stored as `""`.

```http
POST /api/products/hoodie/reviews
Content-Type: application/json

{"author": "Chi", "rating": 4}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"id": "r6", "productId": "hoodie", "author": "Chi", "rating": 4, "text": "", "createdAt": "…"}
```

#### Example D2-b

The spaces at the start and the end of `text` are removed before it is stored.

```http
POST /api/products/somi/reviews
Content-Type: application/json

{"author": "Chi", "rating": 4, "text": "   Very good.  "}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"id": "r7", "productId": "somi", "author": "Chi", "rating": 4, "text": "Very good.", "createdAt": "…"}
```

#### Example D2-c

An empty `text` is valid.

```http
POST /api/products/socks/reviews
Content-Type: application/json

{"author": "Chi", "rating": 5, "text": ""}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"id": "r8", "productId": "socks", "author": "Chi", "rating": 5, "text": "", "createdAt": "…"}
```

#### Example D2-d

`"text": null` is not a string: `400`, a message for `text` only. Nothing is
created, so the next id is still `r9`.

```http
POST /api/products/cap/reviews
Content-Type: application/json

{"author": "Dung", "rating": 4, "text": null}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "The review has invalid fields.", "fields": {"text": "Must be a string of at most 500 characters."}}}
```

#### Example validation-1

The string `"5"` is not a rating. Only `rating` is named: `An` is a valid author
(a conflict is checked after the fields, and `An` already reviewed `tote` in
`create-1`), and `text` is valid.

```http
POST /api/products/tote/reviews
Content-Type: application/json

{"author": "An", "rating": "5", "text": "Nice."}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "The review has invalid fields.", "fields": {"rating": "Must be a whole number from 1 to 5."}}}
```

#### Example validation-all

Every invalid field has its own message, not only the first one: an author of
spaces only, a string rating, a number as `text`.

```http
POST /api/products/cap/reviews
Content-Type: application/json

{"author": "   ", "rating": "5", "text": 7}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "The review has invalid fields.", "fields": {"author": "Must be a string of 1 to 60 characters.", "rating": "Must be a whole number from 1 to 5.", "text": "Must be a string of at most 500 characters."}}}
```

#### Example D3-a

The author is stored as sent, with only the spaces removed: ` AN ` is stored
as `AN`, with its capitals. This is the next id, `r9`. (`An` also reviewed
`tote` in `create-1`: another product is allowed.)

```http
POST /api/products/tshirt/reviews
Content-Type: application/json

{"author": " AN ", "rating": 3, "text": "Fine."}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"id": "r9", "productId": "tshirt", "author": "AN", "rating": 3, "text": "Fine.", "createdAt": "…"}
```

#### Example D3-b

`An` is the same author as `AN` on the same product: `409`.

```http
POST /api/products/tshirt/reviews
Content-Type: application/json

{"author": "An", "rating": 5, "text": "Again."}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "CONFLICT", "message": "This author has already reviewed this product."}}
```

#### Example D3-c

`an` is the same author too.

```http
POST /api/products/tshirt/reviews
Content-Type: application/json

{"author": "an", "rating": 2, "text": "Once more."}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "CONFLICT", "message": "This author has already reviewed this product."}}
```

#### Example product-unknown

A valid review for a product that does not exist.

```http
POST /api/products/nope/reviews
Content-Type: application/json

{"author": "An", "rating": 5, "text": "Hi."}
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json

{"error": {"code": "NOT_FOUND", "message": "Product not found."}}
```

#### Example D5-a

The product is checked before the fields: an invalid body sent to an unknown
product answers `404`, not `400`.

```http
POST /api/products/nope/reviews
Content-Type: application/json

{"author": "", "rating": "5"}
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json

{"error": {"code": "NOT_FOUND", "message": "Product not found."}}
```

#### Example D5-b

A body that is not valid JSON is read before the route: `400 INVALID_JSON`,
even for an unknown product.

```http
POST /api/products/nope/reviews
Content-Type: application/json

{"author": "An", "rating": 5
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "INVALID_JSON", "message": "The request body is not valid JSON."}}
```

#### Example malformed-json

The same malformed body sent to a product that exists. The answer is an error
in the usual shape, not an HTML page, and nothing is created.

```http
POST /api/products/cap/reviews
Content-Type: application/json

{"author": "An", "rating": 5,
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "INVALID_JSON", "message": "The request body is not valid JSON."}}
```

#### Example not-an-object

A body that is valid JSON but whose top level is not an object (`[]`) is
`INVALID_JSON` too, with its own message.

```http
POST /api/products/cap/reviews
Content-Type: application/json

[]
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "INVALID_JSON", "message": "The request body must be a JSON object."}}
```

#### Example null-body

`null` is valid JSON, and not an object: `INVALID_JSON`.

```http
POST /api/products/cap/reviews
Content-Type: application/json

null
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "INVALID_JSON", "message": "The request body must be a JSON object."}}
```

#### Example no-body

A `POST` with no body is read as `{}`: `author` and `rating` are missing
(`text` is optional, so it is not named).

```http
POST /api/products/cap/reviews
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "The review has invalid fields.", "fields": {"author": "Must be a string of 1 to 60 characters.", "rating": "Must be a whole number from 1 to 5."}}}
```

#### Example other-content-type

A body whose `Content-Type` is not `application/json` is not read: it is the
body `{}`, even when the text looks like a valid review.

```http
POST /api/products/cap/reviews
Content-Type: text/plain

{"author": "An", "rating": 5, "text": "Nice."}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "The review has invalid fields.", "fields": {"author": "Must be a string of 1 to 60 characters.", "rating": "Must be a whole number from 1 to 5."}}}
```

---

## GET /api/products/:id/rating

How many reviews a product has, and their average.

### Request

| Name | Type | Required | Limits | Default |
|---|---|---|---|---|
| `id` (path) | string | yes | one of the eight product ids, case-sensitive | — |

Any query parameter is ignored. The content of a request body is ignored; a
malformed JSON body still answers `400 INVALID_JSON` (see *Body* in
[`README.md`](README.md)), because the body is read before the route.

The answer `200` has exactly these three fields:

| Field | Type | Meaning |
|---|---|---|
| `productId` | string | the `:id` of the path |
| `count` | number | how many reviews the product has now; `0` when it has none |
| `average` | number or `null` | `round(100 × sum ÷ count) ÷ 100` of the ratings of the reviews it has now (`4.33` for 3, 5, 5; `4.5` for 5, 4; `4` for 3, 5); `null` when `count` is 0 |

Both are computed from the reviews the server holds at the time of the request.

### Answers

| Status | Code | When |
|---|---|---|
| 200 | — | the product exists; `{"productId": …, "count": …, "average": …}` |
| 400 | `INVALID_JSON` | the request carries a body of `Content-Type: application/json` that is not valid JSON or not an object (no example: a `GET` has no body) |
| 404 | `NOT_FOUND` | the product id is not one of the eight; message `Product not found.` |
| 413 | `PAYLOAD_TOO_LARGE` | the request carries a body of `Content-Type: application/json` of more than 102 400 bytes (no example: see the last section) |
| 500 | `INTERNAL` | an unexpected error (no example: see the last section) |

### Examples

#### Example rating-1

`tote` has the ratings 3 (`r3`), 5 (`r4`) and 5 (`r5`): 13 ÷ 3 rounded to two
decimals is `4.33`.

```http
GET /api/products/tote/rating
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"productId": "tote", "count": 3, "average": 4.33}
```

#### Example rating-2

`cap` has only the seed reviews, 5 and 4: `4.5`.

```http
GET /api/products/cap/rating
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"productId": "cap", "count": 2, "average": 4.5}
```

#### Example rating-3

`hoodie` has one review, of 4: the average is the JSON number `4`.

```http
GET /api/products/hoodie/rating
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"productId": "hoodie", "count": 1, "average": 4}
```

#### Example D4-a

`scarf` never had a review: `count` is 0 and `average` is `null`, not `0`.

```http
GET /api/products/scarf/rating
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"productId": "scarf", "count": 0, "average": null}
```

#### Example rating-unknown

```http
GET /api/products/nope/rating
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json

{"error": {"code": "NOT_FOUND", "message": "Product not found."}}
```

---

## DELETE /api/reviews/:id

Removes one review.

### Request

| Name | Type | Required | Limits | Default |
|---|---|---|---|---|
| `id` (path) | string | yes | the id of a review that exists now (`r1`, `r4`, …), case-sensitive | — |

Any query parameter is ignored. There is no body field: a body of
`Content-Type: application/json` is still read first, as for every request.

After a delete, the review is no longer in the list of its product, no longer
counts in the rating of its product, and its author can review that product
again. Its id is never given to another review.

### Answers

| Status | Code | When |
|---|---|---|
| 204 | — | the review existed and is removed; no body, and no `Content-Type` |
| 400 | `INVALID_JSON` | the request has a body of `Content-Type: application/json` that is not valid JSON or not an object; nothing is deleted |
| 404 | `NOT_FOUND` | no review has this id: it never existed, or it was deleted; message `Review not found.` |
| 413 | `PAYLOAD_TOO_LARGE` | the request has a body of `Content-Type: application/json` of more than 102 400 bytes (no example: see the last section) |
| 500 | `INTERNAL` | an unexpected error (no example: see the last section) |

### Examples

#### Example delete-invalid-json

The body is read before the route: a malformed body answers `400 INVALID_JSON`
and the review `r9` is not deleted (it is deleted in `delete-2`).

```http
DELETE /api/reviews/r9
Content-Type: application/json

{
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "INVALID_JSON", "message": "The request body is not valid JSON."}}
```

#### Example delete-1

`r4` is the review of `An` on `tote`. `204`: no body.

```http
DELETE /api/reviews/r4
```

```http
HTTP/1.1 204 No Content
```

#### Example delete-twice

A review that no longer exists is `404`.

```http
DELETE /api/reviews/r4
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json

{"error": {"code": "NOT_FOUND", "message": "Review not found."}}
```

#### Example delete-case

Review ids are case-sensitive: `R1` is not `r1`, and `r1` is still there.

```http
DELETE /api/reviews/R1
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json

{"error": {"code": "NOT_FOUND", "message": "Review not found."}}
```

#### Example after-delete-rating

`r4` (5) no longer counts: `tote` has `r3` (3) and `r5` (5), so `count` is 2 and
`average` is `4`.

```http
GET /api/products/tote/rating
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"productId": "tote", "count": 2, "average": 4}
```

#### Example after-delete-list

`r4` is gone from the list; the newest review is `r5`, then the seed review `r3`.

```http
GET /api/products/tote/reviews
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "reviews": [
    {"id": "r5", "productId": "tote", "author": "Binh", "rating": 5, "text": "Roomy.", "createdAt": "…"},
    {"id": "r3", "productId": "tote", "author": "Huy", "rating": 3, "text": "Strong canvas, but the handles are short.", "createdAt": "2026-11-08T07:05:00.000Z"}
  ],
  "page": 1,
  "limit": 10,
  "total": 2
}
```

#### Example id-not-reused

`An` can review `tote` again. The new id is `r10`: the id `r4` of the deleted
review is not used again.

```http
POST /api/products/tote/reviews
Content-Type: application/json

{"author": "An", "rating": 5, "text": "Back again."}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"id": "r10", "productId": "tote", "author": "An", "rating": 5, "text": "Back again.", "createdAt": "…"}
```

#### Example delete-2

`r9` is the review of ` AN ` on `tshirt`, the only one of that product.

```http
DELETE /api/reviews/r9
```

```http
HTTP/1.1 204 No Content
```

#### Example D4-b

`tshirt` has no review left: `count` is 0 and `average` is `null`.

```http
GET /api/products/tshirt/rating
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"productId": "tshirt", "count": 0, "average": null}
```

---

## Requests that match no endpoint, and answers no example can send

The examples below are in `text` blocks, not `http` blocks: their method and
path are not in the endpoint table, or the request cannot be written out.
They are not sent.

#### Example no-endpoint-a

Any other path under `/api`: `404 NOT_FOUND` in the error shape.

```text
GET /api/nope
```

```text
HTTP/1.1 404 Not Found
Content-Type: application/json

{"error": {"code": "NOT_FOUND", "message": "Endpoint not found."}}
```

#### Example no-endpoint-b

A path that is not under `/api` answers the same.

```text
GET /nope
```

```text
HTTP/1.1 404 Not Found
Content-Type: application/json

{"error": {"code": "NOT_FOUND", "message": "Endpoint not found."}}
```

#### Example no-endpoint-c

A path of the table with a method that is not in the table. Here `GET` on a
review is not an endpoint (only `DELETE` is): `404`, not `405`.

```text
GET /api/reviews/r1
```

```text
HTTP/1.1 404 Not Found
Content-Type: application/json

{"error": {"code": "NOT_FOUND", "message": "Endpoint not found."}}
```

#### Example no-endpoint-d

```text
PUT /api/products/cap/reviews
Content-Type: application/json

{"author": "An", "rating": 5}
```

```text
HTTP/1.1 404 Not Found
Content-Type: application/json

{"error": {"code": "NOT_FOUND", "message": "Endpoint not found."}}
```

#### Example no-endpoint-e

`OPTIONS` is not a method of the table: `404`, not a list of allowed methods.

```text
OPTIONS /api/products/cap/reviews
```

```text
HTTP/1.1 404 Not Found
Content-Type: application/json

{"error": {"code": "NOT_FOUND", "message": "Endpoint not found."}}
```

#### Example too-large

A body of `Content-Type: application/json` of more than 102 400 bytes (100 kB)
answers `413` before anything else is checked. The body is not written out
here.

```text
POST /api/products/cap/reviews
Content-Type: application/json

(a body of 102 401 bytes)
```

```text
HTTP/1.1 413 Payload Too Large
Content-Type: application/json

{"error": {"code": "PAYLOAD_TOO_LARGE", "message": "The request body is larger than 100 kB."}}
```

#### Example internal

An error nobody foresaw answers `500` in the error shape, with no stack trace
and no HTML. No request is written for it: it has no cause the spec can name.

```text
HTTP/1.1 500 Internal Server Error
Content-Type: application/json

{"error": {"code": "INTERNAL", "message": "Something went wrong on the server."}}
```

## Changes

- 2026-11-26 — `page`: limits and the *Messages* row now say from 1 to
  9007199254740991, and example D1-h (`?page=9007199254740992` → `400`) is
  new. Before, a `page` past what a JSON number holds exactly was valid and
  the answer's `page` was wrong or `null`. Found by the assistant in request 1.
- 2026-11-26 — the date of the line above first said 2026-11-27 by mistake;
  corrected to the day of its commit, `e06a09d`. No rule changed.

