import {EstadoTurno} from "../enums/estadoTurno";

export class Turno{
    constructor(idTurno, medico, paciente, fechaHora, sede, practica, estado, historialEstados, costo) {
        this.idTurno = idTurno
        this.medico = medico
        this.paciente = paciente
        this.fechaHora = fechaHora
        this.sede = sede
        this.practica = practica
        this.estado = EstadoTurno.estado
        this.historialEstados = []
        this.costo = costo
    }
}