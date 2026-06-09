import mongoose from "mongoose"
import { Practica } from "../models/practica.js"

const practicaSchema = new mongoose.Schema({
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
    },
    eliminado: {
        type: Boolean,
        default: false
    }

}, {
    timestamps: true,
    collection: "practicas"
})

export const PracticaModel = mongoose.model("Practica", practicaSchema)
