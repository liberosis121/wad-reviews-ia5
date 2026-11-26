# Final runs

On commit `4a3d92c`, 2026-11-26 23:51 local time, Node v24.16.0, Windows 11.
Each contract-check ran on a freshly started `npm start` (port 3001), after
`GET /api/health` answered `{"ok":true}`.

## 1. `node --test checks/reviews.test.js`

```text
  ✔ C1 (R1, R3, R4) a fresh server lists the two seed reviews of cap, newest first (470.2993ms)
  ✔ C2 (R4) a product with no reviews answers 200 with an empty list (390.3063ms)
  ✔ C3 (R4) the review created last comes first (385.473ms)
  ✔ C4 (R4) limit and page cut the list; a page past the end is empty (370.1562ms)
  ✔ C5 (R4) 10 reviews by default, never more than 50 (448.7652ms)
✔ listing reviews (2067.3457ms)
  ✔ C6 (R5, R6) a valid review answers 201 with the review, and it is listed first (373.7518ms)
  ✔ C7 (R6) id, productId, createdAt and other fields sent in the body are ignored (477.9852ms)
  ✔ C8 (R5) the string "5" is not a rating — 400 VALIDATION, nothing created (490.6072ms)
  ✔ C9 (R5) 0, 6, 4.5, null and a missing rating are refused (483.1441ms)
  ✔ C10 (R5) author: missing, only spaces, 61 characters, or not a string are refused; 60 is fine (374.0799ms)
  ✔ C11 (R5) text: 501 characters or not a string are refused; 500 is fine (369.8935ms)
  ✔ C12 (R5) every invalid field gets its own message, not only the first (364.3203ms)
  ✔ C13 (R7) a second review by the same author answers 409 CONFLICT (365.468ms)
  ✔ C14 (R7) the same author may review another product (476.664ms)
✔ adding a review (3777.3414ms)
  ✔ C15 (R8) count and average of the seed reviews (366.0453ms)
  ✔ C16 (R8) the average follows new reviews, rounded to 2 decimals (389.0205ms)
  ✔ C17 (R8) a product with no reviews has count 0 (average: decision D4) (355.3673ms)
✔ rating (1110.8574ms)
  ✔ C18 (R9) DELETE answers 204 with no body; the review leaves the list and the rating (362.2101ms)
  ✔ C19 (R9) a review deleted twice, or never created, answers 404 NOT_FOUND (360.2649ms)
  ✔ C20 (R7, R9) after a delete the author may review that product again (369.493ms)
  ✔ C21 (R9) review ids are unique and never reused after a delete (374.6974ms)
✔ removing a review (1467.2852ms)
  ✔ C22 (R10) an unknown product answers 404 NOT_FOUND on the three product endpoints (380.836ms)
  ✔ C23 (R11) a body that is not JSON answers 400 INVALID_JSON, as JSON (362.6192ms)
  ✔ C24 (R12) an unknown path under /api answers 404 NOT_FOUND, as JSON (365.0406ms)
✔ errors (1108.928ms)
ℹ tests 24
ℹ suites 5
ℹ pass 24
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 9673.717
```

## 2. `node tools/contract-check.mjs` (fresh server)

