# PROMPT.md — the requests I sent my assistant

Each section is one request, word for word, in the order I sent them. Before each
one I committed, so each answer is its own diff. The request that drafted the
spec came before this file and the spec commit; it is quoted in full in
`AI-LOG.md`.

## Request 1 — implement the spec

Implement the reviews API described in `docs/api/` — `docs/api/README.md` and
`docs/api/reviews.md` — in the project at `D:\HK7\WAD\IA\IA#5\ia5-starter`.

**The spec is `docs/api/`.** It is the thing to implement, not `brief-ia5.md`
and not what you think a reviews API usually does. Where the spec and anything
else disagree — the brief, the starter's comments, your habits — the spec
wins. Read both files in full before you write code: the endpoint table, the
review object, *General rules*, the error table with its exact messages, *The
order of the checks*, the decisions D1–D5, and in `reviews.md` every request
table, answers table, `fields` message and example.

**Where to write.** In `src/app.js` and in new files under `src/` that it
imports. `src/server.js` keeps reading `PORT` from the environment and keeps
`npm start` on port 3001.

**Do not touch:**
- `checks/` — the checks are the brief; never edit them to pass;
- `tools/` — `contract-check.mjs` is how I check your work;
- `src/data.js` — read `PRODUCTS` and `SEED_REVIEWS` from it, never change it,
  and do not mutate its arrays at run time either (copy the seed reviews);
- `docs/api/` — if you think the spec is wrong, tell me; do not change it;
- `package.json` and `package-lock.json` — no new dependency, and the `test`
  script stays as it is: Express 5 and Node's built-in modules only.

Do not run a git command that changes anything (`commit`, `add`, `checkout`,
`reset`, `stash`, `restore`): I commit before and after each request.
`git status` and `git diff` are fine.

**Stop and ask where the spec is unclear.** If a rule of `docs/api/` can be
read two ways, or a case you meet is not in it, stop and ask me before you
write that part, with the line of the spec and the two readings. Do not guess,
and do not pick what is easiest to build.

**Done means**, and run these yourself before you answer:
1. `npm test` — `ℹ pass 24` and `ℹ fail 0`.
2. Start the server fresh (`PORT=3002 npm start`, then stop it and start it
   again before every run) and run
   `node tools/contract-check.mjs --base http://localhost:3002` — `0 FAIL line(s)`
   and `PASS README.md every endpoint in the table has an example (5/5)`.
3. On another fresh start, the same command with `--strict-values` —
   `0 FAIL line(s)`: every `total`, `count`, `average`, `fields` message and
   seed review in the examples is the value the server answers.
4. `git diff --stat -- checks tools src/data.js package.json package-lock.json docs`
   prints nothing.

When you are done, tell me which files you wrote, how each rule of *The order
of the checks* is enforced in the code, and the output of the last lines of
the three runs.

## Request 2 — `page` past 9007199254740991

contract-check on a fresh server, `reviews.md:336` (Example D1-h, new in the spec
commit `e06a09d`, see `## Changes` of both files):
`GET /api/products/cap/reviews?page=9007199254740992` answers `200` with a list;
the spec now says `page` is a whole number from 1 to 9007199254740991
(`reviews.md` request table and *Messages*, README D1), so it must answer
`400 VALIDATION` with `fields.page` `Must be a whole number from 1 up.` — this is
the "huge `page`" case you reported. Same *Done means* as request 1.
