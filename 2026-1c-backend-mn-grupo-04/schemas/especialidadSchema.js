import mongoose from 'mongoose';

const especialidadSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: true
    },
    eliminado: {
        type: Boolean,
        default: false
    }

}, {
    timestamps: false,
    versionKey: false,
    collection: "especialidades"
});

export const EspecialidadModel = mongoose.model('Especialidad', especialidadSchema);