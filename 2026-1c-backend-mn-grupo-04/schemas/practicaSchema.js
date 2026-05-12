import mongoose, {Schema} from "mongoose";
import {Practica} from "../models/practica.js";

export const PracticaSchema = new mongoose.Schema({
    nombre:{
        type: String,
        required: true,
        trim: true
    },
    tipo:{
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

PracticaSchema.loadClass(Practica)

export const PracticaModel = mongoose.model('Practica', PracticaSchema)