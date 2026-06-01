import mongoose from "mongoose";
import { Turno } from '../models/turno.js'
import { Schema } from "mongoose";
import { EstadoTurno } from "../enums/estadoTurno.js";

const TurnoSchema = new Schema({
    // === REFERENCIAS (Solo guardamos IDs y poblamos con .populate) ===
    medico: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Medico',
        required: true
    },
    sede: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Sede',
        required: true
    },
    especialidad: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Especialidad'
    },
    practica: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Practica'
    },
    paciente: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Paciente',
        default: null // Null porque al crear el turno está DISPONIBLE
    },
    disponibilidad: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'DisponibilidadHoraria'
    },

    // === DATOS PROPIOS DEL TURNO ===
    fechaHoraInicio: {
        type: Date,
        required: true
    },
    fechaHoraFin: {
        type: Date,
        required: true
    },
    estado: {
        type: String,
        enum: Object.values(EstadoTurno),
        default: EstadoTurno.DISPONIBLE
    },
    historialEstados: {
        type: [String],
        enum: Object.values(EstadoTurno),
        default: [EstadoTurno.DISPONIBLE]
    },
    costo: {
        type: Number,
        default: null
    }
}, { versionKey: false });

TurnoSchema.loadClass(Turno);

export const TurnoModel = mongoose.model('Turno', TurnoSchema);