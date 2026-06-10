import {EstadoTurno} from "../enums/estadoTurno.js";
import { TurnoModel } from "../schemas/turnoSchema.js";
import { PacienteModel } from "../schemas/pacienteSchema.js";
import { SedeModel } from "../schemas/sedeSchema.js";

export class TurnosRepository {

    constructor(){
        this.model = TurnoModel;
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
        ]).then(async ([data, total]) => {
            // Intentar popular la sede si en los documentos está como ObjectId/Buffer
            const dataPopulated = await Promise.all(data.map(async turno => {
                if (turno.sede && !turno.sede.nombre) {
                    // intentar derivar un id desde el objeto
                    let id = null;
                    if (turno.sede._id) id = turno.sede._id;
                    else if (turno.sede.buffer && Array.isArray(turno.sede.buffer.data)) {
                        try { id = Buffer.from(turno.sede.buffer.data).toString('hex') } catch (e) { id = null }
                    } else if (typeof turno.sede === 'string') id = turno.sede;

                    if (id) {
                        try {
                            const sedeDoc = await SedeModel.findById(id).lean();
                            if (sedeDoc) turno.sede = sedeDoc;
                            else turno.sede = { _id: id };
                        } catch (e) {
                            turno.sede = { _id: id };
                        }
                    }
                }
                return turno;
            }));

            return {
                data: dataPopulated,
                total,
                page,
                totalPages: Math.ceil(total / limit)
            };
        });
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

        return this.model.findById(idTurno).then(async turno => {
            if (!turno) return null;
            // si sede es un id/objeto, intentar popular desde SedeModel
            const t = turno.toObject ? turno.toObject() : { ...turno };
            if (t.sede && !t.sede.nombre) {
                let id = null;
                if (t.sede._id) id = t.sede._id;
                else if (t.sede.buffer && Array.isArray(t.sede.buffer.data)) {
                    try { id = Buffer.from(t.sede.buffer.data).toString('hex') } catch (e) { id = null }
                } else if (typeof t.sede === 'string') id = t.sede;

                if (id) {
                    try {
                        const sedeDoc = await SedeModel.findById(id).lean();
                        if (sedeDoc) t.sede = sedeDoc;
                        else t.sede = { _id: id };
                    } catch (e) {
                        t.sede = { _id: id };
                    }
                }
            }

            return t;
        })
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