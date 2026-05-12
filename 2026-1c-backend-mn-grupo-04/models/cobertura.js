import {NivelDeCobertura} from "../enums/nivelDeCobertura.js";

export class Cobertura{
    constructor(servicio, nivelCobertura) {
        this.servicio = servicio;
        this.nivelCobertura = nivelCobertura;
    }

    calcularPrecio() {
        if(this.nivelCobertura === NivelDeCobertura.TOTAL) return 0;
        if(this.nivelCobertura === NivelDeCobertura.PARCIAL) return this.servicio.costo * 0.5;
        return this.servicio.costo;
    }
}