import mongoose, {Schema} from "mongoose";
import {Practica} from "../models/practica.js";

export const PracticaSchema = new Schema({
    nombre: {
        type: String,
        required: true
    },
    tipo: {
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
})

PracticaSchema.loadClass(Practica)

export const PracticaModel = mongoose.model('Practica', PracticaSchema)