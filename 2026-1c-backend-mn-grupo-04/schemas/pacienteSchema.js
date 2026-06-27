import mongoose, { Schema } from "mongoose";
import { Paciente } from "../models/paciente.js";
import {PlanSchema} from "./planSchema.js";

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
    plan: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Plan'
    },
    eliminado: {
        type: Boolean,
        default: false
    }

});

PacienteSchema.loadClass(Paciente)

PacienteSchema.pre(/^find/, function(next) {
    this.populate({
        path: "plan",
        populate: {
            path: "obraSocialId"
        }
    })
})

export const PacienteModel = mongoose.model('Paciente', PacienteSchema);


