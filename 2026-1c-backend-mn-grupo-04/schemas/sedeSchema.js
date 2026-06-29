import mongoose, { Schema } from "mongoose";
import { Sede } from "../models/sede.js";

const SedeSchema = new Schema({
    nombre: {
        type: String,
        required: true
    },
    direccion: {
        type: String,
        required: true
    },
    iframeSrc:  {
        type: String,
        default: null }
});

SedeSchema.loadClass(Sede)

export const SedeModel = mongoose.model('Sede', SedeSchema);