export class Medico{
    constructor(idMedico, usuario, matricula, nombre, imagen=null, especialidades=[], practicas=[], sedes=[]) {
        this.idMedico = idMedico
        this.usuario = usuario
        this.matricula = matricula
        this.nombre = nombre
        this.imagen = imagen
        this.especialidades = especialidades
        this.practicas = practicas
        this.sedes = sedes
    }
}