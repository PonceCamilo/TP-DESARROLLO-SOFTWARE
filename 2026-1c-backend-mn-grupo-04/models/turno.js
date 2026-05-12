import { EstadoTurno } from "../enums/estadoTurno.js";
import mongoose from "mongoose";

export class Turno {
    constructor(medico, fechaHora, sede) {
        this.idTurno = null;
        this.medico = medico;
        this.fechaHora = fechaHora;
        this.sede = sede;
        this.estado = EstadoTurno.DISPONIBLE;
        this.historialEstados = [EstadoTurno.DISPONIBLE];
        this.paciente = null;
        this.costo = null;
    }
}

mongoose.set('bufferCommands', false);