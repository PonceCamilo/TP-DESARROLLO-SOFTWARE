export class Plan {
    constructor(id, nombre, coberturasEspecialidad, coberturasPractica) {
        this.id = id
        this.nombre = nombre
        this.coberturasEspecialidad = coberturasEspecialidad
        this.coberturasPractica = coberturasPractica
    }

    obtenerCoberturaEspecialidad(especialidad) {
        return this.coberturasEspecialidad.find(cobertura => cobertura.servicio === especialidad).nivelCobertura
    }

    obtenerCoberturaPractica(practica) {
        return this.coberturasPractica.find(cobertura => cobertura.servicio === practica).nivelCobertura
    }
}