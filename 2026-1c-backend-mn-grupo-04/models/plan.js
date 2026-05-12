export class Plan {
    constructor(id, nombre, coberturasServicios) {
        this.id = id
        this.nombre = nombre
        this.coberturasServicios = coberturasServicios
    }

    obtenerCoberturaSegunServicio(servicio) {
        return this.coberturasServicios.find(cobertura => cobertura.servicio === servicio)
    }
}