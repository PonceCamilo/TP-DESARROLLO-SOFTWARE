export class Plan {
    constructor(id, nombre, obraSocial, coberturasServicios = []) {
        this.id = id
        this.nombre = nombre
        this.obraSocial = obraSocial
        this.coberturasServicios = coberturasServicios
    }

    obtenerCoberturaSegunServicio(servicio) {
        return this.coberturasServicios.find(cobertura => cobertura.servicio === servicio)
    }
}