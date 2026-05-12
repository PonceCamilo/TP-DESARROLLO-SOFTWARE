import mongoose from "mongoose";
import {Plan} from "../models/plan.js";

const PlanSchema = new mongoose.Schema({
    nombre: String,
    coberturaEspecialidades: {
        type: [mongoose.Schema.Types.ObjectId],
        ref: 'Especialidad',
        required: false
    },
    coberturaPracticas: {
        type: [mongoose.Schema.Types.ObjectId],
        ref: 'Practica',
        required: false
    }
})

PlanSchema.loadClass(Plan)

export const PlanModel = mongoose.model('Plan', PlanSchema)