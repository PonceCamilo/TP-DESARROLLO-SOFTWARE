import mongoose from "mongoose";
import { Plan } from "../models/plan.js";

export const PlanSchema = new mongoose.Schema(
    {
        nombre: {
            type: String,
            required: true,
            trim: true
        },

        obraSocialId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "ObraSocial",
            required: true
        },

        coberturasServicios: [
            {
                servicioId: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "Practica",
                    required: true
                },

                nivelCobertura: {
                    type: String,
                    enum: ["TOTAL", "PARCIAL", "NO_CUBIERTA"],
                    required: true
                }
            }
        ],
        eliminado: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true,
        collection: "planes"
    }
);

PlanSchema.pre(/^find/, function(next) {

    this.populate("coberturasServicios.servicioId")

})

PlanSchema.loadClass(Plan);

export const PlanModel = mongoose.model("Plan", PlanSchema);