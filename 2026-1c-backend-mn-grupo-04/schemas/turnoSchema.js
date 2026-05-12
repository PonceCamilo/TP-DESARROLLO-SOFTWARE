import mongoose from "mongoose";
import { Turno } from '../models/turno.js'
import { Schema } from "mongoose";

const TurnoSchema = new Schema({
    medico: {
        type:
            {
                idMedico: Number,
                nombre: String
            },
        required: true
    },
    fechaHora: {
        type: Date,
        required: true
    },
    sede: String,
    especialidad: String,
    practica: String,
    paciente: {
        type: { idPaciente: Number, nombre: String, obraSocial: String }
    },
    estado: {
        type: String,
        required: true
    },
    historialEstados: [String],
    costo: Number
})

// TurnoSchema.pre(/^find/, function(next) {
//     this.populate('medico', '');
//     this.populate('paciente', '');
//     next();
// });

TurnoSchema.loadClass(Turno)

export const TurnoModel = mongoose.model('Turno', TurnoSchema)

