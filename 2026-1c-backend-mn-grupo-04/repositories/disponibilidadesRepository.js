import { DisponibilidadHoraria } from "../models/DisponibilidadHoraria.js"

export class DisponibilidadesRepository {

    constructor() {
        this.disponibilidades = [{"id":0, "medicoId": 13, "diaSemana": "LUNES", "horaDesde": "14:00", "horaHasta": "20:00"}]
        this.sigId = 1
    }

    obtenerDisponibilidades(){
        return new Promise((resolve) => {
            asincronico(() => { resolve(this.disponibilidades) })
        })
    }

    obtenerDisponibilidadesPorMedicoId(medicoId){
        return new Promise((resolve) => {
            asincronico(() => { resolve(this.disponibilidades.filter((disponibilidad) => disponibilidad.medicoId === medicoId)) })
        })
    }

    obtenerDisponibilidadPorId(id){
        return new Promise((resolve) => {
            asincronico(() => { resolve(this.disponibilidades.find((disponibilidad) => disponibilidad.id === id)) })
        })
    }

    crearDisponibilidad(data){

        return new Promise((resolve) => {
            asincronico(() => {
                const nueva = new DisponibilidadHoraria({
                    id: this.sigId++,
                    medicoId: data.medicoId,
                    diaSemana: data.diaSemana,
                    horaDesde:data.horaDesde,
                    horaHasta: data.horaHasta
                },)
                this.disponibilidades.push(nueva)
                resolve(nueva)
            })

        })
    }

    modificarDisponibilidad(id, data){
        return new Promise((resolve) => {
            asincronico(() => {
                this.obtenerDisponibilidadPorId(id).then(disponibilidad => {
                    if (!disponibilidad) resolve(null)
                    if (data.medicoId) disponibilidad.medicoId = data.medicoId
                    if (data.diaSemana) disponibilidad.diaSemana = data.diaSemana
                    if (data.horaDesde) disponibilidad.horaDesde = data.horaDesde
                    if (data.horaHasta) disponibilidad.horaHasta = data.horaHasta
                    resolve(disponibilidad)
                })
            })
        })
    }

    eliminarDisponibilidad(id){
        return new Promise((resolve) => {
            asincronico(() => {
                const disponibilidadIndex = this.disponibilidades.findIndex(disponibilidad => disponibilidad.id === id)

                if (disponibilidadIndex === -1) {
                    resolve(null)
                } else {
                    resolve(this.disponibilidades.splice(disponibilidadIndex, 1)[0])
                }
            })
        })
    }
    static instance() {
        this._instance ||= new this();

        return this._instance;
    }
}

function asincronico(callback) {
    setTimeout(callback, 300)
}