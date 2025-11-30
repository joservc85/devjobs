const mongoose = require('mongoose');
const passport = require('passport');
const Vacante = mongoose.model('Vacante');
const Usuarios = mongoose.model('Usuarios');
const crypto = require('crypto');
const  enviarEmail = require('../handlers/email');

exports.autenticarUsuario = passport.authenticate('local', {
    successRedirect: '/administracion',
    failureRedirect: '/iniciar-sesion',
    failureFlash: true,
    badRequestMessage: 'Ambos campos son obligatorios'
});

// Reviar si el usuario esta autenticado o no 
exports.verificarUsuario = (req, res, next) => {

    // Revisar el usuario
    if (req.isAuthenticated()) {
        return next(); // estan autenticados
    }

    // Redireccionar
    res.redirect('/iniciar-sesion')
}

exports.mostrarPanel = async (req, res) => {

    // Consultar el usuario autenticado
    const vacantes = await Vacante.find({ autor: req.user._id }).lean();;

    res.render('administracion', {
        nombrePagina: 'Panel de Administracion',
        tagline: 'Crea Y Administra tus vacantes desde aqui',
        cerrarSesion: true,
        nombre: req.user.nombre,
        imagen : req.user.imagen,
        vacantes
    })
}

// Cerrar Sesion
exports.cerrarSesion = (req, res) => {
    req.logout((err) => {
        if (err) {
            // Manejar un posible error al cerrar la sesión (opcional)
            console.error(err);
        }
        req.flash('correcto','Cerraste Sesión Correctamente');
        return res.redirect('/iniciar-sesion');

    })
}

// Reestablecer password
exports.formReestablecerPassword = (req, res) => {
    res.render('reestablecer-password',{
        nombrePagina : 'Resstablece tu Password',
        tagline : 'Si ya tiene una cuenta pero olvidaste tu password, coloque tue Email'
    })
}

// Genera el Token en la tbala del Usuario
exports.enviarToken = async (req, res) => {
    const usuario = await Usuarios.findOne({email : req.body.email})

    if(!usuario){
        req.flash('error','No existe esa cuenta')
        return res.redirect('/iniciar-sesion')
    }
    // Si el usuario existe
    usuario.token = crypto.randomBytes(20).toString('hex');
    usuario.expira = Date.now() + 3600000;

    // Guardar el usuario
    await usuario.save();
    const resetUrl = `http://${req.headers.host}/reestablecer-password/${usuario.token}`;

    console.log(resetUrl);

    // Enviar notificacion por email
    await enviarEmail.enviar({
        usuario,
        subject: 'Password Reset',
        resetUrl,
        archivo: 'reset'
    })
    // todo correcto
    req.flash('correcto','Revisa tu email para las indicaciones');
    res.redirect('/iniciar-sesion');
}

// Valida si el token es valido y el usuario existe, muestra la vista
exports.reestablecerPassword = async (req, res) => {
    const usuario = await Usuarios.findOne({
        token : req.params.token,
        expira : {
            $gt : Date.now()
        }
    });

    if(!usuario) {
        req.flash('error','El formulario ya no es valido, intenta de nuevo');
        return res.redirect('/reestablecer-password')
    }

    // Todo bien, mostrar el formulario
    res.render('nuevo-password',{
        nombrePagina : 'Nuevo Password'
    })
}

exports.guardarPassword = async (req, res) => {
    const usuario = await Usuarios.findOne({
        token : req.params.token,
        expira : {
            $gt : Date.now()
        }
    });

    // No existe el usuario o el token es invalido
    if(!usuario) {
        req.flash('error','El formulario ya no es valido, intenta de nuevo');
        return res.redirect('/reestablecer-password')
    }

    // agregar y eliminar valores del objeto
    usuario.password = req.body.password;
    usuario.token = undefined;
    usuario.expira = undefined;

    // guardar en la base de datos
    await usuario.save();

    req.flash('correcto', 'Password modificado correctamente');
    res.redirect('/iniciar-sesion');
}