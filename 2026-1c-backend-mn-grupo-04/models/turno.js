import {EstadoTurno} from "../enums/estadoTurno.js";

export class Turno{
    constructor(idTurno, medico, paciente, fechaHora, sede, practica, estado, historialEstados, costo) {
        this.idTurno = idTurno
        this.medico = medico
        this.paciente = paciente
        this.fechaHora = new Date(fechaHora)
        this.sede = sede
        this.practica = practica
        this.estado = estado
        this.historialEstados = historialEstados
        this.costo = costo
    }
}