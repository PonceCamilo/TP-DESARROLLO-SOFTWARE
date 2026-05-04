export class DisponibilidadHoraria{
    constructor({id, medicoId, diaSemana, horaDesde, horaHasta}) {
        this.id = id
        this.medicoId = medicoId
        this.diaSemana = diaSemana
        this.horaDesde = horaDesde
        this.horaHasta = horaHasta
    }
}