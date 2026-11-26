# Self-assessment — IA#5 A REST API from a specification

Submitted by: 23120193 — Trần Kim Yến

Repository: https://github.com/liberosis121/wad-reviews-ia5 (private)

Total I claim: 100 / 100

| # | Criterion | Max | I claim | Evidence |
|---|---|---|---|---|
| 1 | The spec — `docs/api/` | 25 | 25 | Items a–q, each in the spec: **a** README *Endpoints* table, 5 rows. **b** README *The review object*: 6 fields, type, limits, *Set by* client/server. **c** README *Errors*: the shape, a code table with status and exact message (`VALIDATION`, `INVALID_JSON`, `NOT_FOUND`, `CONFLICT`, `PAYLOAD_TOO_LARGE`, `INTERNAL`), "`fields` appears only with `VALIDATION`". **d** reviews.md listing: the four-field table, newest first, `limit` 10 / max 50, `page` 1, past the end empty, `total` on every page. **e** POST request table: `author` trimmed then 1–60, `rating` a JSON whole number 1–5 (`"5"` refused), `text` at most 500. **f** POST *Messages*: "Every field is checked, not only the first"; "nothing is created" in the answers table; example validation-all. **g** POST *Request* + examples create-1, ignored-fields. **h** POST answers row 409 + D3-b. **i** rating answer table, `round(100 × sum ÷ count) ÷ 100`. **j** DELETE answers table (204 no body, 404), README *Review ids* "never used twice". **k** 404 rows of the three product endpoints, malformed-json, no-endpoint-a (`GET /api/nope`, a `text` block). **l** an *Answers* table per endpoint, the 404 of rating included. **m–q** README *Decisions*: D1–D5, one deciding sentence each, naming examples D1-a…h, D2-a…d, D3-a…c, D4-a/b, D5-a/b |
| 2 | The examples run — contract-check | 15 | 15 | `evidence/runs.md` §2 and §3: on a freshly started `npm start`, `49/49 examples answered as written; 0 FAIL line(s)` and `PASS README.md every endpoint in the table has an example (5/5)`; the same with `--strict-values` on a second fresh start, no `value` line. Error examples on every endpoint: POST 400 (validation-1, validation-all, D2-d), 404 (product-unknown, D5-a), 409 (D3-b, D3-c); list 400 (D1-a…f, D1-h) and 404 (list-unknown, list-product-first); rating 404 (rating-unknown); DELETE 404 (delete-twice, delete-case). R11: malformed-json, D5-b. One or more examples for each of D1–D5 |
| 3 | The given checks — `checks/` | 25 | 25 | `evidence/runs.md` §1: `node --test checks/reviews.test.js` → `ℹ pass 24`, `ℹ fail 0`. §4: `git diff 78f0106 -- checks tools src/data.js package.json package-lock.json` prints nothing; `78f0106` is the starter zip unpacked and committed untouched. No dependency added |
| 4 | Spec first, code second — history | 15 | 15 | `git log --reverse --name-only`: `78f0106 starter` (untouched) → `5322f20` the whole spec (assistant draft) → `fb16963` my review of it → `019efb2` `PROMPT.md` request 1 → `b64d835` the first `src/` change (R1) → `e06a09d` spec change → `5910a50` request 2 → `a7ac625` R2. A commit before each request (`78f0106` before the spec draft, `019efb2` before R1, `5910a50` before R2), so each answer is its own diff. Both changes to `docs/api/` after `b64d835` (`e06a09d`, `fd63e7f`) have a dated line in the `## Changes` of each file they touch |
| 5 | `PROMPT.md` | 10 | 10 | Request 1 names `docs/api/` as the spec to implement and says it wins where anything disagrees; lists `checks/`, `tools/`, `src/data.js`, `docs/api/`, `package.json` / no new dependency / the `test` script as not to be touched; asks it to stop and ask where the spec is unclear; *Done means* is `npm test` 24/24 and contract-check 0 FAIL, plain and `--strict-values`. Request 2 is one paragraph: what I ran (contract-check), what I saw (`reviews.md:336` answers 200), the line of the spec (request table, *Messages*, README D1) |
| 6 | `AI-LOG.md` | 10 | 10 | One entry per request — S (spec draft, quoted word for word), R1, R2 — plus set-up and the final review, each with the tool, the request, the result commit and Kept/Changed/Rejected. Changed names what was wrong and what caught it: the draft's 413 rule contradicting its own *Body* rule, "a request body is ignored" vs `INVALID_JSON`, the open `HEAD`/`OPTIONS`/trailing slash; the unbounded `page` caught by the assistant and by contract-check `reviews.md:336`. Where nothing was wrong it says what I ran (`npm test`, both contract-check runs, the 92-case probe). Rejected: the rewrite on `express.json()`, with the two cases that decided it. Matches `PROMPT.md` and the commits |

**Final run.** `evidence/runs.md` holds the output of all four commands on the final
code, and of `evidence/probe.mjs`: 92 cases of the spec that no check and no
example sends (D1 values such as `+5`, `1e1`, `05`, `9007199254740992`; D2 `null`
and arrays; D3 `MINH`; `OPTIONS`, `HEAD`, trailing slash; 413 at 102 401 bytes and
201 at exactly 102 400; `text/plain`; every exact message) — 92/92.

## What I did not manage

- **The assistant wrote all of it: the spec draft and every line of code.** My part
  was the decisions D1–D5 and the other rules I gave it, the review of the draft,
  the requests, the commits and the checks. Claude Code (Opus 5.5) ran those for me
  and drafted this report and `AI-LOG.md`; I read them against the commits.
- **No example for `413`, `500`, or a body on a `GET`.** A body over 100 kB cannot
  be written into an example and a `500` has no request that causes it; both are
  `text` blocks. They are checked by the probe (413) and by reading the code (500).
- **My spec had a gap the assistant found:** `page` had no upper bound. It cost one
  spec change after the code (`e06a09d`), and I first dated its `## Changes` lines
  a day late (corrected in `fd63e7f`).
- **The probe is mine, not the course's.** It checks the spec, not the brief; it
  passes, but it is only as good as the cases I thought of.

## What I would do differently

Read every `limit` of the spec as "what is the largest value?" before committing it.
"`page` from 1 up" looked complete; the assistant was the one who asked what
happens at 2^53.
