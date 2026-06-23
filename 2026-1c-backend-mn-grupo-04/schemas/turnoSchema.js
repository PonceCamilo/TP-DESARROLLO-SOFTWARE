import mongoose from "mongoose";
import { Turno } from '../models/turno.js'
import { Schema } from "mongoose";
import {EstadoTurno} from "../enums/estadoTurno.js";

const practicaSchema = new mongoose.Schema({
    _id : mongoose.Schema.Types.ObjectId,
    nombre:{
        type: String,
        trim: true
    },
    tipo:{
        type: String,
        trim: true
    },
    duracion:{
        type: Number,
        required: true,
    },
    costo: {
        type: Number,
        required: true
    }
})

const cambioEstadoTurnoSchema = new mongoose.Schema({
    fechaHoraIngreso : Date,
    estado : String,
    usuario : String,
    motivo : String
})

const TurnoSchema = new Schema({
    medico: {
        _id : mongoose.Schema.Types.ObjectId,
        matricula: String,
        nombre: String,
        usuario: String,
        practicas: [practicaSchema],
        especialidad: String
    },
    fechaHoraInicio: {
        type: Date,
        required: true
    },
    fechaHoraFin: {
        type: Date,
        required: true
    },
    sede: {
        nombre: {
            type: String,
            required: true
        },
        direccion: {
            type: String,
            required: true
        }
    },
    especialidad: {
        nombre:{
            type: String,
            trim: true
        }
    },
    practica: practicaSchema,
    paciente: {
        _id: mongoose.Schema.Types.ObjectId,
        dni: {
            type: String,
            required: true
        },
        nombre: {
            type: String,
            required: true
        },
        obraSocial: {
            nombre: String
        },
        plan: {
            nombre: String
        },
        usuario: String
        },
    estado: {
        type: String,
        default: EstadoTurno.DISPONIBLE
    },
    historialEstados: {
        type: [cambioEstadoTurnoSchema],
        default: () => [{
            fechaHoraIngreso: new Date(),
            estado: EstadoTurno.DISPONIBLE,
            motivo: "Creado para disponibilidad del médico"
        }]
    },
    disponibilidad: mongoose.Schema.Types.ObjectId,
    recordatorioEnviado: {
        type: Boolean,
        default: false
    },
    costo: Number
})

TurnoSchema.loadClass(Turno)

export const TurnoModel = mongoose.model('Turno', TurnoSchema)