```text
INFO  FRONTEND.md  no "Demo accounts" section in FRONTEND.md or BACKEND.md: examples with {{token:…}} cannot be sent
contract-check — 49 example(s) in 2 file(s) of docs\api, sent to http://localhost:3001
sign-in example: none found

PASS  reviews.md:53  GET /api/health → 200 (84 ms)
PASS  reviews.md:126  GET /api/products/cap/reviews → 200 (4 ms)
PASS  reviews.md:149  GET /api/products/cap/reviews?limit=1 → 200 (2 ms)
PASS  reviews.md:171  GET /api/products/cap/reviews?limit=1&page=2 → 200 (2 ms)
PASS  reviews.md:193  GET /api/products/cap/reviews?page=3 → 200 (2 ms)
PASS  reviews.md:208  GET /api/products/hoodie/reviews → 200 (2 ms)
PASS  reviews.md:223  GET /api/products/cap/reviews?sort=oldest&limit=1 → 200 (2 ms)
PASS  reviews.md:245  GET /api/products/cap/reviews?limit=0 → 400 (2 ms)
PASS  reviews.md:260  GET /api/products/cap/reviews?page=-1 → 400 (3 ms)
PASS  reviews.md:275  GET /api/products/cap/reviews?limit=abc&page=2.5 → 400 (2 ms)
PASS  reviews.md:290  GET /api/products/cap/reviews?limit=100 → 400 (1 ms)
PASS  reviews.md:305  GET /api/products/cap/reviews?limit= → 400 (2 ms)
PASS  reviews.md:320  GET /api/products/cap/reviews?page=1&page=2 → 400 (1 ms)
PASS  reviews.md:336  GET /api/products/cap/reviews?page=9007199254740992 → 400 (1 ms)
PASS  reviews.md:351  GET /api/products/CAP/reviews → 404 (2 ms)
PASS  reviews.md:367  GET /api/products/nope/reviews?limit=0 → 404 (1 ms)
PASS  reviews.md:440  POST /api/products/tote/reviews → 201 (6 ms)
PASS  reviews.md:459  POST /api/products/tote/reviews → 201 (2 ms)
PASS  reviews.md:477  POST /api/products/hoodie/reviews → 201 (2 ms)
PASS  reviews.md:495  POST /api/products/somi/reviews → 201 (3 ms)
PASS  reviews.md:513  POST /api/products/socks/reviews → 201 (2 ms)
PASS  reviews.md:532  POST /api/products/cap/reviews → 400 (2 ms)
PASS  reviews.md:552  POST /api/products/tote/reviews → 400 (2 ms)
PASS  reviews.md:571  POST /api/products/cap/reviews → 400 (1 ms)
PASS  reviews.md:591  POST /api/products/tshirt/reviews → 201 (2 ms)
PASS  reviews.md:609  POST /api/products/tshirt/reviews → 409 (2 ms)
PASS  reviews.md:627  POST /api/products/tshirt/reviews → 409 (2 ms)
PASS  reviews.md:645  POST /api/products/nope/reviews → 404 (1 ms)
PASS  reviews.md:664  POST /api/products/nope/reviews → 404 (2 ms)
PASS  reviews.md:683  POST /api/products/nope/reviews → 400 (2 ms)
PASS  reviews.md:702  POST /api/products/cap/reviews → 400 (2 ms)
PASS  reviews.md:721  POST /api/products/cap/reviews → 400 (2 ms)
PASS  reviews.md:739  POST /api/products/cap/reviews → 400 (2 ms)
PASS  reviews.md:758  POST /api/products/cap/reviews → 400 (1 ms)
PASS  reviews.md:774  POST /api/products/cap/reviews → 400 (4 ms)
PASS  reviews.md:831  GET /api/products/tote/rating → 200 (2 ms)
PASS  reviews.md:846  GET /api/products/cap/rating → 200 (2 ms)
PASS  reviews.md:861  GET /api/products/hoodie/rating → 200 (1 ms)
PASS  reviews.md:876  GET /api/products/scarf/rating → 200 (1 ms)
PASS  reviews.md:889  GET /api/products/nope/rating → 404 (1 ms)
PASS  reviews.md:936  DELETE /api/reviews/r9 → 400 (4 ms)
PASS  reviews.md:954  DELETE /api/reviews/r4 → 204 (2 ms)
PASS  reviews.md:966  DELETE /api/reviews/r4 → 404 (3 ms)
PASS  reviews.md:981  DELETE /api/reviews/R1 → 404 (1 ms)
PASS  reviews.md:997  GET /api/products/tote/rating → 200 (1 ms)
PASS  reviews.md:1012  GET /api/products/tote/reviews → 200 (1 ms)
PASS  reviews.md:1036  POST /api/products/tote/reviews → 201 (2 ms)
PASS  reviews.md:1054  DELETE /api/reviews/r9 → 204 (1 ms)
PASS  reviews.md:1066  GET /api/products/tshirt/rating → 200 (1 ms)

PASS  README.md  every endpoint in the table has an example (5/5)

49/49 examples answered as written; 0 FAIL line(s)
```

