// file testing proper return to pages after google login
// import the helper function to be used
const { safeReturnTo } = require('../config/returnTo');

// testing safe return to the web app after google login
describe('safeReturnTo', () => {
    test('a normal page is returned to', () => {
        // a page like /products/3 is exactly what login.jsx will send
        const result = safeReturnTo('/products/3');

        expect(result).toBe('/products/3');
    });

    test('query strings used return properly', () => {
        // a query string
        const result = safeReturnTo('/products?genre=rock');

        expect(result).toBe('/products?genre=rock');
    });

    test('no ?returnTo in the URL at all, just returns to home page', () => {
        const result = safeReturnTo(undefined);

        expect(result).toBe(null);
    });

    test(`trying to return to another site is prevented`, () => {
        const result = safeReturnTo('https://evil.com');

        expect(result).toBe(null)
    });

    test('starts with / but browsers read // as "another site" so same as preventing to go different site', () => {
        const result = safeReturnTo('//evil.com');

        expect(result).toBe(null);
    });

    test('browsers turn \ into /, so this becomes //evil.com', () => {
        const result = safeReturnTo('/\\evil.com');

        expect(result).toBe(null);
    });

    test('express turns ?returnTo=/a&returnTo=/b into an array', () => {
        const result = safeReturnTo(['/a', '/b']);

        expect(result).toBe(null);
    })

})