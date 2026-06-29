import {EstadoTurno} from "../enums/estadoTurno.js";

export class CambioEstadoTurno{
    constructor(fechaHoraIngreso, estado, usuario, motivo) {
        this.fechaHoraIngreso = fechaHoraIngreso
        this.estado = estado
        this.usuario = usuario
        this.motivo = motivo
    }
}