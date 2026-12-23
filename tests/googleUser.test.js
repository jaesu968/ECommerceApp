// testing for users that log in with Google.
// These call findOrCreateGoogleUser directly, without going through Google or a route,
// then check the database to see what it really saved.
const request = require('supertest');
const app = require('../app');
const db = require('../db/pool'); // database to work with db pool
const { findOrCreateGoogleUser, makeUsername } = require('../config/googleUser');

// unique per run, so repeated runs never collide on the UNIQUE columns.
// It starts with test_ so the cleanup in afterAll can find these rows.
const stamp = `test_${Date.now()}`;

// helper function to build a fake Google profile, shaped like the one passport-google-oauth20 passes in.
// tag makes each test's id and email different.
function fakeProfile(tag) {
    return {
        id: `${stamp}${tag}`,
        displayName: 'Google Tester',
        emails: [{ value: `${stamp}${tag}@example.com`}]
    };
}

// after all tests: delete the test customers, then close the db connection (or Jest won't exit).
// \\_ is a real underscore; on its own, _ matches any single character in LIKE.
afterAll(async () => {
    await db.query("DELETE FROM customers WHERE email_address LIKE 'test\\_%'");
    await db.end();
});

describe('findOrCreateGoogleUser', () => {
    test('creates a new customer for a new Google account', async () => {
        const profile = fakeProfile('a');
        const user = await findOrCreateGoogleUser(profile);

        // check the user email address and profile email address are the same
        expect(user.email_address).toBe(profile.emails[0].value);
        // check the name to match
        expect(user.name).toBe(profile.displayName);
        // make sure user name is less than 20 characters long
        expect(user.username.length).toBeLessThanOrEqual(20);

        // check db directly: google_id isn't one of the returned FIELDS
        const result = await db.query(`SELECT google_id FROM customers WHERE id = $1`, [user.id]);

        // expect the first row to equal profile.id
        expect(result.rows[0].google_id).toBe(profile.id);
    });
    test('returns the same customer when the same Google account logs in again', async () => {
        // build one profile
        const profile = fakeProfile('b');
        // call findOrCreateGoogleUser twice with it: the second call is a returning user (step 1)
        const foundUserA = await findOrCreateGoogleUser(profile);
        const foundUserB = await findOrCreateGoogleUser(profile);

        expect(foundUserA.id).toBe(foundUserB.id);

    });
    test('links a Google account to an existing account with the same email', async () => {
        // register a normal password account first
        const res = await request(app)
            .post('/register')
            .send({ username: `${stamp}L`, password: 'secret123', email_address: `${stamp}L@example.com`});

        // build a profile with the same email (fakeProfile('L') makes ${stamp}L@example.com) but its own id
        const profile = fakeProfile('L');

        // call function: it should link the existing account (step 2), not create a new one
        const linked = await findOrCreateGoogleUser(profile);

        // expect the linked customer to be the one that registered
        expect(linked.id).toBe(res.body.id);
        // expect to never return the password hash
        expect(linked).not.toHaveProperty('password_hash');
    });
    test(`use makeUsername on it's own and expect to match up to 14 lowercase letters or digits`, async () => {
        // the dot and + are removed, and capitals become lowercase
        const newUsername = makeUsername(`Jane.Doe+shop@gmail.com`);
        // 1-14 letters or digits, an underscore, then exactly 5 digits

        expect(newUsername).toMatch(/^[a-z0-9]{1,14}_\d{5}$/)
    })

})