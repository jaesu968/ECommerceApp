// Turns a Google profile into a row in customers, for Google sign-in.
// Used by the Google strategy in config/passport.js; tested in tests/googleUser.test.js.
const db = require('../db/pool');

// the columns sent back to the app: same as every other auth route, and never password_hash
const FIELDS = 'id, name, username, email_address, address';

// Always returns a customer row or throws; it never returns nothing.
// The three steps run in this order on purpose:
//   1. find by google_id  (every sign-in after the first)
//   2. link by email      (someone who registered with a password first)
//   3. create a customer  (a brand-new user)
async function findOrCreateGoogleUser(profile) {
    // step 1: is this Google account already linked to a customer?
    // profile.id is Google's permanent id for the account (it never changes, unlike the email)
    const linkedProfileCheck = await db.query(`SELECT ${FIELDS} FROM customers WHERE google_id = $1`,
        [profile.id]
    )
    // if so, return it straight away: nothing else needs to happen
    if(linkedProfileCheck.rows[0]){
        return linkedProfileCheck.rows[0];
    }
    // read the email; if it is missing, throw an Error
    // ?.[0] is optional chaining for an index: undefined instead of a crash if emails is missing
    // (emails is only sent when the route asks for the 'email' scope)
    const email = profile.emails?.[0]?.value;
    if(!email){
        throw new Error('Google account has no email');
    }
    // step 2: does a customer already have this email? Link them by saving the google_id.
    // AND google_id IS NULL: only link an account that isn't linked to a Google account yet,
    // so a second Google account can't take over the link.
    // RETURNING gives back the changed row, so no second SELECT is needed.
    const sameEmail = await db.query(`UPDATE customers SET google_id = $1 WHERE email_address = $2 AND google_id IS NULL
         RETURNING ${FIELDS}`,
        [profile.id, email]
    )
    // a row came back -> it matched and was linked, so return it
    // no rows -> nobody has this email (or it is already linked), so carry on to step 3
    if(sameEmail.rows.length > 0){
        return sameEmail.rows[0];
    }

    // cut the name to 100 characters, or null if there isn't one
    const newName = profile.displayName?.slice(0,100) || null;

    // step 3: create a new customer with no password (password_hash stays NULL).
    // A generated username can clash with an existing one, so try up to 5 times,
    // each time with new random digits from makeUsername.
    for(let attempt = 0; attempt < 5; attempt++){
        try{
        // INSERT ... RETURNING FIELDS, with makeUsername(email)
        const result = await db.query(`INSERT INTO customers (name, username, email_address, google_id) VALUES ($1, $2, $3, $4) RETURNING ${FIELDS}`,
            [newName, makeUsername(email), email, profile.id]
        )

        // return the new customer
        return result.rows[0];
        } catch (err) {
            // 23505 = a UNIQUE rule was broken; the constraint name says which one.
            // username taken? -> continue (the loop tries again with new digits)
            if(err.code === '23505' && err.constraint === 'customers_username_key'){
                continue;
            }else {
            // anything else (such as the email already existing) is a real problem -> throw err
            throw err;
            }
        }
    }

    // the loop finished without returning: 5 clashes in a row -> throw an Error
    throw new Error('Could not create a unique username');
}


// Builds a username from an email: the part before @, lowercase, only a-z and 0-9,
// at most 14 characters, then _ and 5 random digits.
// e.g. Jane.Doe+shop@gmail.com -> janedoeshop_04217
// 14 + 1 + 5 = 20, the limit of the username column (varchar(20)).
const makeUsername = (email) => {
    // a random whole number from 0 to 99999
    const randomFiveDigits = Math.floor(Math.random() * 100000).toString()
    // pad the beginning with zeros so it is always 5 digits: 42 -> 00042
    const newDigits = randomFiveDigits.padStart(5, '0');

    // [^a-z0-9] matches anything that isn't a lowercase letter or digit; /g replaces every match
    let base = email.split('@')[0].toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 14);

    // an email like ...@example.com could leave nothing after cleaning, so fall back to 'user'
    if(base.length === 0){
        base = `user_${newDigits}`
    } else {
        base = `${base}_${newDigits}`
    }

    return base;
};

// makeUsername is exported only so the tests can check it on its own
module.exports = { findOrCreateGoogleUser, makeUsername};