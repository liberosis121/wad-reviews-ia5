# AI-LOG.md — IA#5 A REST API from a specification

**Student:** 23120193 — Trần Kim Yến

One entry per request to the assistant, in order, written as the work went.
Times are local (UTC+7), taken from the commits. The commit before a request is
the starting point of its diff.

**Who did what.** All of this ran in Claude Code (desktop app).

- **The assistant** was Claude Sonnet 5.5 at high effort, run as a sub-agent:
  one conversation for the spec draft, one for the implementation and its
  follow-ups. It was given each request word for word (`PROMPT.md`), after one
  framing line: "You are the coding assistant of a student doing a course
  assignment. The request below is the student's, word for word. Follow it
  exactly." It never ran a git command that changes anything.
- **Reviewing it** was Claude Opus 5.5, the main session, on my instructions:
  committing before each request, reading each diff, running `npm test`,
  contract-check (also with `--strict-values`) on a freshly started server and a
  probe of the cases no check sends, and drafting the sentences I sent back. It
  also drafted this log and the self-assessment; I read them against the commits.
- **By hand:** no code. I decided D1–D5 and the other rules listed in the spec
  request, the review edits of the spec, and what to keep, change or reject.

---

## 2026-11-26 23:34 — set-up (no assistant)
- **Tool:** none; Claude Code ran the commands.
- **Did:** unzipped `ia5-starter.zip` and committed it untouched as `78f0106 starter`;
  `npm install`; `npm test` showed `ℹ pass 0`, `ℹ fail 24`, as the README says.
  Created the private repository `liberosis121/wad-reviews-ia5` and pushed the starter.

## 2026-11-26 23:35 — S: the spec draft
- **Tool:** Claude Code, sub-agent on Claude Sonnet 5.5 (high).
- **Asked for:** the spec in `docs/api/README.md` and `docs/api/reviews.md` from
  `brief-ia5.md`, with my decisions D1–D5 and the extra rules written as rules
  and examples, and examples ordered to be true on a fresh server. The request,
  word for word:

  > Draft the spec of the reviews API in `docs/api/README.md` and `docs/api/reviews.md`, in the project at `D:\HK7\WAD\IA\IA#5\ia5-starter`. Read `brief-ia5.md` (requirements R1–R12), the section "The spec — docs/api/" of `README.md`, `src/data.js`, and `tools/contract-check.mjs` (how examples are read and compared) before you write. Write only those two files: no route, nothing in `src/`, `checks/`, `tools/`, `package.json`, and no git command — I commit.
  >
  > The spec must be enough for someone who has never seen the brief to build the same API. Put every rule in the spec itself, as a rule, a table row or an example.
  >
  > `docs/api/README.md`:
  > - the endpoint table — the five endpoints of the brief, method and path in their own cells, and no other table in this file may have a cell with an HTTP method or a path starting with `/` (contract-check reads every such row as an endpoint);
  > - the review object: the six fields of R3, each with its type, its limits, and who sets it (the client or the server);
  > - the error shape of R2; a table of every `code` with its status and when it is used; and that `fields` appears only with `VALIDATION`, one message per invalid field and nothing for valid ones;
  > - the order in which a request is checked (JSON body, product, fields, conflict), since it decides which error wins;
  > - **Decisions** — D1 to D5, one sentence each that decides (no "may", no "should"), each naming the example of `reviews.md` that shows it (give those examples short headings, e.g. "Example D1-a", and refer to them by name).
  >
  > `docs/api/reviews.md`, one section per endpoint (`GET /api/health` too):
  > - a request table: path parameters, query parameters, body fields — columns name, type, required, limits, default;
  > - an answers table: status, code, when — every success and every error that endpoint can give;
  > - the exact message of every `fields` entry, so the examples can show the true value;
  > - examples: an `http` request block, then the `http` answer block under it. Cover every row of every answers table that a request can reach, the malformed JSON of R11, and at least one example for each of D1–D5. Show R12 (`GET /api/nope`) and anything else whose method and path are not in the endpoint table in a `text` block, not `http`.
  > - At the bottom of each file, `## Changes`, empty for now.
  >
  > My decisions — write them as rules, with examples:
  > - **D1.** `limit` must be a whole number from 1 to 50 and `page` a whole number from 1 up, written as decimal digits only. Anything else — `0`, `-1`, `abc`, `2.5`, `100`, an empty value, the parameter given twice — answers `400 VALIDATION`, with a message in `fields.limit` and/or `fields.page` for each one that is wrong. No fallback value. A missing parameter takes its default.
  > - **D2.** `text` is optional. Missing, it is stored as `""`. It may be empty. Spaces at its start and end are removed before it is measured (at most 500 characters) and stored. `null` or any non-string is a `VALIDATION` error.
  > - **D3.** Authors are compared after trimming and ignoring letter case: `An`, `an` and ` AN ` are the same author for R7 (`409 CONFLICT`). The author is stored as sent, only trimmed.
  > - **D4.** A product with no reviews has `"average": null` and `"count": 0`.
  > - **D5.** The product is checked before the body fields: a `POST` to an unknown product answers `404 NOT_FOUND` even when the body is invalid. A body that is not valid JSON still answers `400 INVALID_JSON` first, because it is read before the route.
  >
  > Also decide in the spec, as rules:
  > - a JSON body whose top level is not an object (`[]`, `"x"`, `5`, `null`) answers `400 INVALID_JSON`;
  > - a `POST` with no body, or with a Content-Type other than `application/json`, is read as `{}`;
  > - a body over 100 kB answers `413 PAYLOAD_TOO_LARGE` in the error shape;
  > - any method and path not in the endpoint table, under `/api` or not, answers `404 NOT_FOUND`; product ids are case-sensitive (`CAP` is unknown); query parameters other than `limit` and `page` are ignored;
  > - lengths are counted in Unicode code points;
  > - review ids are `r` followed by the next whole number, starting at `r4`; clients treat them as opaque strings; they are never reused, not even after a delete;
  > - `average` is `round(100 × sum ÷ count) ÷ 100`, a JSON number (`4.33`, `4.5`, `4`);
  > - newest first means the review created last comes first, ties broken by the order they were created;
  > - an unexpected error answers `500 INTERNAL` in the error shape, never a stack trace or an HTML page.
  >
  > The examples are sent one after the other to a freshly started server, `docs/api/README.md` first and then `reviews.md`, top to bottom, without a restart. Order them so each one is true on a fresh server holding only the seed reviews `r1`, `r2` (on `cap`) and `r3` (on `tote`), and write the real values: `total`, `count`, `average`, the ids of seed reviews and the `fields` messages must be exactly what the server will answer then. Use `…` only for the `id` and `createdAt` of reviews created by an earlier example, and keep track of which ids those will be (`r4`, `r5`, …) so a later `DELETE` example can use them. Think through every example's effect on the ones after it.
  >
  > When you are done, list for me: each decision and its example names, every example in order with the status it expects, and anything in the brief you could not place in the spec.

