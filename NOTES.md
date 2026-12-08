# Notes: What I've Learned

Lessons from building the CD Store client (Part Two), including the mistakes that taught them.

## Project setup and tooling
- **Each `package.json` has its own scripts.** `npm run dev` in the root starts the Express API (port 3000). In `client/` it starts the React app with Vite (port 5173). Run them in two terminals.
- **"Port already in use" usually means the server is already running** in another terminal.
- **Nodemon restarts the API whenever watched files change.** Sessions are stored in memory, so every restart logs everyone out. `nodemon --ignore client/` stops client edits from triggering restarts. Nodemon doesn't watch `.env`, so type `rs` after editing it.
- **ESLint prints nothing when there are no problems.** Seeing only `> eslint .` means it passed.
- **Lint finds mistakes, and a formatter fixes layout.** `eslint --fix` won't reindent code. Prettier (`npm run format`) does, and in VS Code **Shift+Option+F** formats the open file.
- **Commit a big reformat on its own,** so real changes aren't buried among spacing changes.
- **Command-line options with full words need two dashes:** `--write`. With one dash, `-write` is read as five one-letter options.
- **`npm audit fix` applies only safe updates.** Don't use `--force`, which can install major versions that break things. What's left needs a deliberate upgrade.
- **"Ahead by N commits" means commits haven't been pushed yet.** If it still says so after pushing, run `git status` again, since the message can be from before the push.
- **Run lint from `client/`** with `npm run lint`. Only the client has a lint script, so running it from the root fails with `Missing script: "lint"`. To check one folder: `npx eslint src/api`.
- **Lint doesn't catch everything.** An empty component file and a route written as `:products` both passed lint and still broke the app.
- **Git doesn't track empty folders.** They show up once they contain a file.
- **On GitHub, list items start with `- `.** Lines starting with `**` aren't bullets.

## React
- **A component's name should match its file name,** and the file needs `export default`.
- **`import React from 'react'` isn't needed** with Vite. Import hooks by name instead: `import { useState } from 'react'`.
- **A component returns a single element.** Wrap siblings in a fragment, `<>...</>`.
- **Call hooks at the top level of a component,** above `return` and never inside an `if` or a loop.
- **Copy-paste bugs are easy to miss.** Checkout once defined a component named `Cart` but exported `Checkout`, which crashed the app.
- **`useState` stores a value that redraws the component when it changes:** `const [albums, setAlbums] = useState([])`.
- **Fetch data in `useEffect`, not in the component's body.** The body runs on every redraw, and setting state there would cause endless fetches.
- **The dependency array decides when an effect re-runs.** `[]` means once, when the page first appears. `[id]` re-runs when `id` changes, which matters because React Router reuses the same component when you go from `/products/3` to `/products/5`. Lint's `exhaustive-deps` rule warns when one is missing.
- **The function passed to `useEffect` can't be `async`.** Define an `async` function inside it and call it.
- **Track three states when loading data:** the data, `loading` (starting as `true`) and `error` (starting as `null`). Return early for loading and errors, so the page never tries to show data that isn't there yet.
- **`try` / `catch` / `finally`:** `catch` receives the thrown `Error`, and `finally` runs either way, so loading always ends.
- **Use an `ignore` flag in a cleanup function,** so a request that finishes after the user leaves doesn't set state on a page that's gone.
- **In development, React runs effects twice** (because of `<StrictMode>`), so two requests in the Network tab are expected.
- **Show lists with `.map()`, giving each item a unique, stable `key`,** such as the database id. Don't use the array index, which changes when the list is sorted or filtered. Put the `key` on the component in the `.map()`, not inside it.
- **Props are a component's inputs.** Destructure them in the brackets: `const ProductCard = ({ album }) => ...`.
- **Show something only if it exists with `&&`:** `{album.image_url && <img ... />}`.
- **Choose between two things with a ternary:** `{songs.length > 0 ? <ol>...</ol> : <p>No songs yet.</p>}`.
- **In JSX, a variable inside an attribute needs braces and backticks:** ``to={`/products/${album.id}`}``. With plain quotes, `to="/products/${album.id}"` links to that literal text. Between tags, `<p>${album.price}</p>` is fine, because the `$` is plain text there.

## React Router
- **A colon in a path means "match anything here."** `path=":login"` matched every URL, so every page showed Products. Use a colon only for values that change: `products/:id`.
- **`useParams()` returns strings.** On `/products/7`, `id` is `"7"`, not `7`. The name must match the placeholder in the route.
- **A layout route has no `path`** and renders `<Outlet />` where each page appears. The header and footer are written only once.
- **Create the router outside the component,** so it isn't rebuilt on every render.
- **Use `Link` or `NavLink`, not `<a href>`.** A plain link reloads the page and wipes React state.
- **`NavLink` adds an `active` class** to the link for the current page.
- **Start a link's `to` with a slash** (`/login`). Route `path` values work without one.

