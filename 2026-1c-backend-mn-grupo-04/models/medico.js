export class Medico{
    constructor(idMedico, usuario, matricula, nombre, especialidades, practica, sedes, disponibilidades) {
        this.idMedico = idMedico
        this.usuario = usuario
        this.matricula = matricula
        this.nombre = nombre
        this.especialidades = []
        this.practicas = []
        this.sedes = sedes
        this.disponibilidades = []
    }
}