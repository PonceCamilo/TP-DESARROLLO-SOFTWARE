import mongoose from "mongoose";
import {ObraSocial} from "../models/obraSocial.js";

export const ObraSocialSchema = mongoose.Schema({
    nombre: String,
    idPaciente: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Paciente',
        required: true
    },
    planes: {
        type: [mongoose.Schema.Types.ObjectId],
        ref: 'Plan',
        required: true
    }
})

ObraSocialSchema.loadClass(ObraSocial)

export const ObraSocialModel = mongoose.model('ObraSocial', ObraSocialSchema)