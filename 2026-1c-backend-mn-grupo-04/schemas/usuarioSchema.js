import mongoose from "mongoose"
import { Usuario } from "../models/usuario.js"

const notificacionSchema = new mongoose.Schema({
    destinatario:{
        type: String,
        required: true,
        trim: true
    },

    remitente:{
        type: String,
        required: true,
        trim: true
    },

    mensaje:{
        type: String,
        required: true,
    },

    leida: {
        type: Boolean,
        required: true
    }
}, {
    timestamps: true
})


const usuarioSchema = new mongoose.Schema({

    nombreUsuario: {
        type: String,
        required: true,
        trim: true
    },

    password: {
        type: String,
        required: true,
    },

    tipoUsuario: {
        type: String,
        required: true,
    },

    notificaciones: [notificacionSchema],

    eliminado: {
        type: Boolean,
        default: false
    }

}, {
    timestamps: true,
    collection: "usuarios"
})


usuarioSchema.loadClass(Usuario);
export const UsuarioModel = mongoose.model('Usuario', usuarioSchema);