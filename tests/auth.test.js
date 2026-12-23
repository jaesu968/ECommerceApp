// testing for authentication
const request = require('supertest');
const app = require('../app');
const db = require('../db/pool');

// Unique per run so repeated runs never collide on the UNIQUE constraints.
// "test_" + 13-digit timestamp = 18 chars, inside username's varchar(20).
const stamp = `test_${Date.now()}`;
const newUser = {
  name: 'Test User',
  username: stamp,
  password: 'secret123',
  email_address: `${stamp}@example.com`,
};

afterAll(async () => {
  // "\\_" escapes the underscore, which is a single-char wildcard in LIKE
  await db.query("DELETE FROM customers WHERE username LIKE 'test\\_%'");
  await db.end();
});

describe('POST /register', () => {
  test('creates a user and never returns the password hash', async () => {
    const res = await request(app).post('/register').send(newUser);

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body.name).toBe(newUser.name)
    expect(res.body.username).toBe(newUser.username);
    expect(res.body.email_address).toBe(newUser.email_address);
    expect(res.body).not.toHaveProperty('password_hash');
    expect(res.body).not.toHaveProperty('password');
  });

  test('rejects a duplicate username with 409', async () => {
    const res = await request(app)
      .post('/register')
      .send({ ...newUser, email_address: `other_${stamp}@example.com` });

    expect(res.status).toBe(409);
  });

  test('rejects missing fields with 400', async () => {
    const res = await request(app).post('/register').send({ username: 'nopassword' });
    expect(res.status).toBe(400);
  });

  test('rejects a name longer than 100 chars with 400', async () => {
    const res = await request(app)
    .post('/register')
    .send({...newUser,  name: 'a'.repeat(101), username: `${stamp}l`, email_address: `other_a${stamp}@example.com`});

    expect(res.status).toBe(400);


  })

  test('rejects a username longer than 20 chars with 400', async () => {
    const res = await request(app).post('/register').send({
      username: 'a'.repeat(21),
      password: 'secret123',
      email_address: 'longname@example.com',
    });
    // 400, not 500 — the guard must catch it before Postgres does
    expect(res.status).toBe(400);
  });
});

describe('POST /login', () => {
  test('rejects a wrong password with 401', async () => {
    const res = await request(app)
      .post('/login')
      .send({ username: newUser.username, password: 'wrongpassword' });

    expect(res.status).toBe(401);
  });

  test('rejects an unknown username with 401', async () => {
    const res = await request(app)
      .post('/login')
      .send({ username: 'nobody_here', password: 'secret123' });

    expect(res.status).toBe(401);
  });

  test('accepts correct credentials and never returns the password hash', async () => {
    const res = await request(app)
      .post('/login')
      .send({ username: newUser.username, password: newUser.password });

    expect(res.status).toBe(200);
    expect(res.body.name).toBe(newUser.name);
    expect(res.body).toHaveProperty('address');
    expect(res.body.username).toBe(newUser.username);
    expect(res.body).not.toHaveProperty('password_hash');
  });

  test('rejects password login for an account with no password', async() => {
    const noPassUser = `${stamp}g`;
    await db.query(`INSERT INTO customers (username, email_address) VALUES ($1, $2)`,
       [noPassUser, `${stamp}g@example.com`]
      );
    const res = await request(app)
      .post('/login')
      .send({ username: noPassUser, password: `secret123` });

      expect(res.status).toBe(401);
  })
});

describe('session lifecycle', () => {
  // An agent keeps cookies between requests — the supertest equivalent of curl -c/-b
  const agent = request.agent(app);
  const sessionUser = {
    username: `${stamp}s`,
    password: 'secret123',
    email_address: `${stamp}s@example.com`,
  };

  beforeAll(async () => {
    await request(app).post('/register').send(sessionUser);
  });

  test('GET /users/me is 401 before logging in', async () => {
    const res = await agent.get('/users/me');
    expect(res.status).toBe(401);
  });

  test('GET users/me returns the user after logging in', async () => {
    const login = await agent
      .post('/login')
      .send({ username: sessionUser.username, password: sessionUser.password });
    expect(login.status).toBe(200);

    // This is the deserializeUser proof: a separate request that only
    // works if the session cookie round-tripped and rehydrated req.user
    const me = await agent.get('/users/me');
    expect(me.status).toBe(200);
    expect(me.body.username).toBe(sessionUser.username);
    expect(me.body).not.toHaveProperty('password_hash');
  });

  test('GET users/me is 401 again after logging out', async () => {
    const out = await agent.post('/logout');
    expect(out.status).toBe(200);

    const me = await agent.get('/users/me');
    expect(me.status).toBe(401);
  });

  // test a non-string password used to crash the server inside bcrypt
  test('rejects a numeric password with a 400 instead of crashing', async () => {
    const res = await request(app)
      .post('/register')
      .send({ username: `n${stamp}`, password: 12345678, email_address: `n_${stamp}@example.com` });
    expect(res.status).toBe(400);
  });

  // registering logs the user in
  test('registering logs the user in', async () => {
    const agent = request.agent(app);
    const res = await agent
      .post('/register')
      .send({ name: `a${stamp}`, username: `${stamp}r`, password: 'secret987', email_address: `a_${stamp}@example.com` });

    expect(res.status).toBe(201);

    const res2 = await agent.get('/users/me')

    expect(res2.status).toBe(200);
    expect(res2.body.username).toBe(`${stamp}r`)

  });
});

// These check only the redirects, so they never contact Google.
// A full sign-in needs a real Google account, so that part is checked by hand in the browser.
// Plain request(app), not the shared agent: no session is needed.
describe('Google login', () => {

  test('GET /auth/google sends the browser to Google', async () => {
    const res = await request(app).get('/auth/google');

    // 302 = a redirect; location is where it sends the browser (Google, with our client id in the URL)

    expect(res.status).toBe(302);
    expect(res.headers.location).toMatch(/accounts\.google\.com/);
    expect(res.headers.location).toContain(process.env.GOOGLE_CLIENT_ID);
  });

  test('A refused sign-in goes back to the login page', async () => {
    // ?error=access_denied is exactly what Google sends when someone clicks Cancel
    const res = await request(app).get('/auth/google/callback?error=access_denied');

    expect(res.status).toBe(302);
    expect(res.headers.location).toBe(`${process.env.CLIENT_URL}/login?error=google`)
  })
})
