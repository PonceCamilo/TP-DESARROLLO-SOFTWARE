import {EstadoTurno} from "../enums/estadoTurno.js";

export class Turno{
    constructor(idTurno, medico, paciente, fecha, hora, sede, practica, estado, historialEstados, costo) {
        this.idTurno = idTurno
        this.medico = medico
        this.paciente = paciente
        this.fecha = fecha
        this.hora = hora
        this.sede = sede
        this.practica = practica
        this.estado = estado // disponible, ocupado, cancelado
        this.historialEstados = historialEstados
        this.costo = costo
    }
}