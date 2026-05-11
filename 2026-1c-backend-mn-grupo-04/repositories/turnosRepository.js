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

    obtenerTurnos(){
        return this.model.find()
    }

    obtenerTurnoPorId(idTurno){
        return this.model.findById(idTurno)
    }

    obtenerTurnosPorIdMedico(idMedico){
        return new Promise((resolve) => {
            resolve(this.turnos.filter(turno => turno.medico === idMedico))
        })
    }

    /**
     * Elimina todos los documentos de la colección de turnos.
     * Útil para limpiar el entorno antes de ejecutar tests o cargar semillas.
     */
    async borrarTodo() {
        try {
            // .deleteMany({}) sin filtros elimina todos los documentos de la colección
            const resultado = await this.model.deleteMany({});
            return resultado;
        } catch (error) {
            console.error("Error al vaciar la base de datos de turnos:", error);
            throw error;
        }
    }

    crearNuevoTurno(data){
        // Preguntamos si llego un id en data, si esta es un update, si no es un nuevo turno
        const query = data.idTurno ? { _id: data.idTurno } : { _id: new this.model()._id }
        if(data.fechaHora) data.fechaHora = new Date(data.fechaHora)

        // return new Promise((resolve) => {
        //     const nuevoTurno = new Turno(
        //         this.sigId++,
        //         data.medico,
        //         data.fechaHora,
        //         data.sede,
        //         data.especialidad,
        //         data.practica,
        //     )
        //     this.turnos.push(nuevoTurno);
        //     resolve(nuevoTurno);
        // })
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
        return new Promise((resolve) => {
            const turno = this.turnos.find(turno => turno.idTurno === idTurno)
            turno.paciente = paciente
            turno.estado = EstadoTurno.RESERVADO
            turno.historialEstados = [...turno.historialEstados, EstadoTurno.RESERVADO]
            turno.costo = costo
            resolve(turno)
        })
    }

    modificarEstadoTurno(idTurno, estado) {
        return new Promise((resolve) => {
            const turno = this.turnos.find(turno => turno.idTurno === idTurno)
            turno.estado = estado
            turno.historialEstados = [...turno.historialEstados, estado]
            resolve(turno)
        })
    }

    eliminarTurno(idTurno) {
        return new Promise((resolve) => {
            this.turnos = this.turnos.filter(turno => turno.idTurno !== idTurno);
            resolve(this.turnos);
        });
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }
}