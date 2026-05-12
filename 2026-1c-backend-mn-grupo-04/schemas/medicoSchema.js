import mongoose from "mongoose"
import { Medico } from "../models/medico.js"

const especialidadSchema = new mongoose.Schema({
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
    }
})

const medicoSchema = new mongoose.Schema({

    usuario: {
        type: String,
        required: true,
        trim: true
    },

    matricula: {
        type: String,
        required: true,
    },

    nombre: {
        type: String,
        required: true,
        trim: true
    },

    disponibilidades: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Disponibilidad"
        }
    ],

    especialidades: [especialidadSchema],

    practicas: [practicaSchema],

    sedes: [
        {
            type: String,
            trim: true
        },
    ],

    eliminado: {
        type: Boolean,
        default: false
    }

}, {
    timestamps: true,
    collection: "medicos"
})

medicoSchema.pre(/^find/, function(next) {

    this.populate("disponibilidades")
})

medicoSchema.loadClass(Medico);
export const MedicoModel = mongoose.model('Medico', medicoSchema);

