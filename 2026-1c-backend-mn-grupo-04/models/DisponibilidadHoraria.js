import {DiaSemana} from "../enums/DiaSemana";

export class DisponibilidadHoraria{
    constructor(diaSemana, horaDesde, horaHasta) {
        if(!Object.values(DiaSemana).includes(diaSemana)){
            throw new Error(`Día inválido: ${diaSemana}`)
        }

        this.diaSemana = diaSemana
        this.horaDesde = horaDesde
        this.horaHasta = horaHasta
    }
}