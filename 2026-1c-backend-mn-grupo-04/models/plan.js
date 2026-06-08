export class Plan {
    constructor(id, nombre, obraSocial, coberturasServicios = []) {
        this.id = id
        this.nombre = nombre
        this.obraSocial = obraSocial
        this.coberturasServicios = coberturasServicios
    }

    obtenerCoberturaSegunServicio(servicio) {
        const cobertura = this.coberturasServicios.find(cobertura => {
            console.log(servicio)
            console.log(cobertura)
            return cobertura.servicioId._id.toString() === servicio._id.toString()
        });
        if (!cobertura) {
            throw new Error(`No se encontró ninguna cobertura para el servicio: ${servicio.nombre}`);
        }

        return cobertura;
    }
}