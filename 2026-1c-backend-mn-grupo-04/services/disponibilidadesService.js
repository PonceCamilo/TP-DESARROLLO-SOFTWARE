import { DisponibilidadesRepository } from "../repositories/disponibilidadesRepository.js"
import { DisponibilidadNotFoundError, MedicoNotFoundError, DisponibilidadMissingFieldsError, DiaSemanaNotFoundError, HorariosError } from "../errors/disponibilidadesErrors.js"
import { DiaSemana } from "../enums/diaSemana.js"

export class DisponibilidadesService {

    constructor({ disponibilidadesRepository = DisponibilidadesRepository.instance() } = {} ){
        this.disponibilidadesRepository = disponibilidadesRepository
    }

    async obtenerDisponibilidades(){
        return this.disponibilidadesRepository.obtenerDisponibilidades()
    }

    async obtenerDisponibilidadesPorMedicoId(medicoId){
        const id = Number(medicoId)
        const disponibilidades = await this.disponibilidadesRepository.obtenerDisponibilidadesPorMedicoId(id)
        if (disponibilidades.length === 0) throw new MedicoNotFoundError(id)
        return disponibilidades
    }

    async obtenerDisponibilidadPorId(idDisponibilidad){
        const id = Number(idDisponibilidad)
        const disponibilidad = await this.disponibilidadesRepository.obtenerDisponibilidadPorId(id)
        if (!disponibilidad) throw new DisponibilidadNotFoundError(id)
        return disponibilidad
    }

    async crearDisponibilidad(data){
        if (!data.medicoId || !data.diaSemana || !data.horaDesde || !data.horaHasta) {
            throw new DisponibilidadMissingFieldsError(data)
        }
        if (!Object.values(DiaSemana).includes(data.diaSemana)) {
            throw new DiaSemanaNotFoundError()
        }
        if (data.horaDesde >= data.horaHasta) {
            throw new HorariosError()
        } //posible errores: (que sea un horario imposible, que se solapen 2 disponibilidades)
        return this.disponibilidadesRepository.crearDisponibilidad(data)
    }

    async modificarDisponibilidad(id, data){
        if (data.diaSemana && !Object.values(DiaSemana).includes(data.diaSemana)) {
            throw new DiaSemanaNotFoundError()
        }
        const modificado = await this.disponibilidadesRepository.modificarDisponibilidad(Number(id), data);
        if (!modificado) throw new DisponibilidadNotFoundError(id)
        return modificado;
    }

    async eliminarDisponibilidad(id){
        const eliminado = await this.disponibilidadesRepository.eliminarDisponibilidad(Number(id));
        if (!eliminado) throw new DisponibilidadNotFoundError(id)
        return eliminado
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }
}