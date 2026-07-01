import mongoose from 'mongoose';

const especialidadSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: true
    },
    descripcion: {
        type: String,
        required: false
    }
}, {
    timestamps: false,
    versionKey: false
});

export const EspecialidadModel = mongoose.model('Especialidad', especialidadSchema);