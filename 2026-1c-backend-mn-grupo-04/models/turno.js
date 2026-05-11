import { EstadoTurno } from "../enums/estadoTurno.js";
import mongoose from "mongoose";

export class Turno {
    constructor(id, medico, fechaHora, sede, especialidad, practica) {
        this.idTurno = id;
        this.medico = medico;
        this.fechaHora = fechaHora;
        this.sede = sede;
        this.especialidad = especialidad;
        this.practica = practica;
        this.estado = EstadoTurno.DISPONIBLE;
        this.historialEstados = [EstadoTurno.DISPONIBLE];
        this.paciente = null;
        this.costo = null;
    }
}

mongoose.set('bufferCommands', false);