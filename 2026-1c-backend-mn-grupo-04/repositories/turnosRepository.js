import { Turno } from '../models/turno.js'
import {EstadoTurno} from "../enums/estadoTurno.js";
import mongoose from 'mongoose';
import { TurnoModel } from "../schemas/turnoSchema.js";

export class TurnosRepository {

    constructor(){
        this.turnos = [];
        this.sigId = 1;
        this.model = TurnoModel;
    }


    obtenerTurnos(filtros = {}, page = 1, limit = 5) {
        const skip = (page - 1) * limit;

        return Promise.all([
            this.model.find(filtros).skip(skip).limit(limit),
            this.model.countDocuments(filtros)
        ]).then(([data, total]) => ({
            data,
            total,
            page,
            totalPages: Math.ceil(total / limit)
        }));
    }



 /*
    obtenerTurnos(filtros = {}){
        return this.model.find(filtros)
    }

    obtenerTurnoPorId(idTurno){
        const query = { _id: idTurno }

        return this.model.findById(query)
    }*/
/*
    obtenerTurnosPorIdMedico(idMedico){
        return new Promise((resolve) => {
            resolve(this.turnos.filter(turno => turno.medico === idMedico))
        })
    }
*/
    /**
     * Elimina todos los documentos de la colección de turnos.
     * Útil para limpiar el entorno antes de ejecutar tests o cargar semillas.
     */
    borrarTodo() {
            return this.model.deleteMany({});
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
/*
    reservarTurno(idTurno, paciente, costo){
        return new Promise((resolve) => {
            const turno = this.turnos.find(turno => turno.idTurno === idTurno)
            turno.paciente = paciente
            turno.estado = EstadoTurno.RESERVADO
            turno.historialEstados = [...turno.historialEstados, EstadoTurno.RESERVADO]
            turno.costo = costo
            resolve(turno)
        })
    }
*/
    /*
    modificarEstadoTurno(idTurno, estado) {
        return new Promise((resolve) => {
            const turno = this.turnos.find(turno => turno.idTurno === idTurno)
            turno.estado = estado
            turno.historialEstados = [...turno.historialEstados, estado]
            resolve(turno)
        })
    }
*/
    /*
    eliminarTurno(idTurno) {
        return new Promise((resolve) => {
            this.turnos = this.turnos.filter(turno => turno.idTurno !== idTurno);
            resolve(this.turnos);
        });
    }
*/
    obtenerTurnosEntreFechas(nombreUsuario, desde, hasta) {

        return this.model.find({fechaHora: {$gte: desde, $lte: hasta}
        })
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }
}