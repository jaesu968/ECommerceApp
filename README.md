# CD Store E-Commerce API

A REST API for an online store that sells physical CDs. Customers can register, browse albums and artists, manage a shopping cart, check out with a (simulated) card payment, and view their past orders. A React client is being built on top of it in `client/`.

Built with **Node.js, Express, PostgreSQL, Passport** (session login with a password or a Google account), **Swagger** (API docs) and **Jest + Supertest** (tests).

## Setup

Requires Node.js and PostgreSQL.

1. Install dependencies:
   - `npm install`

2. Create the database and load the schema and sample data:
   - `createdb PhysicalCDStore`
   - `psql -d PhysicalCDStore -f db/schema.sql`
   - `psql -d PhysicalCDStore -f db/seed.sql`

   **Warning:** `seed.sql` empties the catalog *and* every cart and order, so only run it on a new database.

   **Already have the database from an earlier version?** Don't re-run `schema.sql` or `seed.sql`. Run these instead, which change the tables without deleting anything (both are safe to run again):
   - `psql -d PhysicalCDStore -1 -v ON_ERROR_STOP=1 -f db/add_album_details.sql` adds the album description and cover image columns.
   - `psql -d PhysicalCDStore -1 -v ON_ERROR_STOP=1 -f db/add_google_login.sql` lets customers have no password and adds the `google_id` column, for Google sign-in.

