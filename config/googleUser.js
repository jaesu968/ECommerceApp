// find or create logic, test-first for Google User login
const db = require('../db/pool');

// fields we are working with
const FIELDS = 'id, name, username, email_address, address';

async function findOrCreateGoogleUser(profile) {
    // (already linked profile)??
    const linkedProfileCheck = await db.query(`SELECT ${FIELDS} FROM customers WHERE google_id = $1`,
        [profile.id]
    )
    // if result.rows[0] exists return it ASAP
    if(linkedProfileCheck.rows[0]){
        return linkedProfileCheck.rows[0];
    }
    // read the email; if it is missing, throw an Error
    const email = profile.emails?.[0]?.value;
    if(!email){
        throw new Error('Google account has no email');
    }
    // is the same email ??
    const sameEmail = await db.query(`UPDATE customers SET google_id = $1 WHERE email_address = $2 AND google_id IS NULL
         RETURNING ${FIELDS}`,
        [profile.id, email]
    )
    // if this returns a row , return that row
    if(sameEmail.rows.length > 0){
        return sameEmail.rows[0];
    }

    // cut the name to 100 characters, or null if there isn't one
    const newName = profile.displayName?.slice(0,100) || null;

    for(let attempt = 0; attempt < 5; attempt++){
        try{
        // INSERT ... RETURNING FIELDS, with makeUsername(email)
        const result = await db.query(`INSERT INTO customers (name, username, email_address, google_id) VALUES ($1, $2, $3, $4) RETURNING ${FIELDS}`,
            [newName, makeUsername(email), email, profile.id]
        )

        return result.rows[0];
        // return the first row
        } catch (err) {
            // username taken? -> continue (the loop tries again with new digits)
            if(err.code === '23505' && err.constraint === 'customers_username_key'){
                continue;
            }else {
            // anything else -> throw err
            throw err;
            }
        }
        // the loop finihsed without returning -> throw an Error
    }


    throw new Error('Could not create a unique username');
}


const makeUsername = (email) => {

    const randomFiveDigits = Math.floor(Math.random() * 100000).toString()
    // pad the beginning
    const newDigits = randomFiveDigits.padStart(5, '0');

    let base = email.split('@')[0].toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 14);

    if(base.length === 0){
        base = `user_${newDigits}`
    } else {
        base = `${base}_${newDigits}`
    }

    return base;
};

module.exports = { findOrCreateGoogleUser, makeUsername};