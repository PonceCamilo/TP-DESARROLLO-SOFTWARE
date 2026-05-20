import mongoose from "mongoose";
import { ObraSocial } from "../models/obraSocial.js";

export const ObraSocialSchema = new mongoose.Schema(
    {
        nombre: {
            type: String,
            required: true,
            unique: true,
            trim: true
        }
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true }
    }
);

// virtual populate de planes, para mostrarlo pero que no se guarde aca
ObraSocialSchema.virtual("planes", {
    ref: "Plan",
    localField: "_id",
    foreignField: "obraSocialId"
});

ObraSocialSchema.loadClass(ObraSocial);

export const ObraSocialModel = mongoose.model("ObraSocial", ObraSocialSchema);