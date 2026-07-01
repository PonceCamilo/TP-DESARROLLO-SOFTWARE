import mongoose from "mongoose"
import { Medico } from "../models/medico.js"

const especialidadSchema = new mongoose.Schema({
    nombre:{
        type: String,
        required: true,
        trim: true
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

    imagen: {
        type: String,
        trim: true,
        default: null
    },

    disponibilidades: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Disponibilidad"
        }
    ],

    especialidades: [especialidadSchema],

    practicas: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Practica',
        },
    ],

    sedes: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Sede',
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
    this.populate("practicas")
    this.populate("sedes")
})

medicoSchema.loadClass(Medico);
export const MedicoModel = mongoose.model('Medico', medicoSchema);

