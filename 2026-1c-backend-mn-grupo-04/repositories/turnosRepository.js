import { TurnoModel } from '../schemas/turnoSchema.js'
import { EstadoTurno } from "../enums/estadoTurno.js";

export class TurnosRepository {

    constructor() {
        this.model = TurnoModel
        this.sigId = 1
        this.sigIdMedico = 1
        this._medicoIds = new Map() // usuario -> idMedico
    }

    _asignarIdSecuencial(data = {}) {
        const idTurno = data.idTurno == null ? this.sigId : Number(data.idTurno)

        if (!Number.isNaN(idTurno) && idTurno >= this.sigId) {
            this.sigId = idTurno + 1
        }

        return idTurno
    }

    _prepararTurnoParaGuardar(data) {
        const turno = data?.toObject ? data.toObject() : { ...data }

        if (turno.fechaHora) turno.fechaHora = new Date(turno.fechaHora)
        turno.idTurno = this._asignarIdSecuencial(turno)

        // Asignar idMedico incremental, mismo medico siempre recibe el mismo id
        if (turno.medico) {
            const key = turno.medico.usuario
            if (!this._medicoIds.has(key)) {
                this._medicoIds.set(key, this.sigIdMedico++)
            }
            turno.medico = { ...turno.medico, idMedico: this._medicoIds.get(key) }
        }

        delete turno._id
        return turno
    }

    obtenerTurnos(filter = {}){
        // Devolver siempre los turnos ordenados por idTurno ascendente
        return TurnoModel.find(filter).sort({idTurno: 1}).exec()
    }

    obtenerTurnosPorIdMedico(idMedico) {
        return TurnoModel.find({ 'medico.idMedico': idMedico }).sort({idTurno: 1}).exec()
    }

    obtenerTurnoPorId(idTurno){
        // idTurno in this application is always a short numeric value
        return TurnoModel.findOne({ idTurno: Number(idTurno) }).exec()
    }

    crearNuevoTurno(data){
        const turnoData = this._prepararTurnoParaGuardar({
            medico: data.medico,
            fechaHora: data.fechaHora,
            sede: data.sede,
            especialidad: data.especialidad,
            practica: data.practica,
            estado: data.estado || EstadoTurno.DISPONIBLE,
            historialEstados: data.historialEstados || [data.estado || EstadoTurno.DISPONIBLE],
            paciente: data.paciente || null,
            costo: data.costo || null
        })

        return TurnoModel.create(turnoData)
    }

    guardarTurno(data){
        const turno = this._prepararTurnoParaGuardar(data)
        const query = turno._id ? { _id: turno._id } : { idTurno: turno.idTurno }

        return this.model.findOneAndUpdate(
            query,
            turno,
            {
                returnDocument: 'after',
                upsert: true
            }
        )
    }

    reservarTurno(idTurno, paciente, costo){
        return TurnoModel.findOne({ idTurno: Number(idTurno) }).then(turno => {
            turno.paciente = paciente
            turno.estado = EstadoTurno.RESERVADO
            turno.historialEstados = [...turno.historialEstados, EstadoTurno.RESERVADO]
            turno.costo = costo
            return this.guardarTurno(turno)
        })
    }

    modificarEstadoTurno(idTurno, estado) {
        return TurnoModel.findOne({ idTurno: Number(idTurno) }).then(turno => {
            turno.estado = estado
            turno.historialEstados = [...turno.historialEstados, estado]
            return this.guardarTurno(turno)
        })
    }

    borrarTodo() {
        this.sigId = 1
        this.sigIdMedico = 1
        this._medicoIds = new Map()
        return TurnoModel.deleteMany({}).exec()
    }

    eliminarTurno(idTurno){
        return TurnoModel.findOneAndDelete({ idTurno: Number(idTurno) }).exec()
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }
}