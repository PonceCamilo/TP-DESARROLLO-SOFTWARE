import {DisponibilidadHoraria} from "./DisponibilidadHoraria";


export class Medico{
    constructor(idMedico, usuario, matricula, nombre, especialidades, practicas, sedes, disponibilidades) {
        this.idMedico = idMedico
        this.usuario = usuario
        this.matricula = matricula
        this.nombre = nombre
        this.especialidades = especialidades
        this.practicas = practicas
        this.sedes = sedes
        this.disponibilidades = disponibilidades
    }
    definirDisponibilidad(disponibilidad, DisponibilidadHoraria){

    }
}