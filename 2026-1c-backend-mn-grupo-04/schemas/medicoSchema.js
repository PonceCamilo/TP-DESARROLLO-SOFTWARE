import mongoose, { Schema } from "mongoose";
import { Medico } from "../models/medico.js";
import { PracticaSchema } from "./practicaSchema.js";
import { EspecialidadSchema } from "./especialidadSchema.js";
import { SedeSchema } from "./sedeSchema.js";

export const MedicoSchema = new Schema({
    idMedico: {
        type: Number,
        required: true,
        unique: true,
        index: true
    },
    usuario: {
        type: String,
        required: true
    },
    matricula: {
        type: String,
        required: true
    },
    nombre: {
        type: String,
        required: true
    },
    especialidades: {
        type: [EspecialidadSchema],
        required: true
    },
    practica: {
        type: [PracticaSchema],
        required: true
    },
    sedes: {
        type: [SedeSchema],
        required: true
    },
    disponibilidades: {
        type: [Schema.Types.Mixed],
        required: true
    },
    diasAVerDisponibilidades: {
        type: [String],
        required: true
    }
}, { versionKey: false });

export const MedicoModel = mongoose.model('Medico', MedicoSchema);