import {EstadoTurno} from "../enums/estadoTurno.js";
import { TurnoModel } from "../schemas/turnoSchema.js";
import { PacienteModel } from "../schemas/pacienteSchema.js";
import mongoose from "mongoose";

export class TurnosRepository {

    constructor(){
        this.model = TurnoModel;
    }


    obtenerTurnos(filtros = {}, page = 1, limit = 5) {
        const skip = (page - 1) * limit;

        const {
            rangoFechaDesde,
            rangoFechaHasta,
            medico,
            practicaId,
            sede,
            paciente,
            estado,
            ...filtroRestantes
        } = filtros;

        const query = { ...filtroRestantes };

        if (estado) {
            // Permite pedir varios estados a la vez (ej: ?estado=RESERVADO&estado=CONFIRMADO)
            query.estado = Array.isArray(estado) ? { $in: estado } : estado;
        }

        if (rangoFechaDesde || rangoFechaHasta) {
            query.fechaHoraInicio = {};

            if (rangoFechaDesde) {
                query.fechaHoraInicio.$gte = new Date(rangoFechaDesde);
            }

            if (rangoFechaHasta) {
                query.fechaHoraInicio.$lte = new Date(rangoFechaHasta);
            }
        }

        if (medico) {
            query['medico._id'] = medico;
        }

        if (practicaId) {
            query['medico.practicas._id'] = new mongoose.Types.ObjectId(practicaId);
        }

        //if (medico) query['medico._id'] = new mongoose.Types.ObjectId(medico);
        //if (practicaId) query['practica._id'] = new mongoose.Types.ObjectId(practicaId);
        if (sede) query['sede.nombre'] = sede;
        if (paciente) query['paciente._id'] = new mongoose.Types.ObjectId(paciente);

        return Promise.all([
            this.model.find(query).sort({ fechaHoraInicio: 1 }).skip(skip).limit(limit).lean(),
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

        return this.model.findById(idTurno).lean()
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

        const query = data.idTurno ? { _id: data.idTurno } : { _id: new this.model()._id };


        const datosParaActualizar = { ...data };
        delete datosParaActualizar.idTurno;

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
        ).lean();
    }

    obtenerTurnosEntreFechas(nombreUsuario, desde, hasta) {
        return this.model.find({
            $or: [
                { "paciente.usuario": nombreUsuario },
                { "medico.usuario": nombreUsuario }
            ],
            fechaHoraInicio: { $gte: desde, $lte: hasta },
            estado: { $in: [EstadoTurno.RESERVADO, EstadoTurno.CONFIRMADO] },
            recordatorioEnviado: false
        })
    }

    marcarRecordatorioEnviado(idTurno) {
        return this.model.findOneAndUpdate(
          { _id: idTurno, recordatorioEnviado: false },
          { $set: { recordatorioEnviado: true } },
          { returnDocument: 'after' }
        )
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }
}