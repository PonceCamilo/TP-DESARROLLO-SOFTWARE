export class Medico{
    constructor(idMedico, usuario, matricula, nombre, especialidades=[], practicas=[], sedes=[]) {
        this.idMedico = idMedico
        this.usuario = usuario
        this.matricula = matricula
        this.nombre = nombre
        this.especialidades = especialidades
        this.practicas = practicas
        this.sedes = sedes
    }

    agregarEspecialidad(especialidad) {
        this.especialidades.push(especialidad)
    }

    modificarEspecialidad(id, data) {
        const especialidad = this.especialidades.find(especialidad => especialidad.id === id)
        if (!especialidad) return null
        if (data.nombre) especialidad.nombre = data.nombre
        return especialidad
    }

    eliminarEspecialidad(id) {
        const index = this.especialidades.findIndex(especialidad => especialidad.id === id)
        if (index === -1) return null
        return this.especialidades.splice(index, 1)[0]
    }

    agregarPractica(practica) {
        this.practicas.push(practica)
    }

    modificarPractica(id, data) {
        const practica = this.practicas.find(practica => practica.id === id)
        if (!practica) return null
        if (data.nombre) practica.nombre = data.nombre
        if (data.duracion) practica.duracion = data.duracion
        if (data.costo) practica.costo = data.costo
        return practica
    }

    eliminarPractica(id) {
        const index = this.practicas.findIndex(practica => practica.id === id)
        if (index === -1) return null
        return this.practicas.splice(index, 1)[0]
    }
}