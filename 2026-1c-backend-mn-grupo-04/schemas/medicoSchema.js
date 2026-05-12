import mongoose from "mongoose"

import { Medico } from "../models/Medico.js"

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

    especialidades: [
        {
            type: String,
            trim: true
        },
    ],
    practicas: [
        {
            type: String,
            trim: true
        },
    ],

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

