import mongoose, { Schema } from "mongoose";
import { Especialidad } from "../models/especialidad.js";

export const EspecialidadSchema = new Schema({
    nombre: {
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
});

export const EspecialidadModel = mongoose.model('Especialidad', EspecialidadSchema);