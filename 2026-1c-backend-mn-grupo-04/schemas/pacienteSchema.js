import mongoose, { Schema } from "mongoose";
import { Paciente } from "../models/paciente.js";

export const PacienteSchema = new Schema({
    idPaciente: {
        type: Number,
        required: true,
        unique: true,
        index: true
    },
    usuario: {
        type: String,
        required: true
    },
    dni: {
        type: String,
        required: true
    },
    nombre: {
        type: String,
        required: true
    },
    obraSocial: {
        type: String,
        required: true
    },
    plan: {
        type: String,
        required: true
    }
});

export const PacienteModel = mongoose.model('Paciente', PacienteSchema);


