const createError = require('http-errors');
const express = require('express');
const passport = require('passport'); // import passport
const logger = require('morgan');
const dotenv = require('dotenv').config(); // import dotenv
const swaggerUI = require('swagger-ui-express'); // import swagger
const swaggerSpec = require('./config/swagger'); // import swagger spec
const cors = require('cors'); // import cors


const indexRouter = require('./routes/index');
const usersRouter = require('./routes/users');
const authRouter = require('./routes/auth');
const albumsRouter = require('./routes/albums');
const artistsRouter = require('./routes/artists');
const cartRouter = require('./routes/cart');
const orderRouter = require('./routes/orders');

const app = express();

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true
}));

// setup express session
app.use(require('express-session')({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false
}));

// wire up the passport strategy
require('./config/passport');

// intialize passport
app.use(passport.initialize());
app.use(passport.session());


app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/', authRouter);
app.use('/albums', albumsRouter);
app.use('/artists', artistsRouter);
app.use('/api-docs', swaggerUI.serve, swaggerUI.setup(swaggerSpec)); // serve swagger
app.use('/cart', cartRouter);
app.use('/orders', orderRouter);

// catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404));
});

// error handler
app.use(function(err, req, res, next) {
  // a number too large for its column is bad input, not a server error
  if (err.code === '22003'){
    return res.status(400).json({ message: `A number in the request is out of range`});
  }
  const status = err.status || 500;
  if(status >= 500) console.error(err);
  res.status(status).json({
    message: status === 500 ? 'Internal Server Error' : err.message,
  });
});

module.exports = app;