3. Create your environment file and fill in your own values:
   - `cp .env.example .env`. Never commit `.env`.
   - `SESSION_SECRET` can be any long random string. The `DB_*` variables are your PostgreSQL connection details.
   - `CLIENT_URL` is the address of the React client, which the API allows to call it (CORS). Locally it's `http://localhost:5173`, with no trailing slash.
   - `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` and `GOOGLE_CALLBACK_URL` are for Google sign-in. See [Setting up Google sign-in](#setting-up-google-sign-in) below for how to get them. The server won't start without `GOOGLE_CLIENT_ID` (it stops with `OAuth2Strategy requires a clientID option`), so set up Google first, or put any placeholder there for now if you only need the rest of the API.

4. Start the server:
   - `npm start`, or
   - `npm run dev` (restarts on file changes)

### Setting up Google sign-in
"Continue with Google" needs your own Google Cloud project, which tells Google which app is asking and where to send users back. It's free, and no billing account is needed. Google changes the console's layout from time to time, so the menu names below may differ slightly.

**Tip: if you can't find an option, use the search bar** at the top of the console. Searching for **APIs & Services** gets you back to the right area from anywhere, and searching for a page by name (such as **OAuth consent screen** or **Credentials**) usually takes you straight to it.

1. **Create a project.** Go to [console.cloud.google.com](https://console.cloud.google.com) and sign in with your Google account. Open the project picker at the top of the page, choose **New project**, give it a name (such as `CD Store`) and click **Create**. Make sure the new project is selected in the picker before going on.

2. **Set up the consent screen.** This is the page users see when Google asks "Allow CD Store to see your name and email?". Open the menu (☰) → **APIs & Services** → **OAuth consent screen**. In newer versions of the console this opens the **Google Auth Platform**; click **Get started**.
   - **App name:** for example `CD Store`. **User support email:** your own email.
   - **Audience:** choose **External**. (**Internal** is only for Google Workspace organizations.)
   - **Contact information:** your own email again.
   - Agree to the policy and click **Create**.

3. **Add yourself as a test user.** A new app starts in **Testing** mode, where only the accounts you list can sign in. Everyone else sees "Access blocked". Go to **Audience** (in older consoles, the consent screen's **Test users** section), click **Add users** and enter the Google account(s) you'll sign in with. You can add up to 100.

4. **Create the OAuth client.** Go to **Clients** (in older consoles, **APIs & Services** → **Credentials** → **Create credentials** → **OAuth client ID**) and click **Create client**.
   - **Application type:** Web application. **Name:** anything, such as `CD Store local`.
   - **Authorized redirect URIs:** click **Add URI** and enter `http://localhost:3000/auth/google/callback`. It must match `GOOGLE_CALLBACK_URL` exactly: `http`, not `https`, port `3000` (the API, not the client), and no trailing slash.
   - **Authorized JavaScript origins** can stay empty, because the sign-in runs on the server.
   - Click **Create**.

5. **Copy the credentials into `.env`.** Google shows a **Client ID** (ending in `.apps.googleusercontent.com`) and a **Client secret**:
   ```
   GOOGLE_CLIENT_ID=<your client id>
   GOOGLE_CLIENT_SECRET=<your client secret>
   GOOGLE_CALLBACK_URL=http://localhost:3000/auth/google/callback
   ```
   Keep the secret private. It only goes in `.env`, never in the client or in Git. Newer consoles show the secret only once when the client is created, so copy it straight away. If you lose it, add a new secret on the client's page.

6. **Restart the API.** It reads `.env` only at startup, and nodemon doesn't watch `.env`, so type `rs` in its terminal (or stop and start it).

7. **Try it.** With the API and the client both running, click **Continue with Google** on `http://localhost:5173/login`, or open `http://localhost:3000/auth/google`. After signing in you should be back on the client, logged in.

**If Google shows an error page,** read its message:
- `redirect_uri_mismatch`: the redirect URI in step 4 and `GOOGLE_CALLBACK_URL` aren't exactly the same. Changes in the console can take a few minutes to apply.
- **Access blocked** or **app has not completed the Google verification process**: the account you used isn't a test user (step 3).
- `invalid_client` or `OAuth client was not found`: `GOOGLE_CLIENT_ID` or `GOOGLE_CLIENT_SECRET` is wrong, or the API wasn't restarted after editing `.env`.

**When you deploy,** add the deployed callback (such as `https://your-api.onrender.com/auth/google/callback`) as another redirect URI on the same client, and set `GOOGLE_CALLBACK_URL` to it on the server. To let anyone sign in, not just test users, publish the app under **Audience** → **Publish app**. Apps that ask only for name and email don't usually need Google's review.

## Using the API
Interactive docs are at `http://localhost:3000/api-docs`.
1. Log in with `POST /login` on the docs page. The session cookie is then sent automatically. (The Authorize button doesn't apply to cookie sessions.)
2. Checkout uses a fake payment. Test card `4242424242424242` succeeds, and `4000000000000002` is declined with a `402` error.

## Endpoints
- Auth: `POST /register`, `POST /login` and `POST /logout`. Registering also logs the new user in.
- Google sign-in: `GET /auth/google` sends the browser to Google. Google sends it back to `GET /auth/google/callback`, which logs the user in and redirects to `CLIENT_URL`, or to `CLIENT_URL/login?error=google` if sign-in was cancelled or failed. `GET /auth/google?returnTo=/products/3` sends the user back to that page instead. Only paths on the client are accepted; anything else, such as `//other-site.com`, is ignored and the user lands on the home page. Open these in the browser, not from the docs page or `fetch`.
- Auth fields: `name` is optional, up to 100 characters. All three user routes (`/register`, `/login`, `GET /users/me`) return the same fields: `id`, `name`, `username`, `email_address` and `address`.
- Users: `GET /users/me`, `GET / PUT / DELETE /users/{id}`
- Albums: `GET / POST /albums`, `GET / PUT / DELETE /albums/{id}`. Both `GET` routes return each album's description, cover image path and artist name, and `GET /albums/{id}` also returns its songs.
- Artists: `GET / POST /artists`, `GET / PUT / DELETE /artists/{id}`
- Cart: `POST /cart`, `GET /cart/{cartId}`, `POST /cart/{cartId}/items`, `PUT / DELETE /cart/{cartId}/items/{albumId}`, `POST /cart/{cartId}/checkout`. `POST /cart` creates your cart the first time and returns the same one after that. The `GET` and item routes return the whole cart: each item's album name, price, cover image path, artist name, quantity and line total, plus the cart's `total`.
- Orders: `GET /orders`, `GET /orders/{orderId}`

## Testing
Run `npm test`. The tests need the seeded database, with `add_google_login.sql` applied, and the `GOOGLE_*` and `CLIENT_URL` values in `.env`. The Google tests check only the redirects, so they never contact Google. Use `npm test` rather than `npx jest`: it runs one test file at a time, because the files share the database.

## Running the client
The React client (**React, React Router, Vite**) is in `client/`. It is in progress. Working so far:
- **Shop** (`/products`): a grid of every album with its cover, artist, description and price
- **Album details** (`/products/:id`): one album's cover, details and track list, with an **Add to cart** button. Logged out, it sends you to log in and then back to the album.
- **Create an account** (`/register`): full name (stored as `name`, optional), username, email and password, with the password typed twice. A new account is logged in straight away.
- **Log in** (`/login`): username and password. After logging in, you go back to the page you were trying to visit.
- **Continue with Google** (on `/login`): signs in with a Google account, creating a customer on the first visit. If sign-in is cancelled, the login page says so. Like password login, it takes you back to the page you were trying to visit, such as the album you clicked **Add to cart** on.
- **Cart** (`/cart`): each album in your cart with its cover, artist, quantity and line total, plus the subtotal and a link to checkout. **−** and **+** change the quantity (**−** stops at 1), and **Remove** takes an album out. An empty cart links back to the shop.
- **Header**: shows your name and a **Log Out** button when you're logged in, or a **Log In** link when you're not. **Cart (N)** shows how many CDs are in your cart.

Checkout and order history are placeholders for now. The cart, checkout and order pages need an account: if you're logged out, they send you to the login page. The design mockups are in `docs/mockups/`.

Requires Node.js 22.13 or later, and the API running. In a second terminal, from the project root:
1. `cd client`
2. `npm install`
3. `cp .env.example .env`, then set `VITE_API_URL` to the API's address (locally `http://localhost:3000`, with no trailing slash)
4. `npm run dev`
5. Open `http://localhost:5173`

Other commands, run from `client/`:
- `npm run lint` checks the code with ESLint. It prints nothing when there are no problems.
- `npm run format` formats every file in `src/` with Prettier.

### How the client calls the API
All API requests go through `client/src/api/`:
- `client.js` holds the API's address (from `VITE_API_URL`) and sends every request with `credentials: 'include'`, so the login cookie is sent. When a request has a body, it sends it as JSON. If the API replies with an error, it throws an `Error` containing the API's message, with the HTTP status in `error.status`.
- `albums.js` has `getAlbums()` and `getAlbum(id)`.
- `auth.js` has `register(user)`, `login(credentials)`, `logout()` and `getCurrentUser()`. `getCurrentUser()` returns `null` when nobody is logged in. It also exports `GOOGLE_LOGIN_URL`, the address the "Continue with Google" link points to.
- `cart.js` has `getMyCart()`, `getCart(cartId)`, `addToCart(cartId, albumId, quantity)`, `updateCartItem(cartId, albumId, quantity)` and `removeCartItem(cartId, albumId)`.

Pages call these functions instead of using `fetch` directly, so the API's address is set in one place. Each page that loads data shows a loading message while it waits, and the API's error message if the request fails.

### How the client knows who is logged in
- `AuthProvider` (`client/src/context/`) wraps the whole app. When the app starts, it asks the API who is logged in (`GET /users/me`), so a login survives a page reload.
- Any component can call `useAuth()` to get the current `user`, `isLoading`, and the `login`, `register` and `logout` functions. These call the API and update `user`, so the header changes straight away.
- `CartProvider` (`client/src/context/`) sits inside `AuthProvider`. Whenever someone logs in, it loads their cart (`POST /cart` for the id, then `GET /cart/{id}`). Any component can call `useCart()` to get the `cart`, `itemCount`, and `addItemToCart`, `updateItemInCart` and `removeItemFromCart`. These update the shared cart, so the header count changes straight away. After logout, `cart` is `null` and the count is 0.
- `RequireAuth` (`client/src/components/`) wraps the cart, checkout and order pages. It waits until the first check has finished, then shows the page or sends a logged-out visitor to `/login`.

## Design notes
- **One cart per customer:** a UNIQUE constraint enforces it. Adding an album that's already in the cart increases its quantity instead of adding a duplicate line.
- **Checkout is a single transaction:** it locks the cart row (`SELECT ... FOR UPDATE`), so the same cart can't be checked out twice at once. If the payment is declined, everything rolls back and the cart is left untouched.
- **Orders keep a record of the sale:** each order stores the prices and customer details at the time of purchase, so later price changes or profile edits don't change past orders.
- **Clear error codes:**
  - `400` means the input is invalid.
  - `401` means you're not logged in.
  - `403` means you're logged in, but the resource belongs to someone else.
  - `404` means the resource doesn't exist.
  - `409` means the request conflicts with existing data, such as a duplicate username or deleting an artist who still has albums.
- **Cover images live in the client:** the files are in `client/public/covers/`, and the database stores only their path (such as `/covers/blue-hour.jpg`). The covers are original artwork made for the fictional sample albums.
- **CORS allows only the client:** the API accepts browser requests only from the address in `CLIENT_URL`, with credentials enabled so the login cookie can be sent. It never allows every origin (`*`).
- **Passwords are hashed with bcrypt** and never returned by the API.
- **Google accounts:** a customer who signs in with Google has no password, so password login is refused for that account. The first Google sign-in links to an existing account with the same email, if that account isn't linked to Google yet. Otherwise it creates a new customer with a generated username (the email's first part plus 5 random digits). After that, the customer is found by their Google id, and the session works the same as a password login.
- **Catalog write routes are unauthenticated** for demo purposes. A production version would restrict them to admins.
