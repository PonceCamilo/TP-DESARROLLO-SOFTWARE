import {DisponibilidadHoraria} from "./DisponibilidadHoraria";


export class Medico{
    constructor(idMedico, usuario, matricula, nombre, especialidades, practica, sedes, disponibilidades) {
        this.idMedico = idMedico
        this.usuario = usuario
        this.matricula = matricula
        this.nombre = nombre
        this.especialidades = especialidades
        this.practica = practica
        this.sedes = sedes
        this.disponibilidades = disponibilidadeHoraria
    }
}