- **Result:** commit `5322f20`: `README.md` 188 lines, `reviews.md` 1159 lines,
  48 `http` examples and 6 `text` blocks. It tested its draft against a
  throwaway mock server in its scratch folder, outside the project.
- **What I ran:** contract-check against the untouched starter server on port
  3071. It read every block: 48 examples, `PASS README.md every endpoint in the
  table has an example (5/5)`, only `health-1` passing (no route existed yet),
  no "answer block with no request block" line.
- **Kept:** the structure (a request table, a messages table, an answers table
  and examples per endpoint), the exact `message` and `fields` texts, the order
  of the checks, the id story `r4`…`r10` across the examples, and the D1–D5
  examples D1-a…g, D2-a…d, D3-a…c, D4-a/b, D5-a/b.
- **Changed** (my review, commit `fb16963`, before any code):
  - its `413 PAYLOAD_TOO_LARGE` applied to a body of *any* `Content-Type`, while
    the same README said a body of another `Content-Type` is not read: the two
    rules contradicted each other. Now 413 is for `application/json` bodies only.
  - `reviews.md` said "A request body is ignored" for the two `GET` product
    endpoints, while README *Body* says a malformed JSON body answers
    `400 INVALID_JSON` on every request. Reworded: the *content* is ignored, a
    malformed body is still `INVALID_JSON`.
  - it left `HEAD`, `OPTIONS` and a trailing slash open (it said so in its
    report). I decided them: `OPTIONS` is `404 NOT_FOUND` like any method not in
    the table (text example no-endpoint-e), `HEAD` of a `GET` endpoint answers
    as HTTP requires, and `/api/products/cap/reviews/` is the same path.
- **Rejected:** nothing of its draft; the three points above were gaps, not
  wrong rules.

## 2026-11-26 23:43 — R1: implement the spec (`PROMPT.md` request 1)
- **Tool:** Claude Code, a new sub-agent conversation on Claude Sonnet 5.5 (high).
- **Asked for:** implement `docs/api/` as the spec, which wins over anything
  else; do not touch `checks/`, `tools/`, `src/data.js`, `docs/api/`,
  `package.json`; stop and ask where the spec is unclear; done means `npm test`
  24/24 and contract-check clean, also with `--strict-values`. Committed in
  `019efb2` before I sent it.
