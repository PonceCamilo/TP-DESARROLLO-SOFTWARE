import mongoose, { Schema } from "mongoose";
import { Sede } from "../models/sede.js";

export const SedeSchema = new Schema({
    nombre: {
        type: String,
        required: true
    },
    direccion: {
        type: String,
        required: true
    }
});

export const SedeModel = mongoose.model('Sede', SedeSchema);