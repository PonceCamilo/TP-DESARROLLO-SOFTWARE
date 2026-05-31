import { Turno } from '../models/turno.js'
import {EstadoTurno} from "../enums/estadoTurno.js";
import mongoose from 'mongoose';
import { TurnoModel } from "../schemas/turnoSchema.js";
import { PacienteModel } from "../schemas/pacienteSchema.js";

export class TurnosRepository {

    constructor(){
        //this.turnos = [];
        this.model = TurnoModel;
        //this.sigId = 1
        //this.sigIdMedico = 1
        //this._medicoIds = new Map() // usuario -> idMedico
    }

   //_asignarIdSecuencial(data = {}) {
   //    const idTurno = data.idTurno == null ? this.sigId : Number(data.idTurno)

   //    if (!Number.isNaN(idTurno) && idTurno >= this.sigId) {
   //        this.sigId = idTurno + 1
   //    }

   //    return idTurno
   //}

// _prepararTurnoParaGuardar(data) {
//     const turno = data?.toObject ? data.toObject() : { ...data }

//     if (turno.fechaHora) turno.fechaHora = new Date(turno.fechaHora)
//     turno.idTurno = this._asignarIdSecuencial(turno)

//     // Asignar idMedico incremental, mismo medico siempre recibe el mismo id
//     if (turno.medico) {
//         const key = turno.medico.usuario
//         if (!this._medicoIds.has(key)) {
//             this._medicoIds.set(key, this.sigIdMedico++)
//         }
//         turno.medico = { ...turno.medico, idMedico: this._medicoIds.get(key) }
//     }

//     delete turno._id
//     return turno
// }


    obtenerTurnos(filtros = {}, page = 1, limit = 5) {
        const skip = (page - 1) * limit;

        const {
            rangoFechaDesde,
            rangoFechaHasta,
            medicoId,
            especialidad,
            practica,
            sede,
            ...filtroRestantes
        } = filtros;

        const query = { ...filtroRestantes };
        if(rangoFechaDesde && rangoFechaHasta){
            const fechaDesde = new Date(rangoFechaDesde)
            const fechaHasta = new Date(rangoFechaHasta)
            query.fechaHoraInicio = {
                $gte: fechaDesde,
                $lte: fechaHasta
            }
        }

        if (medicoId) {
            query['medico._id'] = medicoId;
        }

        if (especialidad) {
            query['practica.nombre'] = especialidad;
        }

        if (practica) {
            query['practica.nombre'] = practica;
        }

        if (sede) {
            query['sede.nombre'] = sede;
        }

        return Promise.all([
            this.model.find(query).skip(skip).limit(limit).lean(),
            this.model.countDocuments(query)
        ]).then(([data, total]) => ({
            data,
            total,
            page,
            totalPages: Math.ceil(total / limit)
        }));
    }

    crearNuevoTurno(data){
        const turnoData = /*this._prepararTurnoParaGuardar(*/{
            medico: data.medico,
            fechaHora: data.fechaHora ? new Date(data.fechaHora) : undefined, //revisar la parte del formato de la fecha
            sede: data.sede,
            especialidad: data.especialidad,
            practica: data.practica,
            estado: data.estado || EstadoTurno.DISPONIBLE,
            historialEstados: data.historialEstados || [data.estado || EstadoTurno.DISPONIBLE],
            paciente: data.paciente || null,
            costo: data.costo || null
        }

        return this.model/*TurnoModel*/.create(turnoData)
    }

    obtenerTurnoPorId(idTurno) {
        //const query = {_id: idTurno}

        return this.model.findById(idTurno)
    }
    /**
     * Elimina todos los documentos de la colección de turnos.
     * Útil para limpiar el entorno antes de ejecutar tests o cargar semillas.
     */
    borrarTodo() {
            return this.model.deleteMany({});
    }

    eliminarTurnoPorId(idTurno) {
        return this.model.deleteOne({
            _id: idTurno
        })
    }

    guardarTurno(data){

        const query = data._id ? { _id: data._id } : { _id: new this.model()._id };


        const datosParaActualizar = { ...data };
        delete datosParaActualizar._id;

        if(datosParaActualizar.fechaHora) {
            datosParaActualizar.fechaHora = new Date(datosParaActualizar.fechaHora);
        }


        return this.model.findOneAndUpdate(
            query,
            datosParaActualizar,
            {
                returnDocument: 'after',
                upsert: true
            }
        );
    }
/*
    guardarTurno(data){
        // Si el objeto tiene un _id, buscamos por ese _id para actualizar.
        // Si no lo tiene, generamos un ObjectId nuevo para forzar la creación.
        //const query = data.idTurno ? { _id: data._id } : { _id: new mongoose.Types.ObjectId() }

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
        );
    }
 */
/*
    reservarTurno(idTurno, paciente, costo){
        return TurnoModel.findOne({ idTurno: Number(idTurno) }).then(turno => {
            turno.paciente = paciente
            turno.estado = EstadoTurno.RESERVADO
            turno.historialEstados = [...turno.historialEstados, EstadoTurno.RESERVADO]
            turno.costo = costo
            return this.guardarTurno(turno)
        })
    }
*/
    /*
    modificarEstadoTurno(idTurno, estado) {
        return TurnoModel.findOne({ idTurno: Number(idTurno) }).then(turno => {
            turno.estado = estado
            turno.historialEstados = [...turno.historialEstados, estado]
            return this.guardarTurno(turno)
        })
    }
*/
    /*
    eliminarTurno(idTurno){
        return TurnoModel.findOneAndDelete({ idTurno: Number(idTurno) }).exec()
    }
*/
    obtenerTurnosEntreFechas(nombreUsuario, desde, hasta) {
        return PacienteModel.findOne({ usuario: nombreUsuario })
            .then(paciente => {
                if (!paciente) return []
                return this.model.find({
                    paciente: paciente._id,
                    fechaHora: { $gte: desde, $lte: hasta }
                })
            })
    }
   // obtenerTurnosEntreFechas(nombreUsuario, desde, hasta) {
//
   //     return this.model.find({fechaHora: {$gte: desde, $lte: hasta}
   //     })
   // }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }
}