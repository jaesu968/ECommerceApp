# Notes: What I've Learned

Lessons from Part Two of the CD Store project (the React client, and the API changes it needed), including the mistakes that taught them.

**General:** [Project setup and tooling](#project-setup-and-tooling) · [JavaScript strings and imports](#javascript-strings-and-imports)

**Client (React):** [React](#react) · [React Router](#react-router) · [Sharing state with Context](#sharing-state-with-context) · [Forms](#forms) · [CSS](#css) · [Accessibility and HTML](#accessibility-and-html) · [Calling the API from React](#calling-the-api-from-react) · [Testing in the browser console](#testing-in-the-browser-console)

**API (Express and PostgreSQL):** [CORS](#cors) · [HTTP status codes](#http-status-codes) · [Login with Express and Passport](#login-with-express-and-passport) · [Google login](#google-login) · [SQL and PostgreSQL](#sql-and-postgresql) · [Swagger docs](#swagger-docs-openapi-comments) · [Testing with Jest and Supertest](#testing-with-jest-and-supertest)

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
- **To look at the database in Postbird,** use the same values as `.env`: host `localhost`, port `5432`, user `postgres`, the `DB_PASSWORD`, and start database `PhysicalCDStore`. Postbird doesn't refresh by itself, so run the query again after the app changes something.

## JavaScript strings and imports
- **Quotes are plain text, even around a variable's name.** `'/albums/id'` sends the word `id`. A template literal with backticks inserts the value: `` `/albums/${id}` ``.
- **Import paths:** `'./client'` means the same folder, `'../api/albums'` means one folder up, and a bare name like `'react-router-dom'` means an installed package. `'/client'` points to the project root, which is wrong here.
- **Lint's `'x' is defined but never used` can point to a real bug,** such as a parameter that was meant to be used. In `register(newUser)`, the body passed `credentials`, a name copied from `login`. Fixed in `client/src/context/AuthProvider.jsx`.
- **A default import needs a default export.** `import AuthProvider from ...` failed with "does not provide an export named 'default'" while the file only had `export const AuthProvider`. Use braces for named exports, or add `export default`. Fixed in `client/src/App.jsx`.
- **A blank page usually means a JavaScript error while the files load.** Open the browser console first. Importing `GOOGLE_LOGIN_URL` from `api/client` instead of `api/auth` ("does not provide an export named...") stopped the whole app from running, and lint didn't catch it. Fixed in `client/src/pages/Login.jsx`.
- **Rename an import with `as`** when two things share a name: `import { login as apiLogin } from "../api/auth"`.
- **`{ x }` after `=` builds an object.** `config.body = { JSON.stringify(x) }` is a parse error, and `fetch(url, { config })` passes `{ config: config }`, which `fetch` ignores. Fixed in `client/src/api/client.js`.
- **`new` creates something from a class.** `new Error("...")` is right, but `throw new error` on an existing error crashes with "error is not a constructor". Throw the variable itself. Fixed in `client/src/api/client.js`.
- **Optional chaining is `?.`,** a question mark *and* a dot. It gives `undefined` instead of crashing when the left side is missing. A `?` on its own is the ternary operator. Fixed in `client/src/pages/Login.jsx`.
- **Reading a property that doesn't exist gives `undefined` silently.** `location.state.from.path` (instead of `pathname`) never failed, it just never worked. `console.log` the object to see its real property names. Fixed in `client/src/pages/Login.jsx`.
- **`a || b` stops at the first truthy value.** `from || navigate("/products")` never navigated when `from` existed. Choose the value with `||`, then use it. Fixed in `client/src/pages/Login.jsx`.
- **Browsers have global variables, so lint won't flag some missing ones.** `location` without `useLocation()` quietly used `window.location`, which can't be stored in history state. Fixed in `client/src/components/RequireAuth.jsx`.
- **`if` can't go after `=`,** because `if` is a statement, not a value (`Unexpected token if`). To choose a value, use a ternary: `const itemCount = cart ? ... : 0`. Fixed in `client/src/context/CartProvider.jsx`.
- **`reduce` turns an array into one value.** `items.reduce((sum, item) => sum + item.item_quantity, 0)` starts the total at `0`, and for each item returns the total so far plus that item's quantity. Without the `0`, the first total is the first item object, and adding an object to a number glues text together (`"0[object Object]"`). Fixed in `client/src/context/CartProvider.jsx`.
- **Check for `null` before reading a property, not inside a callback.** `cart.items.reduce(...)` crashes while `cart` is still `null`, before the callback ever runs. Fixed in `client/src/context/CartProvider.jsx`.
- **A variable declared inside a function hides one with the same name outside it.** `let user = false` inside the effect hid the real `user` from `useAuth()`, so the effect never saw who was logged in. Fixed in `client/src/context/CartProvider.jsx`.
- **Variables declared inside a function exist only there.** `ignore` and `load` live inside the `useEffect`, so the cart functions outside it got `'load' is not defined`. Fixed in `client/src/context/CartProvider.jsx`.
- **An unused import is a lint error too.** `BASE` was copied into `api/cart.js` from `api/auth.js`, which is the only file that needs it. Fixed in `client/src/api/cart.js`.
- **Destructuring a name the object doesn't have gives `undefined`, with no error.** `const { removeItemInCart } = useCart()` (the real name is `removeItemFromCart`) only failed when Remove was clicked: `removeItemInCart is not a function`. Fixed in `client/src/pages/Cart.jsx`.
- **Curly braces after `=>` start a function body, which needs a `return`.** `cart.items.map((item) => { <li>...</li> })` returned `undefined` for every item, so the list was empty. Parentheses return the JSX directly: `(item) => ( <li>...</li> )`. Fixed in `client/src/pages/Cart.jsx`.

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
- **Text between tags is shown exactly as written,** quotes included. `<p>"Loading..."</p>` puts the quote marks on the page. Fixed in `client/src/pages/Register.jsx` and `client/src/components/RequireAuth.jsx`.
- **Inside JSX's `{ }` you're already writing JavaScript,** so don't add a second pair. `{user && {user.name}}` is a parse error, because the inner `{` starts an object. Fixed in `client/src/components/Header.jsx`.
- **Hooks only work inside a component or another hook,** never at the top of a file. Code there runs once, when the file is imported, with no component to attach to. Fixed in `client/src/context/AuthContext.js`.
- **A custom hook's name must start with `use`** (`useAuth`). That's how React and lint recognize it and check the hook rules. Fixed in `client/src/context/AuthContext.js`.
- **`useState` can start from a value worked out on the first render,** such as an error message when the URL has `?error=google`. Whatever it reads must be declared above it, so `useSearchParams()` comes before that `useState`. Fixed in `client/src/pages/Login.jsx`.
- **An early `return` must come after every hook call.** Hooks have to run in the same order on every render, so none can be skipped.
- **A file that contains JSX must end in `.jsx`.** Vite won't parse JSX in a `.js` file. Fixed in `client/src/context/AuthProvider.jsx`.
- **"Changing an uncontrolled input to be controlled" after a hot update** came from Vite swapping in new code while old inputs stayed on screen. A full reload made it go away. Fixed in `client/src/pages/Login.jsx`.
- **Keep a page's errors apart.** On the album page, `error` means the album didn't load and replaces the whole page. `cartError` only shows a message under **Add to cart**. See `client/src/pages/ProductDetails.jsx`.
- **Disable a button while what it needs is still loading.** `disabled={adding || (user && !cart)}` stops a click in the moment after login before the cart has loaded, which would crash on `cart.id`. See `client/src/pages/ProductDetails.jsx`.
- **Use `album.id` from the API, not `id` from `useParams()`,** when sending it back to the API. The URL's `id` is a string. See `client/src/pages/ProductDetails.jsx`.
- **Shared state comes from the context's hook, not from props.** `const Cart = ({ cart, itemCount })` read props the router never passes, so `cart` was always `undefined` and the page said "loading" forever. `const { cart, itemCount } = useCart()` fixed it. Fixed in `client/src/pages/Cart.jsx`.
- **Order early returns so each check is safe.** `if (!cart)` comes before `if (cart.items.length === 0)`, because the second one crashes on `null`. See `client/src/pages/Cart.jsx`.
- **A ternary outside `{ }` is shown as text.** `itemCount === 1 ? ... : ...` between tags printed the words. Inside braces it runs: `{itemCount === 1 ? "item" : "items"}`. Fixed in `client/src/pages/Cart.jsx`.
- **A `catch` that only calls `setError` keeps errors out of the console.** The Remove bug showed nothing in the console because the error was caught and shown on the page instead. When something fails quietly, look for the page's error message and check the Network tab, or add `console.error(err)` to the `catch` while debugging. Seen in `client/src/pages/Cart.jsx`.
- **Pass an arrow function to `onClick` when the handler needs arguments.** `onClick={() => handleRemove(item.album_id)}` runs on click. `onClick={handleRemove(item.album_id)}` would run on every render. See `client/src/pages/Cart.jsx`.
- **Store which row is busy, not just whether something is.** `pendingId` holds the `album_id` being changed, so only that row's buttons are disabled while its request runs. See `client/src/pages/Cart.jsx`.
- **Match the buttons to what the API accepts.** `PUT /cart/{id}/items/{albumId}` rejects a quantity of 0, so "−" is disabled at 1, and **Remove** is the only way to delete a line. See `client/src/pages/Cart.jsx`.

## React Router
- **A colon in a path means "match anything here."** `path=":login"` matched every URL, so every page showed Products. Use a colon only for values that change: `products/:id`.
- **`useParams()` returns strings.** On `/products/7`, `id` is `"7"`, not `7`. The name must match the placeholder in the route.
- **A layout route has no `path`** and renders `<Outlet />` where each page appears. The header and footer are written only once.
- **Create the router outside the component,** so it isn't rebuilt on every render.
- **Use `Link` or `NavLink`, not `<a href>`.** A plain link reloads the page and wipes React state.
- **Except when the link leaves the app.** "Continue with Google" is a plain `<a href>` to the API, because `Link` only moves between the app's own routes. The page reloads when Google sends the user back anyway. See `client/src/pages/Login.jsx`.
- **`useSearchParams()` reads the `?key=value` part of the URL.** `searchParams.get("error")` gives `"google"` on `/login?error=google` and `null` otherwise. See `client/src/pages/Login.jsx`.
- **`NavLink` adds an `active` class** to the link for the current page.
- **Start a link's `to` with a slash** (`/login`). Route `path` values work without one.
- **Routes nest by going between a `<Route>`'s opening and closing tags,** not inside its `element`. Routes placed inside `element={<Layout>...</Layout>}` were never registered, so those URLs showed Not Found. Fixed in `client/src/App.jsx`.
- **A layout route without a `path` can guard pages.** `RequireAuth` wraps the account pages and returns `<Navigate>` or `<Outlet />`. It adds nothing to the URL.
- **`<Navigate to="/login" />` is the component version of `navigate()`.** Rendering it changes the page.
- **`replace` swaps the current history entry instead of adding one,** so Back doesn't return to a page that just redirects again.
- **`state` passes data to the next page without putting it in the URL.** The login page reads `location.state?.from?.pathname` to send the user back where they started.
- **`useNavigate()` takes no arguments.** It only gives you `navigate`. The path and options go in the call: `navigate(from, { replace: true })`. Fixed in `client/src/pages/Login.jsx`.
- **When a page can redirect in two places, both must agree.** Login's "already logged in" `<Navigate>` once went to `/products` while `navigate(from)` went to `/orders`, and whichever ran last won. Fixed in `client/src/pages/Login.jsx`.
- **To send a logged-out user to login and back,** pass the current page along: `navigate("/login", { state: { from: location } })`. Login already reads `location.state?.from?.pathname`. See `client/src/pages/ProductDetails.jsx`.

## Sharing state with Context
- **Context lets any component read a value without passing props** through every level. `createContext(null)` makes it, the provider supplies the value, and `useContext` reads it.
- **Wrap the provider around `<RouterProvider>`,** so every page, the header and the route guard can use it.
- **Put a small hook in front of the context** (`useAuth()`), and throw a clear error if it's used outside the provider (when `useContext` returns `null`).
- **Keep the context and the provider component in separate files.** The `react-refresh` lint rule warns when a file exports a component and something else.
- **Start `isLoading` as `true`.** For a moment after a reload, `user` is `null` while `/users/me` is checked. Without `isLoading`, the guard sent logged-in users to the login page on every reload.
- **The context's `login` also calls `setUser`,** so the header updates straight away. Calling the API's `login` directly (as in the console) updates nothing until a reload.
- **A provider that uses another provider's hook goes inside it.** `CartProvider` calls `useAuth()`, so it sits inside `<AuthProvider>`. See `client/src/App.jsx`.
- **An effect with `[user]` in its dependency array runs again on every login and logout,** so the cart loads for whoever is logged in now. See `client/src/context/CartProvider.jsx`.
- **Don't call `setState` directly in an effect's body.** The effect runs after React has drawn the page, so it would draw everything again straight away. The lint rule `react-hooks/set-state-in-effect` blocks it. Setting state after an `await` is fine. Fixed in `client/src/context/CartProvider.jsx`.
- **Work out a value instead of storing it when you can.** `itemCount` is calculated from the cart on every render, and `currentCart` is the cart only when `cart.customer_id === user.id`, otherwise `null`. That hides the old cart after logout without any `setCart(null)`. Storing them would give two values that can disagree. Fixed in `client/src/context/CartProvider.jsx`.
- **The provider's functions use the cart id from state,** so pages only pass the album: `addItemToCart(album.id, 1)`. See `client/src/context/CartProvider.jsx`.
- **Every cart route returns the whole updated cart,** so each function just puts the result into `setCart`. Nothing needs reloading. See `client/src/context/CartProvider.jsx`.
- **Let errors from the provider's functions reach the page.** They have no `try/catch`, like `login`, so the page that called them can show the API's message. Only the effect, which nobody waits on, catches and logs. See `client/src/context/CartProvider.jsx`.
- **`ignore` is only for effects.** It stops a request that finishes after the page has gone from setting state. Functions run from a click don't need it.

## Forms
- **A controlled input needs `value` and `onChange` on the input itself.** On the button they did nothing, so every login sent empty strings. Fixed in `client/src/pages/Login.jsx`.
- **Start text inputs as `""`, not `null`.** An input whose `value` is `null` or `undefined` counts as uncontrolled.
- **Use `<form onSubmit>` and call `e.preventDefault()` first,** or the browser reloads the page and clears all React state. Pressing Enter in a field submits the form too.
- **Buttons fire `onClick`, forms fire `onSubmit`.** A button outside a form needs `type="button"` and `onClick`. So remember use `onClick` for buttons by themselves. Fixed in `client/src/components/Header.jsx`.
- **Disable the button while the request runs and clear the old error first,** so users can't double-submit or see a stale message. Fixed in `client/src/pages/Login.jsx`.
- **Check things the API never sees, like matching passwords, before sending anything,** and `return` early. Remember no need to store invalid information.
- **The browser can check input before any request:** `required`, `type="email"`, `minLength`, `maxLength`.
- **`name || undefined` sends nothing for a blank optional field.** `JSON.stringify` leaves out `undefined` values, so the database stores `NULL` instead of `""`.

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
- **Grid places only direct children.** To give the quantity and the line total their own columns, they had to move out of the details `<div>` and become children of the `<li>`. Fixed in `client/src/pages/Cart.jsx`.
- **Children beyond the last column wrap onto a new row,** starting again in column 1. With four children and `140px 1fr 6rem`, the total landed under the cover. `140px 1fr auto 6rem` gives each child a column. Fixed in `client/src/index.css`.
- **Span a grid item across every column with `grid-column: 1 / -1`.** On the cart page, `.cart > :not(.cart-items, .cart-summary)` does this, so only the list and the summary sit side by side. See `client/src/index.css`.
- **`align-items: start` stops grid items stretching** to the height of the tallest one in their row, so the summary box is only as tall as its contents. See `client/src/index.css`.
- **Put media queries after the rules they change.** A media query adds no priority, so when the selectors match, the rule later in the file wins. The phone layout didn't apply until the `@media` block moved to the end. Fixed in `client/src/index.css`.
- **The browser silently drops a declaration it can't parse.** `padding: 0.25rem 0.5.rem` gave no padding at all. Fixed in `client/src/index.css`.
- **Buttons don't inherit the page font.** Add `font: inherit` when restyling one, such as the quantity buttons. See `client/src/index.css`.

## Accessibility and HTML
- **Give images an `alt` describing them,** such as `` `Cover of ${album.name}` ``.
- **Use `loading="lazy"` for images below the fold,** such as a grid. Don't use it for the main image at the top of a page.
- **Headings mark sections,** so don't use one just to make a link bigger. Each page should have one `<h1>`.
- **Add `role="alert"` to error messages** so screen readers announce them.
- **Use `role="status"` for success messages** like "Added to your cart". Screen readers announce it without interrupting, and `role="alert"` is kept for errors. See `client/src/pages/ProductDetails.jsx`.
- **Use `<ol>` when order matters** (a track list), and `<ul>` when it doesn't.
- **Don't leave users on a dead end.** An error page should link somewhere useful. This is where I put "Back to albums" link.
- **A label's `htmlFor` must match its input's `id` exactly.** The typos `id="passoword"` and `hmtlFor` both passed lint. To test, click each label: the cursor should jump into its input. Fixed in `client/src/pages/Login.jsx` and `client/src/pages/Register.jsx`.
- **`autoComplete` only accepts keywords from a fixed list** (`name`, `username`, `email`, `current-password`, `new-password`). `"full name"` is ignored. Fixed in `client/src/pages/Register.jsx`.
- **Use a `<button>` for actions and a link for going to a page.** Logging out sends a `POST`, so it's a button.
- **An action that looks like a link is still a `<button>`.** **Remove** on the cart page is styled as small underlined text with `.remove`, but it changes the cart, so it stays a button. See `client/src/pages/Cart.jsx`.
- **Give icon-like buttons an `aria-label`.** "−" and "+" mean nothing read aloud, so each says what it does: `` aria-label={`Decrease quantity of ${item.name}`} ``. See `client/src/pages/Cart.jsx`.
- **Don't put a link inside a `<button>`.** One clickable element inside another is invalid HTML, and keyboard users get two Tab stops for one action. Style the link to look like a button instead. Fixed in `client/src/pages/Login.jsx`.
- **A `<ul>` may only contain `<li>` elements directly.** Moving a link into a ternary left it outside its `<li>`. Fixed in `client/src/components/Header.jsx`.
- **DevTools → Styles crosses out invalid CSS.** The **Computed** tab shows what really applied, such as `border-bottom-style: none`.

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
- **Sending JSON takes two things:** the header `Content-Type: application/json` and `body: JSON.stringify(data)`. Without them, Express's `req.body` arrives empty. Fixed in `client/src/api/client.js`.
- **Add that header only when there's a body.** On a `GET` it would cause an unneeded preflight, and `fetch` refuses a `GET` that has a body. Fixed in `client/src/api/client.js`.
- **Data goes in the body, not the URL,** and the method must be set: `apiFetch("/login", { method: "POST", body: credentials })`. Without `method`, `fetch` sends a `GET`. Fixed in `client/src/api/auth.js`.
- **An error is an object, so it can carry extra information:** `error.status = response.status`. That's how the client tells a `401` apart from a real failure.
- **To catch a promise's failure in `try/catch`, `await` it.** `return apiFetch(...)` inside `try` hands back the promise straight away, and the later failure happens outside the `try`. Fixed in `client/src/api/auth.js`.
- **`catch (error)` needs a name for the error,** or there's nothing to read inside the block. Fixed in `client/src/api/auth.js`.
- **"Nobody is logged in" is `null`, not `401`.** Any non-zero number is truthy, so `if (user)` would treat `401` as a logged-in user. Fixed in `client/src/api/auth.js`.
- **Body keys must match the API's names exactly.** Parameters can be called `albumId` and `quantity`, but the body must say `{ album_id: albumId, item_quantity: quantity }`, or the API sees missing fields and answers `400`. See `client/src/api/cart.js`.
- **`POST /cart` is safe to call again and again.** It creates the cart the first time (`201`) and returns the same one after that (`200`), always as `{ id, customer_id }` with no items. Getting the items takes a second call, `getCart(id)`. See `client/src/api/cart.js`.
- **Pass every argument a function needs, in order.** `addToCart(cartId, albumId, quantity)` takes the cart id first. Calling it with `(albumId, quantity)` sent the album id as the cart id. Fixed in `client/src/context/CartProvider.jsx`.

## Testing in the browser console
- **Load your own module in the console:** `const albums = await import('/src/api/albums.js')`. Here the leading `/` is a URL from the site's root.
- **The browser keeps a module after its first import.** Reload the page (Cmd+R) after editing the file, or the console keeps using the old code.
- **Test the failures too.** Checking that `getAlbum(99999)` throws `Album not found` shows the `response.ok` check works.
- **The browser logs a red line for every failed request,** such as `GET .../users/me 401 (Unauthorized)`, even when the code catches it. Check what the function returned, not whether the red line appears.
- **Check a request's Payload in the Network tab** to see what was really sent. Empty strings there showed the inputs weren't controlled. Fixed in `client/src/pages/Login.jsx`.
- **You must be logged in on that tab** to test routes that need a session, such as the cart. Otherwise every call throws a `401`.
- **`Identifier 'cart' has already been declared`** means a `const` line was run twice. Reload the page, or skip that line.
- **Chrome may refuse pasted code** until you type `allow pasting` once.
- **Calling the API from the console doesn't update React.** After `addToCart(...)` in the console, the header count only changes after a reload, because the provider never heard about it.

## CORS
- **An origin is protocol + host + port.** `localhost:5173` and `localhost:3000` are different origins, so the browser blocks React from reading the API's responses unless the API allows it.
- **CORS is enforced by the browser, not the server.** The API still answers every request. It adds an `Access-Control-Allow-Origin` header, and the browser hides the response if that header doesn't match the page's address. Curl, Swagger and Supertest ignore CORS.
- **With a single `origin` address, the `cors` package always sends that address,** whoever is asking. A request from another site gets back `http://localhost:5173`, which doesn't match, so its browser blocks it.
- **Never combine `origin: '*'` with `credentials: true`.** Browsers refuse it, because any site could act as the logged-in user.
- **Put `app.use(cors(...))` before the routes.** Middleware runs in order.
- **Keep the client's address in `.env` (`CLIENT_URL`),** because it changes when you deploy. It must match exactly, with no trailing slash.
- **Some requests get a "preflight" first.** For a `POST` with a JSON body, the browser sends an `OPTIONS` request asking whether that method and header are allowed. The API answers `204` with `Access-Control-Allow-Methods`.
- **To check in the browser,** paste a `fetch(...)` into the console on the client's page and look at the request's **Response Headers** in the Network tab.

## HTTP status codes
- **`304 Not Modified` means success.** Express adds an ETag (a fingerprint of the response). If nothing has changed, it replies `304` with no body and the browser reuses its saved copy. Tick **Disable cache** in DevTools → Network to see a `200` instead.
- **`204 No Content` means success with no body,** such as a CORS preflight response.

## Login with Express and Passport
- **`req.logIn(user, callback)` starts a session,** so `/register` can log the new user in straight away. Send the response inside the callback, after the session is saved.
- **Return the same user fields from every auth route** (`/register`, `/login`, `/users/me`), so the client's user object always has the same shape.
- **Validate an optional field only when it was sent:** `name !== undefined && (typeof name !== 'string' || name.length > 100)`. `&&` runs before `||`, so the brackets matter.
- **Compare a type with `typeof`.** `name !== 'string'` compares the name itself with the word "string", so it rejected every real name. Fixed in `routes/auth.js`.

## Google login
- **A Google user has no password,** so `password_hash` had to allow `NULL` (`db/add_google_login.sql`). The local strategy then checks `!user || !user.password_hash`, so nobody can log in with a password on a Google-only account. Fixed in `config/passport.js`.
- **`google_id` is `UNIQUE` but allows `NULL`.** One Google account can't belong to two customers, and Postgres allows any number of `NULL`s, so existing password users are unaffected.
- **Find-or-create runs in a fixed order:** look up `google_id` first (every login after the first), then link an existing account with the same email, and only then `INSERT` a new customer. Inserting first failed with duplicate-key errors for anyone who already had an account.
- **Link by email only when the account isn't linked yet** (`AND google_id IS NULL`), so a second Google account can't quietly take over the first one's link.
- **A generated username can clash, so retry.** `makeUsername` adds 5 random digits. The loop retries only when the error is `23505` on `customers_username_key`. Every other error is thrown, so real problems still show up.
- **`padStart(5, '0')` keeps random numbers the same length:** `42` becomes `00042`.
- **`profile.emails?.[0]?.value` reads into an array that might be missing.** `?.[0]` is optional chaining for an index.
- **Sign-in is a chain of full-page redirects, not a `fetch`:** client → `GET /auth/google` → Google's screen → `GET /auth/google/callback` → back to the client. Google's screen must fill the tab, and the API can only send the user back by redirecting. See `routes/auth.js` (both routes) and `client/src/api/auth.js` (`GOOGLE_LOGIN_URL`).
- **Ask for the `email` scope.** Without `scope: ['profile', 'email']`, `profile.emails` is missing and `findOrCreateGoogleUser` throws. See `routes/auth.js`.
- **The Google strategy's verify function takes four parameters,** `(accessToken, refreshToken, profile, done)`, even though only `profile` and `done` are used. Passport passes them by position. See `config/passport.js`.
- **`passport.authenticate()` returns a middleware; it doesn't run anything.** Written on its own line inside a route, it was thrown away and every callback redirected home. Pass it to the route as a handler, then add the next handler after a comma: `router.get(path, passport.authenticate(...), (req, res) => ...)`. Fixed in `routes/auth.js`.
- **A function passed inside `authenticate(...)` is a custom callback,** called as `(err, user, info)`. It replaces the automatic login and redirects, which is why `/login` needs its own `req.logIn`. Moving the redirect there left the request with no response. Fixed in `routes/auth.js`.
- **On success, `authenticate` logs the user in itself.** No `req.logIn` is needed in the callback route, and on failure it goes to `failureRedirect`. See `routes/auth.js`.
- **React Router's `location.state` doesn't survive a full page change.** The trip to Google and back reloads the app, so `from` was lost and every Google login landed on the home page. The return page now travels through the server instead: the link sends `?returnTo=`, the API saves it in the session, and the callback redirects there. Fixed in `client/src/pages/Login.jsx` and `routes/auth.js`.
- **Never redirect to an address taken straight from the URL.** Anyone could send a link that logs you in on our site and then lands you on theirs (an *open redirect*). `safeReturnTo` only allows paths that start with one `/`. `//evil.com` and `/\evil.com` also start with `/`, but browsers treat both as another site. See `config/returnTo.js`.
- **Passport 0.7 replaces the session when someone logs in,** to block *session fixation*, and the new session starts empty. `keepSessionInfo: true` in the callback's `authenticate` options keeps `returnTo` in it. See `routes/auth.js`.
- **A route can take several handlers, run in order.** `router.get(path, rememberReturnTo, passport.authenticate(...))` lists them by name, separated by commas, and each one calls `next()` to pass the request on. Nesting a second `router.get` and a bare `next();` inside the argument list was a syntax error that stopped 8 of 9 test files from loading. Fixed in `routes/auth.js`.
- **A helper that checks a value isn't a middleware.** Express calls a handler as `(req, res, next)`, so passing `safeReturnTo` directly would have checked the request object and never called `next()`. A small middleware calls the helper instead. Fixed in `routes/auth.js`.
- **Encode a value before putting it in a URL.** `encodeURIComponent(from)` keeps a `?` or `&` in the path from breaking the query string, and Express decodes it back in `req.query`. See `client/src/pages/Login.jsx`.
- **The client needs no extra code after a Google login.** The page reloads, `AuthProvider` asks `GET /users/me` as it always does, and the header shows the user. See `client/src/context/AuthProvider.jsx`.
- **The OAuth consent screen starts in Testing mode.** Only accounts listed under Test users can sign in, and the callback URL must match the authorized redirect URI exactly. Set up in Google Cloud, with the values in `.env`.
- **The client secret lives only in `.env`.** `.env.example` lists the variable names with placeholder values, so the repo shows what's needed without the secret.

## SQL and PostgreSQL
- **A new database and an existing one need different files.** `schema.sql` builds a new database. Changing an existing one takes a separate file, like `add_album_details.sql`, using `ALTER TABLE`.
- **`TRUNCATE ... CASCADE` also empties every table that references the truncated ones.** In `seed.sql`, that wipes all carts and orders.
- **Every `UPDATE` needs a `WHERE`,** or it changes every row.
- **Read psql's output.** `UPDATE 1` means one row changed. `UPDATE 0` means nothing matched, and that doesn't count as an error.
- **Double an apostrophe inside a string:** `'it''s'`.
- **`psql -1 -v ON_ERROR_STOP=1 -f file.sql`** runs a file as one transaction and stops at the first error, so a mistake changes nothing.
- **`IF NOT EXISTS` makes a script safe to re-run.**
- **Test risky scripts on a throwaway database** (`createdb`, run, check, `dropdb`).
- **Clauses go in a fixed order:** `SELECT`, `FROM`, `JOIN ... ON`, `WHERE`, `ORDER BY`. A `LEFT JOIN` placed after `WHERE` gave `syntax error at or near "LEFT"`. Fixed in `routes/cart.js`.
- **A join only makes another table's columns available.** You still have to list them in `SELECT`, renamed with `AS` if they clash: `ab.name AS artist_band_name`. Fixed in `routes/cart.js`.
- **A shared helper spreads one mistake everywhere.** Every cart route ends with `getCartDetail`, so one broken query failed 8 tests, checkout included.
- **`LEFT JOIN` keeps rows with no match,** such as an album with no artist. A plain `JOIN` drops them.
- **When two joined tables share a column name, prefix every column** (`a.name`, `ab.name`). Use `AS` to rename clashing columns, as in `ab.name AS artist_band_name`.
- **SQL runs inside psql, not in zsh.** `psql -d PhysicalCDStore` opens it, every statement ends with `;`, and `\q` quits. A prompt ending in `-#` means psql is still waiting for the `;`. For a single query: `psql -d PhysicalCDStore -c "SELECT ...;"`.
- **Files must be saved before running them.** psql reads the file on disk, not the editor.
- **The values array fills the placeholders in order:** the first item goes into `$1`, the second into `$2`, and so on. With one value too few, Postgres says `bind message supplies 3 parameters, but prepared statement "" requires 4`. Fixed in `routes/auth.js`.
- **The column list in `INSERT` is what you store. `RETURNING` is what you get back.** `address` belonged in `RETURNING`, because nothing is inserted into it at registration. Fixed in `routes/auth.js`.
- **Columns in `CREATE TABLE` need a comma between them,** and none after the last one. A missing comma made the new `google_id` column a syntax error. Fixed in `db/schema.sql`.
- **The parts of an `UPDATE` go in a fixed order:** `UPDATE`, `SET`, `WHERE`, `RETURNING`. Every condition belongs in `WHERE`. An `AND google_id IS NULL` placed after `RETURNING` was read as part of the column list, giving `argument of AND must be type boolean, not type character varying`. Fixed in `config/googleUser.js`.
- **Postgres checks the whole statement before running it.** A broken query fails even when it would match no rows, so the bad `UPDATE` above also broke creating brand-new users.

### Examples: writing SQL in JavaScript (`pg`)
**Values always go through placeholders.** `db.query` takes the SQL as its first argument and an array of values as its second. Postgres fills `$1` with the first item, `$2` with the second, and so on.
```js
// ✅ one value
const result = await db.query(
  'SELECT id, username FROM customers WHERE username = $1',
  [username]
);
const user = result.rows[0]; // rows is an array; rows[0] is undefined if nothing matched

// ✅ several values, in the same order as the columns
await db.query(
  'INSERT INTO customers (name, username, email_address, google_id) VALUES ($1, $2, $3, $4)',
  [name, username, email, googleId]
);
```

**`RETURNING` sends back the row you just inserted or changed,** so you don't need a second `SELECT`.
```js
// ✅ INSERT, then use the new row
const result = await db.query(
  'INSERT INTO customers (username, email_address, password_hash) VALUES ($1, $2, $3) RETURNING id, username, email_address',
  [username, email, hash]
);
const newUser = result.rows[0];

// ✅ UPDATE ... RETURNING also tells you whether anything matched
const linked = await db.query(
  'UPDATE customers SET google_id = $1 WHERE email_address = $2 RETURNING id, username',
  [googleId, email]
);
if (linked.rows.length > 0) {
  // a row matched and was changed
}
```

**Backticks and `${}` are only for your own fixed text,** such as a column list. Never for a value that came from a user.
```js
const FIELDS = 'id, name, username, email_address, address';

// ✅ backticks: JavaScript fills in FIELDS; Postgres fills in $1
await db.query(`SELECT ${FIELDS} FROM customers WHERE id = $1`, [id]);
```

**Common mistakes:**
```js
// ❌ a value inside ${}: anyone can type SQL into it (SQL injection)
db.query(`SELECT * FROM customers WHERE username = '${username}'`);

// ❌ ${} inside single or double quotes is sent as literal text
//    → syntax error at or near "$"   (fixed in config/googleUser.js)
db.query("SELECT ${FIELDS} FROM customers WHERE id = $1", [id]);

// ❌ a condition after RETURNING is read as a returned column
//    → argument of AND must be type boolean   (fixed in config/googleUser.js)
db.query(`UPDATE customers SET google_id = $1 WHERE email_address = $2 RETURNING ${FIELDS} AND google_id IS NULL`, [id, email]);
// ✅ conditions go in WHERE, before RETURNING
db.query(`UPDATE customers SET google_id = $1 WHERE email_address = $2 AND google_id IS NULL RETURNING ${FIELDS}`, [id, email]);

// ❌ placeholders but no array → there is no parameter $1
db.query('SELECT * FROM customers WHERE id = $1');

// ❌ 4 placeholders, 3 values → bind message supplies 3 parameters, but ... requires 4
db.query('INSERT INTO t (a, b, c, d) VALUES ($1, $2, $3, $4)', [a, b, c]);
```

**For `LIKE` searches, the `%` goes in the value, not in the SQL:**
```js
// ✅ albums whose name contains the search term, any case
await db.query('SELECT name FROM albums WHERE name ILIKE $1', [`%${term}%`]);
```
In `LIKE`, `_` matches any single character, so a real underscore is written `\_` in SQL. Inside a JavaScript string, the backslash itself must be doubled: `'test\\_%'`, as in the tests' cleanup.

**Duplicate-value errors carry a code and the name of the rule that was broken:**
```js
try {
  await db.query('INSERT ...', [...]);
} catch (err) {
  if (err.code === '23505' && err.constraint === 'customers_username_key') {
    // only the username was taken
  } else {
    throw err; // anything else is a real problem
  }
}
```
`\d tablename` in psql lists the constraint names.

**In `CREATE TABLE`, columns are separated by commas, and the last one has none:**
```sql
CREATE TABLE "customers" (
  "id" INT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  "email_address" varchar(50) UNIQUE NOT NULL,   -- comma: another column follows
  "google_id" varchar(255) UNIQUE                -- no comma: the last column
);
```

## Swagger docs (`@openapi` comments)
- **The comments are YAML, and in YAML indentation is the structure.** Start every line with ` * `, indent only with spaces, and line up items in the same list exactly.
- **`parameters` describe what the client sends** (`?genre=Jazz`). Fields the API returns belong in the response schema.
- **A list response needs `type: array` and then `items:`.** Use `allOf` inside `items` to say "an Album plus extra fields."
- **`AlbumInput` and `Album` are different.** `AlbumInput` is the request body for creating or editing. `Album` is what the API returns.
- **Check the docs from the terminal:** `node -e "console.log(require('./config/swagger').paths['/albums'].get)"`. Errors print as `YAMLSyntaxError`.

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
- **Words without quotes are variable names.** `toContain(POST)` fails with `POST is not defined`, and `toHaveProperty(image_url)` with `image_url is not defined`. Fixed in `tests/cart.test.js`.
- **Read config in tests from `process.env`** (such as `CLIENT_URL`) instead of typing the value, so the tests still pass when it changes.
- **A test with no `expect` always passes,** so it proves nothing.
- **Don't copy setup a test file doesn't need.** Every test file that loads the app still needs `afterAll(() => db.end())`, or Jest won't exit.
- **Run one file:** `npx jest tests/albums.test.js`. Add `-t "word"` to run only tests whose names include that word.
- **A failing test must fail for the right reason.** Read the message before changing the code. A number as the password got a `400` from a different check, which hid the real failure. Fixed in `tests/auth.test.js`.
- **The status is on the response, not in the body:** `res.status`. `res.body.status` is `undefined`. Fixed in `tests/auth.test.js`.
- **Jest stops a test at its first failing `expect`,** so mistakes in later lines stay hidden until the earlier ones pass. Fixed in `tests/auth.test.js`.
- **When one change breaks many tests, start with the first error message.** One undefined variable in `/register` failed five tests, because the later tests needed the users it should have created. Fixed in `routes/auth.js`.
- **A test can depend on old behavior.** Once `/register` logged users in, "401 before logging in" needed a client with no cookies, `request(app)`, instead of the shared agent. Fixed in `tests/auth.test.js`.
- **Keep the test name prefix the cleanup looks for** (`test_`), or rows stay in the database after every run. Fixed in `tests/auth.test.js`.
- **A route that never responds shows up as a test timeout** (`Exceeded timeout of 5000 ms`), not as an error. It can also fail other test files: the stuck file's cleanup ran late and deleted users the cart tests were still using. Seen in `tests/auth.test.js`, fixed in `routes/auth.js`.
- **Use `npm test`, not `npx jest`.** The script adds `--runInBand`, which runs one test file at a time. The test files share one database, so running them in parallel can make them break each other. See `package.json`.
- **OAuth can be tested without Google.** `GET /auth/google` should answer `302` to `accounts.google.com`, and `GET /auth/google/callback?error=access_denied` (what Google sends after Cancel) should redirect to `/login?error=google`. See `tests/auth.test.js`.
- **A helper can be tested without the app.** `require` it and call it straight away, as `tests/googleUser.test.js` does with `findOrCreateGoogleUser`. Then check the database directly with `db.query` for things the function doesn't return, such as `google_id`.
- **A test that expects `null` passes against a function that always returns `null`.** With no parameter, `safeReturnTo` returned `null` for everything, so 5 of 7 tests passed by luck. Start from a stub that returns `undefined`, so every test fails first. Fixed in `config/returnTo.js`.
- **`typeof` doesn't throw on a name that was never declared.** `typeof value` gave `'undefined'` because the function had no `value` parameter. Fixed in `config/returnTo.js`.
- **`||` doesn't repeat the comparison.** `value[1] === '/' || '\\'` is always true, because a non-empty string counts as true. Write both sides in full: `value[1] === '/' || value[1] === '\\'`. Fixed in `config/returnTo.js`.
- **`'\\'` in a JavaScript string is one backslash.** A single `\` starts an escape: `'/\evil.com'` would be `/evil.com`. See `tests/returnTo.test.js`.
- **To test a session, keep one agent:** `const agent = request.agent(app)`, then send every request with it. `request.agent(app).post(...)` throws its cookies away. Fixed in `tests/auth.test.js`.