## CSS
- **Variables are named `--name` and used with `var(--name)`.** `var(#6b6b6b)` is invalid.
- **A variable's name must match exactly.** `var(--muted)` did nothing while the variable was called `--muted-text`.
- **Flex properties do nothing until `display: flex` is set** on the container.
- **Sizes need units** (`1rem`), except `0`.
- **A border needs a width, a style and a color:** `1px solid var(--border)`. A color alone draws nothing, because the default style is `none`.
- **`list-style: none` removes bullets.** `text-decoration` is for underlines.
- **In a grid, every direct child gets its own cell.** For "image left, text right", the grid needs exactly two children: the image, and one `<div>` wrapping all the text.
- **`repeat(auto-fill, minmax(220px, 1fr))` makes as many columns as fit,** so the layout adapts to the screen width without media queries. `auto-fit` collapses empty columns, so two items share the full width.
- **`aspect-ratio: 1` with `object-fit: cover`** makes square images that fill their box without stretching.
- **A space in a selector means "inside".** `a :hover` is a hovered element inside a link, while `a:hover` is the hovered link itself.
- **Each part of a comma-separated selector stands alone,** so each one needs its own prefix: `.grid a:hover h2, .grid a:focus-visible h2`.
- **Add `:focus-visible` alongside `:hover`,** so keyboard users see the same effect.

## Accessibility and HTML
- **Give images an `alt` describing them,** such as `` `Cover of ${album.name}` ``.
- **Use `loading="lazy"` for images below the fold,** such as a grid. Don't use it for the main image at the top of a page.
- **Headings mark sections,** so don't use one just to make a link bigger. Each page should have one `<h1>`.
- **Add `role="alert"` to error messages** so screen readers announce them.
- **Use `<ol>` when order matters** (a track list), and `<ul>` when it doesn't.
- **Don't leave users on a dead end.** An error page should link somewhere useful. This where I put "Back to albums" link.
- **DevTools → Styles crosses out invalid CSS.** The **Computed** tab shows what really applied, such as `border-bottom-style: none`.

## SQL and PostgreSQL
- **A new database and an existing one need different files.** `schema.sql` builds a new database. Changing an existing one takes a separate file, like `add_album_details.sql`, using `ALTER TABLE`.
- **`TRUNCATE ... CASCADE` also empties every table that references the truncated ones.** In `seed.sql`, that wipes all carts and orders.
- **Every `UPDATE` needs a `WHERE`,** or it changes every row.
- **Read psql's output.** `UPDATE 1` means one row changed. `UPDATE 0` means nothing matched, and that doesn't count as an error.
- **Double an apostrophe inside a string:** `'it''s'`.
- **`psql -1 -v ON_ERROR_STOP=1 -f file.sql`** runs a file as one transaction and stops at the first error, so a mistake changes nothing.
- **`IF NOT EXISTS` makes a script safe to re-run.**
- **Test risky scripts on a throwaway database** (`createdb`, run, check, `dropdb`).
- **Clauses go in a fixed order:** `SELECT`, `FROM`, `JOIN ... ON`, `WHERE`, `ORDER BY`.
- **`LEFT JOIN` keeps rows with no match,** such as an album with no artist. A plain `JOIN` drops them.
- **When two joined tables share a column name, prefix every column** (`a.name`, `ab.name`). Use `AS` to rename clashing columns, as in `ab.name AS artist_band_name`.
- **Files must be saved before running them.** psql reads the file on disk, not the editor.

## Swagger docs (`@openapi` comments)
- **The comments are YAML, and in YAML indentation is the structure.** Start every line with ` * `, indent only with spaces, and line up items in the same list exactly.
- **`parameters` describe what the client sends** (`?genre=Jazz`). Fields the API returns belong in the response schema.
- **A list response needs `type: array` and then `items:`.** Use `allOf` inside `items` to say "an Album plus extra fields."
- **`AlbumInput` and `Album` are different.** `AlbumInput` is the request body for creating or editing. `Album` is what the API returns.
- **Check the docs from the terminal:** `node -e "console.log(require('./config/swagger').paths['/albums'].get)"`. Errors print as `YAMLSyntaxError`.

## CORS
- **An origin is protocol + host + port.** `localhost:5173` and `localhost:3000` are different origins, so the browser blocks React from reading the API's responses unless the API allows it.
- **CORS is enforced by the browser, not the server.** The API still answers every request. It adds an `Access-Control-Allow-Origin` header, and the browser hides the response if that header doesn't match the page's address. Curl, Swagger and Supertest ignore CORS.
- **With a single `origin` address, the `cors` package always sends that address,** whoever is asking. A request from another site gets back `http://localhost:5173`, which doesn't match, so its browser blocks it.
- **Never combine `origin: '*'` with `credentials: true`.** Browsers refuse it, because any site could act as the logged-in user.
- **Put `app.use(cors(...))` before the routes.** Middleware runs in order.
- **Keep the client's address in `.env` (`CLIENT_URL`),** because it changes when you deploy. It must match exactly, with no trailing slash.
- **Some requests get a "preflight" first.** For a `POST` with a JSON body, the browser sends an `OPTIONS` request asking whether that method and header are allowed. The API answers `204` with `Access-Control-Allow-Methods`.
- **To check in the browser,** paste a `fetch(...)` into the console on the client's page and look at the request's **Response Headers** in the Network tab.

