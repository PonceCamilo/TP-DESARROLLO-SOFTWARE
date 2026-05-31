import mongoose from "mongoose";
import { Turno } from '../models/turno.js'
import { Schema } from "mongoose";
import {EstadoTurno} from "../enums/estadoTurno.js";

const practicaSchema = new mongoose.Schema({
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
        type: [String],
        default: [EstadoTurno.DISPONIBLE]
    },
    disponibilidad: mongoose.Schema.Types.ObjectId,
    costo: Number
})
/*
TurnoSchema.pre(/^find/, function(next) {
    this.populate('medico');
    this.populate('paciente');
    this.populate('sede');
    //this.populate('especialidad', '');
    //this.populate('practica', '');
});
*/
TurnoSchema.loadClass(Turno)

export const TurnoModel = mongoose.model('Turno', TurnoSchema)

