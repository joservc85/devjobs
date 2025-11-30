const mongoose = require('mongoose');
mongoose.Promise = global.Promise;
const bcrypt = require('bcrypt');

const usuariosSchema = new mongoose.Schema({
    email:{
        type: String,
        unique: true,
        lowercase: true,
        trim: true
    },
    nombre:{
        type: String,
        required: true
    },
    password:{
        type: String,
        required: true,
        trim: true
    },
    token: String,
    expira: Date,
    imagen: String
});

// Metodo para hashear los passwords
usuariosSchema.pre('save', async function(next){
    // 1. Si el password no ha sido modificado, no hashear.
    if(!this.isModified('password')){
        return next();
    }

    // APLICAR LA VALIDACIÓN SÓLO SI EL DOCUMENTO ES NUEVO
    if (this.isNew) {
        // 2. VALIDAR SI EL EMAIL YA EXISTE ANTES DE GUARDAR
        // Buscamos un usuario que tenga el mismo email pero que no sea el usuario actual
        const existeUsuario = await this.constructor.findOne({ email: this.email });

        if (existeUsuario) {
            // Lanzamos un nuevo error con nuestro mensaje limpio
            return next(new Error('Ese correo ya esta registrado'));
        }
    }

    // 3. Si no esta hasheado y no hay duplicados, hashear.
    const hash = await bcrypt.hash(this.password, 12);
    this.password = hash;
    next();
});

//Autenticar Usuarios
usuariosSchema.methods = {
    compararPassword: function(password){
        return bcrypt.compareSync(password, this.password);
    }
}



module.exports = mongoose.model('Usuarios', usuariosSchema);