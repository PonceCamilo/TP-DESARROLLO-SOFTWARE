import mongoose from "mongoose";
import { Turno } from '../models/turno.js'
import { Schema } from "mongoose";
import { MedicoSchema } from "./medicoSchema.js";
import { PacienteSchema } from "./pacienteSchema.js";
import { SedeSchema } from "./sedeSchema.js";
import { EstadoTurno } from "../enums/estadoTurno.js";

const TurnoSchema = new Schema({
    idTurno: {
        type: Number,
        required: true,
        unique: true,
        index: true
    },
    medico: {
        type: MedicoSchema,
        required: true
    },
    fechaHora: {
        type: Date,
        required: true
    },
    sede: {
        type: SedeSchema,
        required: true
    },
    estado: {
        type: String,
        enum: Object.values(EstadoTurno),
        required: true
    },
    historialEstados: {
        type: [String],
        enum: Object.values(EstadoTurno),
        required: true
    },
    paciente: {
        type: PacienteSchema
    },
    costo: Number
}, { versionKey: false })

// TurnoSchema.pre(/^find/, function(next) {
//     this.populate('medico', '');
//     this.populate('paciente', '');
//     next();
// });

TurnoSchema.loadClass(Turno)

export const TurnoModel = mongoose.model('Turno', TurnoSchema)