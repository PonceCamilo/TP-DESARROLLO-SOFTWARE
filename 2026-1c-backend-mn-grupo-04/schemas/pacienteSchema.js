import mongoose, { Schema } from "mongoose";
import { Paciente } from "../models/paciente.js";

const PacienteSchema = new Schema({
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
        type: mongoose.Schema.Types.ObjectId,
        ref: 'ObraSocial',
        required: true
    },
    plan: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Plan',
        required: true
    }
});

PacienteSchema.loadClass(Paciente)

export const PacienteModel = mongoose.model('Paciente', PacienteSchema);