- **Result:** commit `b64d835`: `src/app.js` plus three new files, `http.js`
  (error shape, body reader), `store.js` (in-memory reviews copied from
  `SEED_REVIEWS`), `validate.js` (fields, `limit`, `page`). It asked nothing.
- **What I ran** on that commit, myself: `npm test` → `ℹ pass 24`, `ℹ fail 0`;
  `npm start` on 3001, fresh, then contract-check → `48/48 examples answered as
  written; 0 FAIL line(s)` and `PASS README.md every endpoint in the table has an
  example (5/5)`; restarted, `--strict-values` → the same, no `value` line; a probe
  of 86 cases no check or example sends (D1 values like `+5`, `1e1`, `0x5`, `05`;
  D2 `null`, arrays, 500 code points with spaces around; D3 `MINH` on `cap`;
  `OPTIONS`, `HEAD`, trailing slash, 413 at 102 401 bytes and 201 at exactly
  102 400, `text/plain` body, `Application/JSON; charset=utf-8`, every exact
  message) → 86/86. `git diff 78f0106 -- checks tools src/data.js package.json`
  prints nothing.
- **Kept:** all of it for now.
- **Changed:** the spec, not the code: it reported that a `page` of decimal
  digits above 2^53 passed "1 up" and came back as another number, or as `null`
  from 309 digits. That was my spec's gap, so I bounded `page` at
  9007199254740991 with a `## Changes` line in both files and example D1-h
  (`e06a09d`). contract-check then failed `reviews.md:336` (200, not 400): the
  next request.
- **Rejected:** nothing. Its two other notes (a byte-order mark is invalid JSON;
  `/api/products//reviews` is "Endpoint not found.") already follow the spec.

## 2026-11-26 23:48 — R2: `page` past 9007199254740991 (`PROMPT.md` request 2)
- **Tool:** Claude Code, the same sub-agent conversation as R1 (Sonnet 5.5, high).
- **Asked for:** one paragraph: contract-check `reviews.md:336` (Example D1-h)
  answers `200` with a list where the spec now says `400 VALIDATION` with
  `fields.page`. Committed in `5910a50` before I sent it.
- **Result:** commit `a7ac625`, one line of `src/validate.js`: the `page`
  maximum went from `Infinity` to `Number.MAX_SAFE_INTEGER`.
- **What I ran:** `npm test` → 24/24; fresh `npm start`, contract-check →
  `49/49 examples answered as written; 0 FAIL line(s)`, 5/5 endpoints; again
  with `--strict-values` → the same; the probe, now 92 cases with
  `page=9007199254740991` (200), `9007199254740992` and 400 digits (400) →
  92/92.
- **Kept:** the change as it came.
- **Changed:** nothing in the code. My own slip: the two `## Changes` lines of
  `e06a09d` were dated 2026-11-27, the commit is 2026-11-26; corrected with a
  line saying so (`spec: correct the date…`).
- **Rejected:** —

## 2026-11-26 — final review (no request sent)
- **Tool:** Claude Code (Opus 5.5, main session), reading only.
- **Read:** all of `src/` against *The order of the checks*: `readBody` is the
  first middleware (check 1), `dispatch` matches only the five rows (2),
  `requireProduct` / `hasReview` open each handler (3), `validateReview` and
  `validateListQuery` collect every invalid field (4), `hasAuthor` comes last
  (5). `store.js` copies `SEED_REVIEWS` and never mutates `src/data.js`.
- **Considered and rejected — asking for a rewrite on Express's own router and
  `express.json()`.** The assistant wrote its own small router and body reader.
  I weighed asking for `app.get`/`app.post`/`app.delete` and `express.json()`
  instead, the way session 9 shows it, but two cases of my spec would then need
  extra code to stay true: `express.json()` answers `415` to a JSON body with a
  non-UTF charset, where the spec ignores `charset`, and Express's router fails
  on a path with a bad `%` escape (`/api/products/%ZZ/reviews`), where the
  spec says `404 Product not found.`. Both are in the probe and pass now. The
  hand-written reader follows README *Body* rule by rule and I can explain each
  line, so I kept it and sent no request.
- **Evidence kept in the repository:** `evidence/probe.mjs` (the 92 cases) and
  `evidence/runs.md` (the output of the final runs).