## 3. `node tools/contract-check.mjs --strict-values` (restarted, fresh server)

```text
INFO  FRONTEND.md  no "Demo accounts" section in FRONTEND.md or BACKEND.md: examples with {{token:…}} cannot be sent
contract-check — 49 example(s) in 2 file(s) of docs\api, sent to http://localhost:3001
sign-in example: none found


PASS  README.md  every endpoint in the table has an example (5/5)

49/49 examples answered as written; 0 FAIL line(s)
```

Only the summary lines are kept above: every one of the 49 example lines is `PASS`, and none has a `value` line.

## 4. `git diff 78f0106 --stat -- checks tools src/data.js package.json package-lock.json`

```text
(nothing)
```

## 5. `node evidence/probe.mjs .` — the cases no check and no example sends

```text
ok    D1 ?limit=0 → 400 {"error":{"code":"VALIDATION","message":"The query has invalid parameters.","fields":{"limit":"Must be a whole number from 1 to 50."}}} 
ok    D1 ?limit=-1 → 400 {"error":{"code":"VALIDATION","message":"The query has invalid parameters.","fields":{"limit":"Must be a whole number from 1 to 50."}}} 
ok    D1 ?limit=abc → 400 {"error":{"code":"VALIDATION","message":"The query has invalid parameters.","fields":{"limit":"Must be a whole number from 1 to 50."}}} 
ok    D1 ?limit=2.5 → 400 {"error":{"code":"VALIDATION","message":"The query has invalid parameters.","fields":{"limit":"Must be a whole number from 1 to 50."}}} 
ok    D1 ?limit=100 → 400 {"error":{"code":"VALIDATION","message":"The query has invalid parameters.","fields":{"limit":"Must be a whole number from 1 to 50."}}} 
ok    D1 ?limit=51 → 400 {"error":{"code":"VALIDATION","message":"The query has invalid parameters.","fields":{"limit":"Must be a whole number from 1 to 50."}}} 
ok    D1 ?limit= → 400 {"error":{"code":"VALIDATION","message":"The query has invalid parameters.","fields":{"limit":"Must be a whole number from 1 to 50."}}} 
ok    D1 ?limit=1&limit=2 → 400 {"error":{"code":"VALIDATION","message":"The query has invalid parameters.","fields":{"limit":"Must be a whole number from 1 to 50."}}} 
ok    D1 ?limit=+5 → 400 {"error":{"code":"VALIDATION","message":"The query has invalid parameters.","fields":{"limit":"Must be a whole number from 1 to 50."}}} 
ok    D1 ?limit=%205 → 400 {"error":{"code":"VALIDATION","message":"The query has invalid parameters.","fields":{"limit":"Must be a whole number from 1 to 50."}}} 
ok    D1 ?limit=1e1 → 400 {"error":{"code":"VALIDATION","message":"The query has invalid parameters.","fields":{"limit":"Must be a whole number from 1 to 50."}}} 
ok    D1 ?limit=0x5 → 400 {"error":{"code":"VALIDATION","message":"The query has invalid parameters.","fields":{"limit":"Must be a whole number from 1 to 50."}}} 
ok    D1 ?page=0 → 400 {"error":{"code":"VALIDATION","message":"The query has invalid parameters.","fields":{"page":"Must be a whole number from 1 up."}}} 
ok    D1 ?page=-1 → 400 {"error":{"code":"VALIDATION","message":"The query has invalid parameters.","fields":{"page":"Must be a whole number from 1 up."}}} 
ok    D1 ?page=abc → 400 {"error":{"code":"VALIDATION","message":"The query has invalid parameters.","fields":{"page":"Must be a whole number from 1 up."}}} 
ok    D1 ?page=2.5 → 400 {"error":{"code":"VALIDATION","message":"The query has invalid parameters.","fields":{"page":"Must be a whole number from 1 up."}}} 
ok    D1 ?page= → 400 {"error":{"code":"VALIDATION","message":"The query has invalid parameters.","fields":{"page":"Must be a whole number from 1 up."}}} 
ok    D1 ?page=1&page=2 → 400 {"error":{"code":"VALIDATION","message":"The query has invalid parameters.","fields":{"page":"Must be a whole number from 1 up."}}} 
ok    D1 both bad → 400 {"error":{"code":"VALIDATION","message":"The query has invalid parameters.","fields":{"limit":"Must be a whole number from 1 to 50.","page": 
ok    D1 limit=50 → 200 {"reviews":[{"id":"r2","productId":"cap","author":"Lan","rating":4,"text":"Good colour, a little small.","createdAt":"2026-11-05T10:40:00.00 
ok    D1 limit=1 → 200 {"reviews":[{"id":"r2","productId":"cap","author":"Lan","rating":4,"text":"Good colour, a little small.","createdAt":"2026-11-05T10:40:00.00 
ok    D1 page=999 → 200 {"reviews":[],"page":999,"limit":10,"total":2} 
ok    D1 leading zero limit=05 → 200 {"reviews":[{"id":"r2","productId":"cap","author":"Lan","rating":4,"text":"Good colour, a little small.","createdAt":"2026-11-05T10:40:00.00 
ok    unknown query ignored → 200 {"reviews":[{"id":"r2","productId":"cap","author":"Lan","rating":4,"text":"Good colour, a little small.","createdAt":"2026-11-05T10:40:00.00 
ok    D5-ish bad limit, unknown product → 404 {"error":{"code":"NOT_FOUND","message":"Product not found."}} 
ok    D2 text missing → 201 {"id":"r4","productId":"jacket","author":"T1","rating":3,"text":"","createdAt":"2026-11-26T16:51:34.043Z"} 
ok    D2 text empty → 201 {"id":"r5","productId":"jacket","author":"T2","rating":3,"text":"","createdAt":"2026-11-26T16:51:34.045Z"} 
ok    D2 text trimmed → 201 {"id":"r6","productId":"jacket","author":"T3","rating":3,"text":"hi","createdAt":"2026-11-26T16:51:34.047Z"} 
ok    D2 text 500+spaces → 201 {"id":"r7","productId":"jacket","author":"T4","rating":3,"text":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa 
ok    D2 text null → 400 {"error":{"code":"VALIDATION","message":"The review has invalid fields.","fields":{"text":"Must be a string of at most 500 characters."}}} 
ok    D2 text array → 400 {"error":{"code":"VALIDATION","message":"The review has invalid fields.","fields":{"text":"Must be a string of at most 500 characters."}}} 
ok    code points: 500 emoji → 201 {"id":"r8","productId":"jacket","author":"T6","rating":3,"text":"😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀� 
ok    code points: 60 emoji author → 201 {"id":"r9","productId":"jacket","author":"😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀 
ok    code points: 61 emoji author → 400 {"error":{"code":"VALIDATION","message":"The review has invalid fields.","fields":{"author":"Must be a string of 1 to 60 characters."}}} 
ok    D3 An → 201 {"id":"r10","productId":"scarf","author":"An","rating":5,"text":"","createdAt":"2026-11-26T16:51:34.059Z"} 
ok    D3 an → 409 {"error":{"code":"CONFLICT","message":"This author has already reviewed this product."}} 
ok    D3 " AN " → 409 {"error":{"code":"CONFLICT","message":"This author has already reviewed this product."}} 
ok    D3 minh on cap → 409 {"error":{"code":"CONFLICT","message":"This author has already reviewed this product."}} 
ok    D3 invalid + conflict → 400 first → 400 {"error":{"code":"VALIDATION","message":"The review has invalid fields.","fields":{"rating":"Must be a whole number from 1 to 5."}}} 
ok    D4 empty rating → 200 {"productId":"somi","count":0,"average":null} 
ok    D5 unknown product, invalid body → 404 {"error":{"code":"NOT_FOUND","message":"Product not found."}} 
ok    D5 unknown product, bad JSON → 400 {"error":{"code":"INVALID_JSON","message":"The request body is not valid JSON."}} 
ok    top-level [] → 400 {"error":{"code":"INVALID_JSON","message":"The request body must be a JSON object."}} 
ok    top-level "x" → 400 {"error":{"code":"INVALID_JSON","message":"The request body must be a JSON object."}} 
ok    top-level 5 → 400 {"error":{"code":"INVALID_JSON","message":"The request body must be a JSON object."}} 
ok    top-level null → 400 {"error":{"code":"INVALID_JSON","message":"The request body must be a JSON object."}} 
ok    top-level [{"author":"A","rating":5}] → 400 {"error":{"code":"INVALID_JSON","message":"The request body must be a JSON object."}} 
ok    no body → 400 {"error":{"code":"VALIDATION","message":"The review has invalid fields.","fields":{"author":"Must be a string of 1 to 60 characters.","ratin 
ok    text/plain body → 400 {"error":{"code":"VALIDATION","message":"The review has invalid fields.","fields":{"author":"Must be a string of 1 to 60 characters.","ratin 
ok    too large → 413 {"error":{"code":"PAYLOAD_TOO_LARGE","message":"The request body is larger than 100 kB."}} 
ok    rating 5.0 → 201 {"id":"r11","productId":"socks","author":"Five","rating":5,"text":"","createdAt":"2026-11-26T16:51:34.082Z"} 
ok    rating true → 400 {"error":{"code":"VALIDATION","message":"The review has invalid fields.","fields":{"rating":"Must be a whole number from 1 to 5."}}} 
ok    author null → 400 {"error":{"code":"VALIDATION","message":"The review has invalid fields.","fields":{"author":"Must be a string of 1 to 60 characters."}}} 
ok    GET /api/nope → 404 {"error":{"code":"NOT_FOUND","message":"Endpoint not found."}} 
ok    GET / → 404 {"error":{"code":"NOT_FOUND","message":"Endpoint not found."}} 
ok    PUT /api/reviews/r1 → 404 {"error":{"code":"NOT_FOUND","message":"Endpoint not found."}} 
ok    DELETE /api/products/cap/reviews → 404 {"error":{"code":"NOT_FOUND","message":"Endpoint not found."}} 
ok    POST /api/products/cap/rating → 404 {"error":{"code":"NOT_FOUND","message":"Endpoint not found."}} 
ok    CAP case-sensitive → 404 {"error":{"code":"NOT_FOUND","message":"Product not found."}} 
ok    GET /api/reviews/r1 (no such route) → 404 {"error":{"code":"NOT_FOUND","message":"Endpoint not found."}} 
ok    bad JSON on unknown path → 400 {"error":{"code":"INVALID_JSON","message":"The request body is not valid JSON."}} 
ok    OPTIONS → 404 JSON → 404 {"error":{"code":"NOT_FOUND","message":"Endpoint not found."}} 
ok    HEAD /api/health → 200
ok    trailing slash list → 200 {"reviews":[{"id":"r2","productId":"cap","author":"Lan","rating":4,"text":"Good colour, a little small.","createdAt":"2026-11-05T10:40:00.00 
ok    trailing slash rating → 200 {"productId":"cap","count":2,"average":4.5} 
ok    DELETE with bad JSON body keeps review → 400 {"error":{"code":"INVALID_JSON","message":"The request body is not valid JSON."}} 
ok    r1 still there → 200 {"productId":"cap","count":2,"average":4.5} 
ok    empty JSON body → {} → 400 {"error":{"code":"VALIDATION","message":"The review has invalid fields.","fields":{"author":"Must be a string of 1 to 60 characters.","ratin 
ok    large text/plain body not read → 400 {"error":{"code":"VALIDATION","message":"The review has invalid fields.","fields":{"author":"Must be a string of 1 to 60 characters.","ratin 
ok    Content-Type case + charset → 201 {"id":"r12","productId":"socks","author":"Charset","rating":2,"text":"","createdAt":"2026-11-26T16:51:34.109Z"} 
ok    rating 5e0 → 201 {"id":"r13","productId":"socks","author":"Exp","rating":5,"text":"","createdAt":"2026-11-26T16:51:34.111Z"} 
ok    top-level object msg → 400 {"error":{"code":"INVALID_JSON","message":"The request body must be a JSON object."}} 
ok    too large msg → 413 {"error":{"code":"PAYLOAD_TOO_LARGE","message":"The request body is larger than 100 kB."}} 
ok    exactly 102400 bytes ok → 201 {"id":"r14","productId":"cap","author":"Edge","rating":5,"text":"","createdAt":"2026-11-26T16:51:34.117Z"} 
ok    unknown path msg → 404 {"error":{"code":"NOT_FOUND","message":"Endpoint not found."}} 
ok    unknown review msg → 404 {"error":{"code":"NOT_FOUND","message":"Review not found."}} 
ok    unknown product msg → 404 {"error":{"code":"NOT_FOUND","message":"Product not found."}} 
ok    VALIDATION list msg → 400 {"error":{"code":"VALIDATION","message":"The query has invalid parameters.","fields":{"limit":"Must be a whole number from 1 to 50."}}} 
ok    VALIDATION post msgs → 400 {"error":{"code":"VALIDATION","message":"The review has invalid fields.","fields":{"author":"Must be a string of 1 to 60 characters.","ratin 
ok    CONFLICT msg → 409 {"error":{"code":"CONFLICT","message":"This author has already reviewed this product."}} 
ok    list review keys in order → 200 {"reviews":[{"id":"r14","productId":"cap","author":"Edge","rating":5,"text":"","createdAt":"2026-11-26T16:51:34.117Z"}],"page":1,"limit":1," 
ok    bad %-escape in product id → 404 {"error":{"code":"NOT_FOUND","message":"Product not found."}} 
ok    JSON with charset=latin1 still JSON → 201 {"id":"r15","productId":"socks","author":"Latin","rating":3,"text":"","createdAt":"2026-11-26T16:51:34.127Z"} 
ok    /API/health is not a row → 404 {"error":{"code":"NOT_FOUND","message":"Endpoint not found."}} 
ok    page 9007199254740991 ok → 200 {"reviews":[],"page":9007199254740991,"limit":10,"total":3} 
ok    page 9007199254740992 → 400 → 400 {"error":{"code":"VALIDATION","message":"The query has invalid parameters.","fields":{"page":"Must be a whole number from 1 up."}}} 
ok    page 400 digits → 400 → 400 {"error":{"code":"VALIDATION","message":"The query has invalid parameters.","fields":{"page":"Must be a whole number from 1 up."}}} 
ok    id format → 201 {"id":"r16","productId":"tshirt","author":"Id1","rating":4,"text":"","createdAt":"2026-11-26T16:51:34.132Z"} 
ok    delete it → 204  
ok    same author after delete, new id → 201 {"id":"r17","productId":"tshirt","author":"Id1","rating":4,"text":"","createdAt":"2026-11-26T16:51:34.135Z"} 
ok    rating rounding 1,2,2 → 1.67 → 200 {"productId":"hoodie","count":3,"average":1.67} 
ok    500 never HTML (health ok) → 200 {"ok":true} 

92/92 probes as the spec says; 0 FAIL
```
