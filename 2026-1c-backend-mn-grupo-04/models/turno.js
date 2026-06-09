import { EstadoTurno } from "../enums/estadoTurno.js";

export class Turno {
    constructor(medico, fechaHoraInicio, fechaHoraFin, sede, especialidad, practica) {
        //this.idTurno = null;
        this.medico = medico;
        this.fechaHoraInicio = fechaHoraInicio;
        this.fechaHoraFin = fechaHoraFin;
        this.sede = sede;
        this.especialidad = especialidad;
        this.practica = practica;
        this.estado = EstadoTurno.DISPONIBLE;
        this.historialEstados = [EstadoTurno.DISPONIBLE];
        this.paciente = null;
        this.costo = null;
    }
}
