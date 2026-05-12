import mongoose from "mongoose";
import { Turno } from '../models/turno.js'
import { Schema } from "mongoose";

const TurnoSchema = new Schema({
    medico: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Medico',
        required: true
    },
    fechaHora: {
        type: Date,
        required: true
    },
    sede: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Sede',
        required: true
    },
    especialidad: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Practica',
        required: false
    },
    practica: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Practica',
        required: false
    },
    paciente: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Paciente',
        required: false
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
//     this.populate('sede', '');
//     this.populate('especialidad', '');
//     this.populate('practica', '');
//     next();
// });

TurnoSchema.loadClass(Turno)

export const TurnoModel = mongoose.model('Turno', TurnoSchema)

