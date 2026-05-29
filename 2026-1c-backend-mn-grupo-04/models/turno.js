import { EstadoTurno } from "../enums/estadoTurno.js";

export class Turno {
    constructor(medico, fechaHora, sede, especialidad, practica) {
        //this.idTurno = null;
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
