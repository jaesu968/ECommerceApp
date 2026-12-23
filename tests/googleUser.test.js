// testing for users that login with Google
const request = require('supertest');
const app = require('../app');
const db = require('../db/pool'); // database to work with db pool
const { findOrCreateGoogleUser, makeUsername } = require('../config/googleUser');

// need to set up user(s) that can be worekd with throughout testing

const stamp = `test_${Date.now()}`;

//helper function to set up a fake Google profile to work with
function fakeProfile(tag) {
    return {
        id: `${stamp}${tag}`,
        displayName: 'Google Tester',
        emails: [{ value: `${stamp}${tag}@example.com`}]
    };
}

// after all tests clear the query and the db connection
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

        // check db directly
        const result = await db.query(`SELECT google_id FROM customers WHERE id = $1`, [user.id]);

        // expect the first row to equal profile.id
        expect(result.rows[0].google_id).toBe(profile.id);
    });
    test('returns the same customer when the same Google account logs in again', async () => {
        // build one profile
        const profile = fakeProfile('b');
        // call findOrCreateGooglerUser twice with it
        const foundUserA = await findOrCreateGoogleUser(profile);
        const foundUserB = await findOrCreateGoogleUser(profile);

        expect(foundUserA.id).toBe(foundUserB.id);

    });
    test('links a Google account to an existing account with the same email', async () => {
        // register a normal account
        const res = await request(app)
            .post('/register')
            .send({ username: `${stamp}L`, password: 'secret123', email_address: `${stamp}L@example.com`});

        // build a proifle with the same email but it own id
        const profile = fakeProfile('L');

        // call function
        const linked = await findOrCreateGoogleUser(profile);

        // expect the second result's id to equal the first's
        expect(linked.id).toBe(res.body.id);
        // expect to never rerurn the password hash
        expect(linked).not.toHaveProperty('password_hash');
    });
    test(`use makeUsername on it's own and expect to match up to 14 lowercase letters or digits`, async () => {
        const newUsername = makeUsername(`Jane.Doe+shop@gmail.com`);

        expect(newUsername).toMatch(/^[a-z0-9]{1,14}_\d{5}$/)
    })

})