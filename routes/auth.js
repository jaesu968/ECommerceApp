// route for authentication
const express = require('express'); // import express
const router = express.Router(); // import router for routing
const passport = require('passport'); // import passport for authentication / authorization flow
const bcrypt = require('bcrypt'); // import bcrypt for secure passwords
// import db to query the database
const db = require('../db/pool'); // can use the db pool to query the database
const { safeReturnTo } = require('../config/returnTo');

/**
 * @openapi
 * /register:
 *   post:
 *     summary: register a new user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RegisterInput'
 *     responses:
 *       201:
 *         description: The user was registered
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Customer'
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       409: { $ref: '#/components/responses/Conflict' }
 */

/* POST /register , registering a new user*/
router.post('/register', async function(req, res, next) {
    // destructure username, password, and email_address from req.body
    const { name, username, password, email_address } = req.body;
    // validate that all 3 of these are present , if not throw a 400 error
    // all 3 must be non-empty strings
    if (typeof username !== 'string' || typeof password !== 'string' || typeof email_address !== 'string'){
        return res.status(400).json({message: 'Username, password, and email address are required'});
    } else if(!username || !password || !email_address){
        return res.status(400).json({message: 'Username, password, and email address are required'});
    } else if (username.length > 20){
        return res.status(400).json({message: 'Username must be 20 characters or less'});
    } else if(name !== undefined && (typeof name !== 'string' || name.length > 100)){
        return res.status(400).json({message: 'Name must be text of 100 characters or less'});
    } else if (email_address.length > 50){
        return res.status(400).json({message: 'Email address must be 50 characters or less'});
    }

    // next use a try-catch block for db insertion
    try {
        // store a hash of the password using bcrypt, so any bcrypt error reachees the next(err)
        const password_hash = await bcrypt.hash(password, 10);
        // make a query to insert the user into the db
        const result = await db.query("INSERT INTO customers (name, username, email_address, password_hash) VALUES ($1, $2, $3, $4) RETURNING id, name, username, email_address, address",
            [name, username, email_address, password_hash]
        );
        // store the new row in a variable
        const newUser = result.rows[0];
        // return the user to the client
        return req.logIn(newUser, (err) => {
                if(err){
                    return next(err);
                } else {
                    // returning here is safe because RETURNING never selects password_hash
                    return res.status(201).json(newUser);
                }
            });
    } catch (err) {
        if(err.code === '23505'){
            // err.constraint tells you username vs email - respond with 409
            return res.status(409).json({message: 'Username or email address already exists'});
        }
        next(err); // anything else is a genuine server error
    }

});

/**
 * @openapi
 * /login:
 *   post:
 *     summary: login a user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginInput'
 *     responses:
 *       200:
 *         description: The user was logged in
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Customer'
 *       401: { $ref: '#/components/responses/Unauthorized' }
 */

// next , POST /login , logging in a user
router.post('/login', (req, res, next) => {
    passport.authenticate('local', (err, user, info) => {
        // if err -> next(err); no user -> 401 with info.message; else req.logIn(user, cb)
        // })(req, res, next);
        if(err){
            next(err);
        } else if(!user){
            return res.status(401).json(info);
        } else {
            req.logIn(user, (err) => {
                if(err){
                    next(err);
                } else {
                    // send only fields that are safe to be public
                    return res.status(200).json({ id: user.id, username: user.username, email_address: user.email_address, name: user.name, address: user.address});
                }
            });
        }
    })(req, res, next);
});

/**
 * @openapi
 * /logout:
 *   post:
 *     summary: logout a user
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: The user was logged out
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message: {type: string, example: Successfully logged out }
 */

// POST /logout , logging out a user
router.post('/logout', (req, res, next) => {
    req.logout((err) => {
        if(err){
            return next(err);
        } else {
            return res.json({ message: "Successfully logged out"});
        }
    });
});

// Google Login
// Sign-in is a chain of full-page redirects, not a fetch:
//   client link  (?returnTo=/page) -> GET /auth/google (saves returnTo) -> Google's sign-in screen
//   -> GET /auth/google/callback -> back to the client (CLIENT_URL) + returnTo
// Tested in tests/auth.test.js ('Google login').

// Runs before Passport: remembers where to send the user after login.
// Only safe, same-site paths are stored (see config/returnTo.js) anything else stores null,
// which also clears a value left over from an earlier login that was abandoned.
function rememberReturnTo(req, res, next) {
    req.session.returnTo = safeReturnTo(req.query.returnTo);
    next(); // hand over to passport authenticate, which redirects to Google
}

// Step 1: send the browser to Google.
// passport.authenticate() returns a middleware, so it is passed straight in as the second handler, after rememberReturnTo
// 'email' is needed, or profile.emails is missing and findOrCreateGoogleUser throws.
router.get('/auth/google',
    rememberReturnTo,
    passport.authenticate('google', { scope: ['profile', 'email']}));

// Step 2: Google sends the browser back here.
// Two handlers, run in order:
//   1. authenticate: on success it logs the user in (no req.logIn needed) and calls next();
//      on failure or Cancel (Google adds ?error=access_denied) it redirects to failureRedirect.
//   2. only runs on success: send the user back to the client, now logged in.
// Don't put the second handler inside authenticate(...): there it becomes a custom callback
// called as (err, user, info), and the request never gets a response.
router.get('/auth/google/callback',
    passport.authenticate('google', { failureRedirect:
        `${process.env.CLIENT_URL}/login?error=google`,
        // Passport replaces the session at login; this keeps returnTo in the new one
        keepSessionInfo: true
    }),
    (req,res) => {
        const returnTo = req.session.returnTo || ''; // null or missing -> home page
        delete req.session.returnTo; // use it once only
        res.redirect(process.env.CLIENT_URL + returnTo);
    });



module.exports = router;
