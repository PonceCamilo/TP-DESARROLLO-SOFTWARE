import { TurnoModel } from '../schemas/turnoSchema.js'
import { EstadoTurno } from "../enums/estadoTurno.js";

export class TurnosRepository {

    constructor() {
        this.model = TurnoModel
    }

    obtenerTurnos(filter = {}){
        return TurnoModel.find(filter).exec()
    }

    obtenerTurnoPorId(idTurno){
        return TurnoModel.findById(idTurno).exec()
    }

    crearNuevoTurno(data){
        const turnoData = {
            medico: data.medico,
            fechaHora: data.fechaHora,
            sede: data.sede,
            especialidad: data.especialidad,
            practica: data.practica,
            estado: data.estado || EstadoTurno.DISPONIBLE,
            historialEstados: data.historialEstados || [data.estado || EstadoTurno.DISPONIBLE],
            paciente: data.paciente || null,
            costo: data.costo || null
        }

        return TurnoModel.create(turnoData)
    }

    guardarTurno(data){
        // Preguntamos si llego un id en data, si esta es un update, si no es un nuevo turno
        const query = data.idTurno ? { _id: data.idTurno } : { _id: new this.model()._id }
        if(data.fechaHora) data.fechaHora = new Date(data.fechaHora)

        return this.model.findOneAndUpdate(
            query,
            data,
            {
                returnDocument: 'after',
                upsert: true
            }
        )
    }

    reservarTurno(idTurno, paciente, costo){
        return TurnoModel.findById(idTurno).then(turno => {
            turno.paciente = paciente
            turno.estado = EstadoTurno.RESERVADO
            turno.historialEstados = [...turno.historialEstados, EstadoTurno.RESERVADO]
            turno.costo = costo
            return this.guardarTurno(turno)
        })
    }

    modificarEstadoTurno(idTurno, estado) {
        return TurnoModel.findById(idTurno).then(turno => {
            turno.estado = estado
            turno.historialEstados = [...turno.historialEstados, estado]
            return this.guardarTurno(turno)
        })
    }

    borrarTodo() {
        // Elimina todos los documentos de la colección para reiniciar el estado en tests
        return TurnoModel.deleteMany({}).exec()
    }

    eliminarTurno(idTurno){
        return TurnoModel.findByIdAndDelete(idTurno).exec()
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }
}