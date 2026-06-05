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


    obtenerTurnos(filtros = {}, page = 1, limit = 5) {
        const skip = (page - 1) * limit;

        const {
            rangoFechaDesde,
            rangoFechaHasta,
            medicoId,
            especialidad,
            practica,
            sede,
            paciente,
            ...filtroRestantes
        } = filtros;

        const query = { ...filtroRestantes };
        if (rangoFechaDesde || rangoFechaHasta) {
            query.fechaHoraInicio = {};

            if (rangoFechaDesde) {
                query.fechaHoraInicio.$gte = new Date(rangoFechaDesde);
            }

            if (rangoFechaHasta) {
                query.fechaHoraInicio.$lte = new Date(rangoFechaHasta);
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

        if (paciente) {
            query['paciente._id'] = paciente;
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

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }
}