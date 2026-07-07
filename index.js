const mongoose = require('mongoose');
require('./config/db');

const express = require('express');
const { engine: exphbs } = require('express-handlebars');
const path = require('path');
const router = require('./routes');
const cookieParser = require('cookie-parser');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const bodyParser = require('body-parser');
const expressValidator = require('express-validator');
const flash = require('connect-flash');
const createError = require('http-errors');
const passport = require('./config/passport');
const { prototype } = require('events');


require('dotenv').config({path : 'variables.env'});

const app = express();

// Habilitar body-parser
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({extended: true}));

// Validacion de campos
app.use(expressValidator());

// Habilitar handlebars como view
app.engine('handlebars',
    exphbs({
        defaultLayout: 'layout',
        helpers: require('./helpers/handlebars'),
    })
);
app.set('view engine','handlebars');

// static files
app.use(express.static(path.join(__dirname,'public')))

//app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

app.use(cookieParser());

app.use(session({
    secret: process.env.SECRETO,
    key: process.env.KEY,
    resave: false,
    saveUninitialized:false,
    store: MongoStore.create({ 
        mongoUrl : process.env.DATABASE, // Usa la URL de la base de datos
        ttl: 14 * 24 * 60 * 60 // (Opcional) Define el tiempo de vida (ej: 14 días)
    })
}))

// Inicializar passport
app.use(passport.initialize());
app.use(passport.session());

// Alertas y flash messages
app.use(flash());

// Crear nuestro middleware
app.use((req,res,next) => {
    res.locals.mensajes = req.flash();
    next();
})

app.use('/', router());

// 404 pagina no existente
app.use((req, res, next) => {
    next(createError(404, 'No Encontrado'));
});

// Administracion de errores
app.use((error, req, res, next) => {
    const status = error.status || 500;

    res.locals.mensaje = error.message;
    res.locals.status = status;

    res.status(status);
    res.render('error');
});

// Dejar que asigne puerto
const host = '0.0.0.0';
const port = process.env.PORT || 3000;

app.listen(port, host, () => {
  console.log(`El servidor está funcionando en el puerto ${port}`);
});