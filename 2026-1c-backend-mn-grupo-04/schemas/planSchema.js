import mongoose from "mongoose";
import {Plan} from "../models/plan.js";

const PlanSchema = new mongoose.Schema({
    nombre: String,
    coberturasServicios: [{
        servicio: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Practica',
        },
        nivelCobertura: {
            type: String,
            enum: ["TOTAL", "PARCIAL", "NO_CUBIERTA"]
        }
    }]
})

PlanSchema.loadClass(Plan)

export const PlanModel = mongoose.model('Plan', PlanSchema)