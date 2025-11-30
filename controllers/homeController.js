const mongoose = require('mongoose');
const Vacante = mongoose.model('Vacante');

exports.mostrarTrabajos = async (req, res, netx) => {

    // version antigua = const vacantes = await Vacante.find();
    // Nueva Version
    const vacantes = await Vacante.find().lean();

    if(!vacantes) return netx();

    res.render('home',{
        nombrePagina: 'devJobs',
        tagline: 'Encuentra y Pública Trabajos para Desarrolladores Web',
        barra: true,
        boton: true,
        vacantes
    })
}