## Calling the API from React
- **Keep every API call in one place** (`client/src/api/`). Pages call `getAlbums()` and never build URLs, so the address changes in one spot when you deploy.
- **Only environment variables starting with `VITE_` reach the browser.** Read them with `import.meta.env.VITE_API_URL`, Vite's version of `process.env`.
- **Restart Vite after editing `client/.env`.** It reads the file only at startup.
- **Never put secrets in the client's `.env`.** Every `VITE_` value ends up in the JavaScript that browsers download.
- **`fetch` only throws when the network fails.** A `404` or `500` still counts as success, so check `response.ok` (true for 200–299) and throw your own error.
- **Read the body before checking `ok`,** so the API's error `message` can go into the error.
- **`credentials: 'include'` makes the browser send cookies to another origin.** It's needed for login sessions.
- **Default parameters go in the function's brackets:** `function apiFetch(path, options = {})`. The `{}` is used only when the caller leaves `options` out.
- **Spread order matters:** in `{ credentials: 'include', ...options }`, anything the caller passes overrides the defaults.
- **Use named exports for files with several functions** (`export function getAlbum`), and import them with braces: `import { getAlbum } from '../api/albums'`.
- **A function that only returns a promise doesn't need `async`.**

## JavaScript strings and imports
- **Quotes are plain text, even around a variable's name.** `'/albums/id'` sends the word `id`. A template literal with backticks inserts the value: `` `/albums/${id}` ``.
- **Import paths:** `'./client'` means the same folder, `'../api/albums'` means one folder up, and a bare name like `'react-router-dom'` means an installed package. `'/client'` points to the project root, which is wrong here.
- **Lint's `'x' is defined but never used` can point to a real bug,** such as a parameter that was meant to be used.

## Testing in the browser console
- **Load your own module in the console:** `const albums = await import('/src/api/albums.js')`. Here the leading `/` is a URL from the site's root.
- **The browser keeps a module after its first import.** Reload the page (Cmd+R) after editing the file, or the console keeps using the old code.
- **Test the failures too.** Checking that `getAlbum(99999)` throws `Album not found` shows the `response.ok` check works.

## HTTP status codes
- **`304 Not Modified` means success.** Express adds an ETag (a fingerprint of the response). If nothing has changed, it replies `304` with no body and the browser reuses its saved copy. Tick **Disable cache** in DevTools → Network to see a `200` instead.
- **`204 No Content` means success with no body,** such as a CORS preflight response.

## Testing with Jest and Supertest
- **Write a test that fails first,** then make it pass. That shows it actually checks something.
- **A response's JSON is in `.body`:** `response.body.description`, not `response.description`.
- **Supertest paths need a leading slash:** `/albums/1`. `albums/1` is a malformed URL and can make Jest hang.
- **Choose the right matcher:**
  - `toBe(x)` for exact values
  - `toEqual(expect.any(String))` for "any string"
  - `toHaveProperty('key')` to show a key exists, even if it's `null`
- **`toBe(String)` compares against JavaScript's String function,** so it never passes.
- **Find seeded rows by name, not by position or id.** Positions change as data is added, and ids change when the seed is re-run.
- **Build the whole request, then `await` once:** `await request(app).get('/albums').set('Origin', url)`. Writing `(await request(app).get('/albums')).set(...)` sends the request first, then tries to call `.set()` on the response, which fails with `.set is not a function`.
- **Set request headers with `.set('Header-Name', 'value')`.** Read response headers from `res.headers['header-name']`, always in lowercase.
- **Header values are strings:** expect `'true'`, not `true`.
- **Put `.not` before a matcher to check the opposite:** `expect(x).not.toBe(y)`.
- **`toContain('text')` and `toMatch(/text/)` work on strings,** not on whole objects such as `res.headers`.
- **Words without quotes are variable names.** `toContain(POST)` fails with `POST is not defined`.
- **Read config in tests from `process.env`** (such as `CLIENT_URL`) instead of typing the value, so the tests still pass when it changes.
- **A test with no `expect` always passes,** so it proves nothing.
- **Don't copy setup a test file doesn't need.** Every test file that loads the app still needs `afterAll(() => db.end())`, or Jest won't exit.
- **Run one file:** `npx jest tests/albums.test.js`. Add `-t "word"` to run only tests whose names include that word.
