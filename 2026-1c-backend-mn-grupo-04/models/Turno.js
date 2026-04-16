export class Turno{
    constructor(id, medico, paciente, fechaHora, sede, practica, estado, historialEstados, costo) {
        this.id = id
        this.medico = medico
        this.paciente = paciente
        this.fechaHora = fechaHora
        this.sede = sede
        this.practica = practica
        this.estado = 'DISPONIBLE'
        this.historialEstados = []
        this.costo = costo
    }
}