export class Plan {
    constructor(id, nombre, obraSocial, coberturasServicios = []) {
        this.id = id
        this.nombre = nombre
        this.obraSocial = obraSocial
        this.coberturasServicios = coberturasServicios
    }

    obtenerCoberturaSegunServicio(servicio) {
        const cobertura = this.coberturasServicios.find(cobertura => {
            return String(cobertura.toObject().servicio) === String(servicio?._id);
        });
        if (!cobertura) {
            throw new Error(`No se encontró ninguna cobertura para el servicio: ${servicio.nombre}`);
        }

        return cobertura;
    }
}