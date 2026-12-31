// returnTo proper page helper function for google login

// Only same-site paths are allowed, so a link can't use our login to send someone
// to another site afterwards (an "open redirect"). '//evil.com' and '/\evil.com'
// start with '/' but browsers treat them as another site, so they're refused too.

const safeReturnTo = (value) => {
    if(typeof value !== 'string'){
        return null;
    } else if(!value.startsWith('/')){
        return null;
    } else if(value[1] === '/' || value[1] === '\\'){
        return null;
    } else {
        return value;
    }
};

module.exports = { safeReturnTo };