import {PlanCoberturaNotFoundError} from "../errors/planesErrors.js";

export class Plan {
    constructor(id, nombre, obraSocial, coberturasServicios = []) {
        this.id = id
        this.nombre = nombre
        this.obraSocial = obraSocial
        this.coberturasServicios = coberturasServicios
    }

    obtenerCoberturaSegunServicio(servicio) {
        const cobertura = this.coberturasServicios.find(cobertura => {
            return String(cobertura.toObject().servicioId._id) === String(servicio?._id);
        });
        if (!cobertura) {
            throw new PlanCoberturaNotFoundError(this.nombre, servicio.nombre);
        }

        return cobertura;
    }
}