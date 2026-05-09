import { Medico } from '../models/medico.js'

export class MedicosRepository {

    constructor() {
        this.medicos = []
        this.sigId = 1
    }

    crearMedico(data) {
        return new Promise((resolve) => {
            const nuevo = new Medico(
                this.sigId++,
                data.usuario,
                data.matricula,
                data.nombre,
                data.especialidades || [],
                data.practicas || [],
                data.sedes || [],
                data.disponibilidades || [],
            )

            this.medicos.push(nuevo)
            resolve(nuevo)
        })
    }

    obtenerPorUsuario(usuario){

        return Promise.resolve(
            this.medicos.find(
                medico => medico.usuario === usuario
            )
        )
    }

    obtenerPorMatricula(matricula){

        return Promise.resolve(
            this.medicos.find(
                medico => medico.matricula === matricula
            )
        )
    }

    obtenerMedicoPorId(idMedico) {
        return new Promise((resolve, reject) => {
            const medico = this.medicos.find(m => m.idMedico === idMedico)

            resolve(medico)
        })
    }

    obtenerMedicos() {
      return new Promise((resolve) => {
          resolve(this.medicos)
      })
    }

    modificarMedico(idMedico, data) {
      return new Promise((resolve, reject) => {
          this.obtenerMedicoPorId(idMedico).then(medico => {

          medico.usuario = data.usuario ?? medico.usuario
          medico.matricula = data.matricula ?? medico.matricula
          medico.nombre = data.nombre ?? medico.nombre
          medico.especialidades = data.especialidades ?? medico.especialidades
          medico.practicas = data.practicas ?? medico.practicas
          medico.sedes = data.sedes ?? medico.sedes

          resolve(medico)
          })
      })
    }

    eliminarMedico(idMedico) {
      return new Promise((resolve, reject) => {
          const IndexEliminado = this.medicos.findIndex(medico => medico.idMedico    === idMedico)

          if (IndexEliminado === -1) {
              resolve(null)
          }else {
              resolve(this.medicos.splice(IndexEliminado, 1)[0])
          }
      })
    }

    static instance() {
        this._instance ||= new this()
        return this._instance
    }
}