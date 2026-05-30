import mongoose from 'mongoose';

const practicaSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: true
    },
    tipo: {
        type: String,
        required: true
    },
    duracion: {
        type: Number,
        required: true
    },
    costo: {
        type: Number,
        required: true
    }
}, {
    timestamps: false,
    versionKey: false
});

// Registramos el modelo en Mongoose con el nombre "Practica"
export const PracticaModel = mongoose.model('Practica', practicaSchema);