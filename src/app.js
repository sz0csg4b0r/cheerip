'use strict';

const path = require('path');
const express = require('express');
const morgan = require('morgan');
const config = require('./config');
const apiRoutes = require('./routes');
const pageRoutes = require('./routes/pages.routes');
const { errorHandler, apiNotFound } = require('./middlewares/errorHandler');

const app = express();

app.disable('x-powered-by');
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

if (config.env !== 'test') app.use(morgan('dev'));
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: false }));

// Statikus fájlok: frontend és feltöltött képek
app.use(express.static(path.join(config.rootDir, 'public')));
app.use(config.upload.publicPath, express.static(config.upload.dir, { maxAge: '7d' }));

// REST API – minden végpont a /api előtag alatt
app.use('/api', apiRoutes);
app.use('/api', apiNotFound);
app.use('/api', errorHandler);

// EJS oldalak
app.use('/', pageRoutes);
app.use((req, res) => res.status(404).render('pages/404', { title: 'Nem található', page: '404' }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).render('pages/404', { title: 'Hiba', page: '404', serverError: true });
});

module.exports = app;
