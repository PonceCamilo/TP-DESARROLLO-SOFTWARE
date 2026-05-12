import mongoose, { Schema } from "mongoose";
import { Especialidad } from "../models/especialidad.js";

export const EspecialidadSchema = new Schema({
    nombre:{
        type: String,
        required: true,
        trim: true
    },
    duracion:{
        type: Number,
        required: true,
    },
    costo: {
        type: Number,
        required: true
    }
})

EspecialidadSchema.loadClass(Especialidad)

export const EspecialidadModel = mongoose.model('Especialidad', EspecialidadSchema);