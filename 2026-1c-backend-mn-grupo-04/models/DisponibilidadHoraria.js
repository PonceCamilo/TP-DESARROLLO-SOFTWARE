export class DisponibilidadHoraria{
    constructor({id, medicoId, diaSemana, horaDesde, horaHasta, sede}) {
        this.id = id
        this.medicoId = medicoId
        this.diaSemana = diaSemana
        this.horaDesde = horaDesde
        this.horaHasta = horaHasta
        this.sede = sede
    }
}