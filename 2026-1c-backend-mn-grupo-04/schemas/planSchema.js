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

        coberturasEspecialidades: [
            {
                especialidadId: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "Especialidad",
                    required: true
                },

                nivelCobertura: {
                    type: String,
                    enum: ["TOTAL", "PARCIAL", "NO_CUBIERTA"],
                    required: true
                }
            }
        ],

        coberturasPracticas: [
            {
                practicaId: {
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
        ]
    },
    {
        timestamps: true
    }
);

PlanSchema.loadClass(Plan);

export const PlanModel = mongoose.model("Plan", PlanSchema);