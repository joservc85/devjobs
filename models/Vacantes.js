const mongoose = require('mongoose');
mongoose.Promise = global.Promise;
const slug = require('slug').default;
const shortid = require('shortid');

const candidatosSchema = new mongoose.Schema({
    nombre: String,
    email: String,
    cv: String
});

const vacantesSchema = new mongoose.Schema({
    titulo: {
        type: String,
        required: 'El nombre de la vacante es obligatorio',
        trim: true
    },
    empresa: {
        type: String,
        trim: true
    },
    ubicacion: {
        type: String,
        trim: true,
        required: 'La ubicación es obligatorio'
    },
    salario: {
        type: String,
        default: 0
    },
    contrato: {
        type: String,
        trim: true
    },
    descripcion: {
        type: String,
        trim: true
    },
    url: {
        type: String,
        lowercase: true
    },
    skills: [String],
    candidatos: [candidatosSchema],
    autor: {
        type: mongoose.Schema.ObjectId,
        ref: 'Usuarios',
        required: 'El autor es obligatorio'
    }
});

vacantesSchema.pre('save', function (next) {
    // crear la url
    const url = slug(this.titulo, { lower: true });
    this.url = `${url}-${shortid.generate()}`;

    // Asegúrate de que esto sigue aquí
    next();
});

// Crear un indice
vacantesSchema.index({ titulo: 'text' });

module.exports = mongoose.model('Vacante', vacantesSchema)