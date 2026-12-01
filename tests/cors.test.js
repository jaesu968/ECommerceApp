// testing cors
const request = require('supertest');
const app = require('../app');
const db = require('../db/pool'); // database to work with db pool

const CLIENT_URL = process.env.CLIENT_URL

// after all clear the query and the db connection
afterAll(async () => {
    await db.end();
});

// testing out CORS
describe('test cors', () => {

    // test allowed origin
    test('allows the client origin with credentials', async () => {
        const res = await request(app).get('/albums').set('Origin', CLIENT_URL);

        expect(res.statusCode).toBe(200);
        expect(res.headers['access-control-allow-origin']).toBe(CLIENT_URL);
        expect(res.headers['access-control-allow-credentials']).toBe('true');
    });

    // test an other origin
    test('test does not allow other origins', async () => {
        const res = await request(app).get('/albums').set('Origin', 'http://evil.example');

        expect(res.statusCode).toBe(200);
        expect(res.headers['access-control-allow-origin']).not.toBe('http://evil.example');
        expect(res.headers['access-control-allow-origin']).toEqual(CLIENT_URL);

    });

    // Pre-flight tests
    // test a post request
    test('test a post request is allowed for a cart', async () => {
        const res = await request(app).options('/cart').set('Origin', CLIENT_URL)
        .set('Access-Control-Request-Method', 'POST')
        .set('Access-Control-Request-Headers', 'content-type');

        expect(res.statusCode).toBe(204); // success with no body
        expect(res.headers['access-control-allow-methods']).toContain('POST');
        expect(res.headers['access-control-allow-origin']).toBe(CLIENT_URL);

    });
    }
)