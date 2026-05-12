import mongoose from "mongoose";
import {Plan} from "../models/plan.js";

const PlanSchema = new mongoose.Schema({
    nombre: String,
    coberturasEspecialidades: [{
        servicio: mongoose.Schema.Types.ObjectId,
        nivelCobertura: {
            type: String,
            enum: ["TOTAL", "PARCIAL", "NO_CUBIERTA"]
        }
    }],
    coberturasPracticas: [{
        servicio: mongoose.Schema.Types.ObjectId,
        nivelCobertura: {
            type: String,
            enum: ["TOTAL", "PARCIAL", "NO_CUBIERTA"]
        }
    }]
})

PlanSchema.loadClass(Plan)

export const PlanModel = mongoose.model('Plan', PlanSchema)