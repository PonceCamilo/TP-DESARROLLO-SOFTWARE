import {TurnosValidator} from "../validators/turnosValidator.js";
import { TurnosRepository } from "../repositories/turnosRepository.js";
import { NotificacionesService} from "./notificacionesService.js";
import {EstadoTurno} from "../enums/estadoTurno.js";
import {Agenda} from "../models/agenda.js";
import {PacientesService} from "./pacientesService.js";
import {ParametrosInvalidosError} from "../errors/turnoErrors.js";
import {UsuarioSinPermisosError} from "../errors/usuariosErrors.js";
import { PacienteModel } from "../schemas/pacienteSchema.js";
import { PracticaModel } from "../schemas/practicaSchema.js";
import { PlanModel } from "../schemas/planSchema.js";
import { ObraSocialModel } from "../schemas/obraSocialSchema.js";
import {MedicosService} from "./medicosService.js";
import {ServiciosService} from "./serviciosService.js";
import {NivelDeCobertura} from "../enums/nivelDeCobertura.js";

export class TurnosService{

    constructor({ turnosRepository = TurnosRepository.instance(),
                    turnosValidator = TurnosValidator.instance(),
                    agenda = Agenda.instance(),
                pacientesService = PacientesService.instance(),
                serviciosService = ServiciosService.instance(),
                notificacionesService = NotificacionesService.instance() } = {}) {
        this.turnosRepository = turnosRepository
        this.turnosValidator = turnosValidator
        this.agenda = agenda
        this.pacientesService = pacientesService
        this.notificacionesService = notificacionesService
        this.serviciosService = serviciosService
    }

    toDTO(turno) {
        return {
            idTurno: turno._id,
            medico: turno.medico,
            fechaHoraInicio: turno.fechaHoraInicio,
            fechaHoraFin: turno.fechaHoraFin,
            estado: turno.estado,
            paciente: turno.paciente,
            especialidad: turno.especialidad,
            practica: turno.practica,
            costo: turno.costo,
            historialEstados: turno.historialEstados,
            // Compatibilidad: devolver motivoCancelacion preferentemente, si existe usar tambien 'motivo' antiguo
            motivoCancelacion: (turno.motivoCancelacion || turno.motivo) || null,
            sede: (function(s) {
                if (!s) return null;
                if (typeof s === 'string') return { _id: s };
                // Si es el subdocumento poblado con nombre/direccion, devolver tal cual
                if (s.nombre) return s;
                // Si viene como Buffer { type: 'Buffer', data: [...] }
                if (s.buffer && Array.isArray(s.buffer.data)) {
                    try {
                        const buf = Buffer.from(s.buffer.data);
                        const hex = buf.toString('hex');
                        return { _id: hex };
                    } catch (e) {
                        return { _id: null };
                    }
                }
                // Si tiene _id (ObjectId u objeto), intentar convertir a string
                const candidate = s._id || s;
                try {
                    const str = candidate.toString();
                    if (/^[0-9a-fA-F]{24}$/.test(str)) return { _id: str };
                    return { _id: str };
                } catch (e) {
                    return { _id: null };
                }
            })(turno.sede)
        }
    }


    obtenerTurnos(filtros, page = 1, limit = 5) {
       if(filtros.pacienteId && (filtros.estado === "DISPONIBLE") && filtros.practicaId) {

           const { pacienteId, practicaId, ...restoFiltros } = filtros;
           restoFiltros['medico.practicas._id'] = practicaId

           return this.pacientesService.obtenerPacientePorId(pacienteId).then(paciente => {
               return this.serviciosService.obtenerPracticaPorId(practicaId).then(practica => {
                   return this.turnosRepository.obtenerTurnos(restoFiltros, page, limit).then(({ data, total, page, totalPages }) => ({
                       data: this.turnosBuscadosSegunPaciente(paciente, data, practica).map(turno => this.toDTO(turno)),
                       total,
                       page,
                       totalPages
                   }));
               })
           });
       }

        return this.turnosRepository.obtenerTurnos(filtros, page, limit).then(({ data, total, page, totalPages }) => ({
            data: data.map(turno => this.toDTO(turno)),
            total,
            page,
            totalPages
        }));
    }

    obtenerTurnoPorId(idTurno) {
        return this.turnosRepository.obtenerTurnoPorId(idTurno).then(turno => {
            // Si el validador ya pasó, sabemos que el turno existe, así que lo mapeamos a DTO
            return this.toDTO(turno);
        });
    }

    generarTurnos(disponibilidad) {
        return this.agenda.generarTurnosSegun(disponibilidad).then(turnos => {
            const promesasNuevosTurnos = turnos.map(turno => {
                return this.turnosRepository.guardarTurno(turno)
            })
            return Promise.all(promesasNuevosTurnos).then(turnos => {
                return turnos.map(turno => this.toDTO(turno))
            })
        })
    }

    crearNuevoTurno(data) {
        return this.turnosRepository.obtenerTurnos({}).then(turnos => {
            //this.turnosValidator.validarConflictoTurnos(turnos, data)

            return this.turnosRepository.guardarTurno(data).then(turno => {
                return this.toDTO(turno)
            })
        })
    }

    modificarEstadoTurno(idTurno, data, usuario) {
        return this.turnosRepository.obtenerTurnoPorId(idTurno).then(turno => {
            if (!turno) throw new ParametrosInvalidosError();

            const nuevoEstado = data.estado;


            switch (nuevoEstado) {
                case EstadoTurno.CANCELADO:
                    this.turnosValidator.validarTurnoCancelable(turno);
                    break;
                case EstadoTurno.CONFIRMADO:
                    this.turnosValidator.validarTurnoConfirmable(turno.estado);
                    break;
                case EstadoTurno.REALIZADO:
                    this.turnosValidator.validarTurnoRealizable(turno.estado);
                    if (usuario && usuario.tipoUsuario === 'PACIENTE') throw new UsuarioSinPermisosError();
                    break;
                case EstadoTurno.RESERVADO:
                    this.turnosValidator.validarDisponibilidadTurno(turno.estado);
                    break;
                default:
                    throw new ParametrosInvalidosError();
            }


            const turnoActualizado = turno.toObject ? turno.toObject() : { ...turno };
            turnoActualizado.estado = nuevoEstado;
            turnoActualizado.historialEstados = [ ...(turnoActualizado.historialEstados || []), nuevoEstado ];
            // Si se cancela, guardar el motivo en el turno para que se devuelva en el DTO
            if (nuevoEstado === EstadoTurno.CANCELADO) {
                // Aceptar tanto 'motivoCancelacion' como 'motivo' enviados por el cliente
                const motivoFromBody = data.motivoCancelacion || data.motivo || (data.turno && (data.turno.motivoCancelacion || data.turno.motivo)) || "Sin motivo especificado";
                turnoActualizado.motivoCancelacion = motivoFromBody;
            }

            // GUARDAMOS LOS IDs ORIGINALES PARA QUE NO SE HAGAN BUFFER
            const medicoIdOriginal = turnoActualizado.medico?._id || turnoActualizado.medico;
            const especialidadIdOriginal = turnoActualizado.especialidad?._id || turnoActualizado.especialidad;
            const sedeIdOriginal = turnoActualizado.sede?._id || turnoActualizado.sede;

            let procesoPreUpdatePromise = Promise.resolve();


            if (nuevoEstado === EstadoTurno.RESERVADO) {
                const datosReserva = data.turno || data;
                const pacienteId = datosReserva.pacienteId || datosReserva.paciente;
                const practicaId = datosReserva.practicaId || datosReserva.practica;

                if (!pacienteId) throw new ParametrosInvalidosError("Debe especificar un paciente para reservar el turno");

                procesoPreUpdatePromise = Promise.all([
                    PacienteModel.findById(pacienteId),
                    practicaId ? PracticaModel.findById(practicaId) : Promise.resolve(null)
                ]).then(([pacienteDb, practicaDb]) => {

                    if (!pacienteDb) throw new ParametrosInvalidosError("El paciente especificado no existe");

                    const practicaFinal = practicaDb || (turnoActualizado.practica && turnoActualizado.practica.nombre ? turnoActualizado.practica : null);
                    if (!practicaFinal) throw new ParametrosInvalidosError("El turno debe contar con una práctica asignada para calcular el costo");

                    return Promise.all([
                        pacienteDb.plan ? PlanModel.findById(pacienteDb.plan) : Promise.resolve(null),
                        pacienteDb.obraSocial ? ObraSocialModel.findById(pacienteDb.obraSocial) : Promise.resolve(null)
                    ]).then(([planDb, obraSocialDb]) => {


                        // Determinar nivel de cobertura buscando en las coberturas del plan.
                        // Soportamos dos formas posibles en el esquema: coberturasServicios.servicioId (populate) o coberturasServicios.servicio
                        let nivelCobertura = "NO_CUBIERTA";
                        if (planDb && Array.isArray(planDb.coberturasServicios)) {
                            const coberturaEncontrada = planDb.coberturasServicios.find(c => {
                                const servicioRef = c.servicioId || c.servicio;
                                if (!servicioRef) return false;
                                const servicioIdStr = (servicioRef._id || servicioRef).toString();
                                const practicaIdStr = (practicaFinal._id || practicaId || "").toString();
                                return servicioIdStr === practicaIdStr;
                            });
                            if (coberturaEncontrada) nivelCobertura = coberturaEncontrada.nivelCobertura;
                        }

                        const costoBase = practicaFinal.costo || 0;
                        let costoFinal = costoBase;
                        if (nivelCobertura === "TOTAL") costoFinal = 0;
                        else if (nivelCobertura === "PARCIAL") costoFinal = costoBase * 0.5;

                        // Si el cliente envió un costo en la reserva, verificar que coincida con el costo calculado
                        const costoEnviado = datosReserva.costo;
                        if (typeof costoEnviado !== 'undefined') {
                            const enviadoNum = Number(costoEnviado);
                            // permitir pequeñas diferencias de redondeo (por ejemplo 1 centavo)
                            if (Number.isNaN(enviadoNum) || Math.abs(enviadoNum - costoFinal) > 0.01) {
                                throw new ParametrosInvalidosError("El costo recibido no coincide con el costo calculado para el paciente");
                            }
                        }


                        turnoActualizado.practica = {
                            nombre: practicaFinal.nombre || "Consulta",
                            tipo: practicaFinal.tipo || "Tipo",
                            duracion: practicaFinal.duracion || 30
                        };


                        let pacObj = pacienteDb.toObject ? pacienteDb.toObject() : { ...pacienteDb };
                        turnoActualizado.paciente = {
                            _id: pacObj._id,
                            dni: pacObj.dni || "00000000",
                            nombre: pacObj.nombre || "Paciente",
                            usuario: pacObj.usuario || "paciente_user",
                            obraSocial: obraSocialDb ? { nombre: obraSocialDb.nombre } : { nombre: "Particular" },
                            plan: planDb ? { nombre: planDb.nombre } : { nombre: "Sin Plan" }
                        };

                        turnoActualizado.costo = costoFinal;
                    });
                });
            }

            return procesoPreUpdatePromise.then(() => {
                delete turnoActualizado._id;
                const idParaActualizar = turno._id;

                // EVITAMOS QUE MONGOOSE TRANSFORME LOS OBJETOS EN BUFFERS BINARIOS
                if (medicoIdOriginal) turnoActualizado.medico = medicoIdOriginal;
                if (especialidadIdOriginal) turnoActualizado.especialidad = especialidadIdOriginal;
                if (sedeIdOriginal) turnoActualizado.sede = sedeIdOriginal;

                return this.turnosRepository.guardarTurno({ _id: idParaActualizar, ...turnoActualizado })
                    .then(turnoGuardado => {
                        // Si se canceló, enviar notificación con motivo al destinatario correspondiente
                        if (nuevoEstado === EstadoTurno.CANCELADO) {
                            const motivo = data.motivoCancelacion || data.motivo || (data.turno && (data.turno.motivoCancelacion || data.turno.motivo)) || "Sin motivo especificado";
                            const mensajeCancelado = this.notificacionesService.generarMensajeCancelado(turnoGuardado, motivo);
                            const destinatario = (usuario && usuario.tipoUsuario === 'MEDICO') ? turnoGuardado.paciente?.usuario : turnoGuardado.medico?.usuario;

                            if (destinatario) {
                                return this.notificacionesService.crearNotificacion("Sistema", destinatario, mensajeCancelado)
                                    .then(() => this.toDTO(turnoGuardado));
                            }
                        }

                        return this.toDTO(turnoGuardado);
                    });
            });
        });
    }
            /*return this.turnosRepository.guardarTurno(turno).then(turnoGuardado => {
                let notificacionPromise = Promise.resolve();

                if (nuevoEstado === EstadoTurno.CANCELADO) {
                    const motivo = data.motivo || "Sin motivo especificado";
                    const mensajeCancelado = this.notificacionesService.generarMensajeCancelado(turnoGuardado, motivo);
                    const destinatario = (usuario.tipoUsuario === 'MEDICO') ? turnoGuardado.paciente?.usuario : turnoGuardado.medico?.usuario;

                    if (destinatario) {
                        notificacionPromise = this.notificacionesService.crearNotificacion("Sistema", destinatario, mensajeCancelado);
                    }
                } else if (nuevoEstado === EstadoTurno.RESERVADO) {
                    const mensajeMedico = this.notificacionesService.generarMensajeReservaMedico(turnoGuardado);
                    const mensajePaciente = this.notificacionesService.generarMensajeReservaPaciente(turnoGuardado);

                    notificacionPromise = this.notificacionesService.crearNotificacion("Sistema", turnoGuardado.medico?.usuario, mensajeMedico)
                        .then(() => this.notificacionesService.crearNotificacion("Sistema", usuario.nombreUsuario, mensajePaciente));
                } else if (usuario.tipoUsuario === 'MEDICO' && nuevoEstado !== EstadoTurno.REALIZADO) {
                    const mensajeCambio = this.notificacionesService.generarMensajeCambioTurno({ estado: nuevoEstado });
                    if (turnoGuardado.paciente?.usuario) {
                        notificacionPromise = this.notificacionesService.crearNotificacion(usuario.nombreUsuario, turnoGuardado.paciente.usuario, mensajeCambio);
                    }
                }
                return  notificacionPromise.then(() => {
                    const turnoActualizado = turnoGuardado.toObject ? turnoGuardado.toObject() : { ...turnoGuardado };

                    turnoActualizado.estado = nuevoEstado;
                    turnoActualizado.historialEstados = [ ...(turnoActualizado.historialEstados || []), nuevoEstado ];

                    const datosReserva = data.turno || data;
                    if (nuevoEstado === EstadoTurno.RESERVADO) {
                        turnoActualizado.paciente = datosReserva.paciente || turnoActualizado.paciente;
                        turnoActualizado.costo = datosReserva.costo || turnoActualizado.costo;
                    }
                return this.toDTO(turnoGuardado);
           */

    reservarTurno(turno, data, usuario) {

        this.turnosValidator.validarDisponibilidadTurno(turno.estado)
        const mensajeMedico = this.notificacionesService.generarMensajeReservaMedico(turno)
        const mensajePaciente = this.notificacionesService.generarMensajeReservaPaciente(turno)

        return this.notificacionesService.crearNotificacion("Sistema",turno.medico.usuario,  mensajeMedico)
            .then(() => { return this.notificacionesService.crearNotificacion("Sistema",usuario.nombreUsuario,  mensajePaciente)
            }).then(() => { return this.turnosRepository.guardarTurno(data)}).then(turnoGuardado =>
            { return this.toDTO(turnoGuardado) })
    }
/*
    modificarEstadoTurno(idTurno, data, usuario) {

        return this.turnosRepository.obtenerTurnoPorId(idTurno).then(turno => {
            data.historialEstados = [...turno.historialEstados, data.estado]

            let notificacionPromise = Promise.resolve()

            if(usuario.tipoUsuario === 'MEDICO' && data.estado !== EstadoTurno.REALIZADO && data.estado !== EstadoTurno.CANCELADO) {
                const mensaje = this.notificacionesService.generarMensajeCambioTurno(data)
                notificacionPromise = this.notificacionesService.crearNotificacion(
                    usuario.nombreUsuario,
                    turno.paciente.usuario,
                    mensaje
                )
            }

            return notificacionPromise.then(() => {
                switch(data.estado){
                    case EstadoTurno.CANCELADO:
                        return this.cancelarTurno(turno, data, usuario)
                    case EstadoTurno.CONFIRMADO:
                        return this.confirmarTurno(turno, data)
                    case EstadoTurno.REALIZADO:
                        if(usuario.tipoUsuario === "PACIENTE") throw new UsuarioSinPermisosError
                        return this.realizarTurno(turno, data)
                    case EstadoTurno.RESERVADO:
                        return this.reservarTurno(turno, data, usuario)
                }
            })
        })
    }
*/
    cancelarTurno(turno, data, usuario) {

        this.turnosValidator.validarTurnoCancelable(turno)

        // Aceptar tanto 'motivoCancelacion' como 'motivo' (también dentro de data.turno)
        const motivo = data.motivoCancelacion || data.motivo || (data.turno && (data.turno.motivoCancelacion || data.turno.motivo)) || "Sin motivo especificado";
        const dataCambioEstado = { ...data, motivoCancelacion: motivo };
        const mensaje = this.notificacionesService.generarMensajeCancelado(turno, motivo)

        let destinatario

        if (usuario.tipoUsuario === "MEDICO") {
            destinatario = turno.paciente.usuario
        } else {
            destinatario = turno.medico.usuario
        }

        return this.notificacionesService.crearNotificacion("Sistema",destinatario, mensaje)
            .then(() => {
                return this.turnosRepository.guardarTurno(dataCambioEstado)
            }).then(turnoGuardado => {
                return this.toDTO(turnoGuardado)
            })
    }

    confirmarTurno(turno, data){
        this.turnosValidator.validarTurnoConfirmable(turno.estado)

        return this.turnosRepository.guardarTurno(data).then(turno => {
            return this.toDTO(turno)
        })
    }

    realizarTurno(turno, data){
        this.turnosValidator.validarTurnoRealizable(turno.estado)

        return this.turnosRepository.guardarTurno(data).then(turno => {
            return this.toDTO(turno)
        })
    }

    notificarCambioEstadoTurno(turno, data, nuevoEstado){
        let notificacionPromise = Promise.resolve();

        if (nuevoEstado === EstadoTurno.CANCELADO) {
            const motivo = data.motivo || "Sin motivo especificado";
            const mensajeCancelado = this.notificacionesService.generarMensajeCancelado(turnoGuardado, motivo);
            const destinatario = (usuario.tipoUsuario === 'MEDICO') ? turnoGuardado.paciente?.usuario : turnoGuardado.medico?.usuario;

            if (destinatario) {
                notificacionPromise = this.notificacionesService.crearNotificacion("Sistema", destinatario, mensajeCancelado);
            }
        } else if (nuevoEstado === EstadoTurno.RESERVADO) {
            const mensajeMedico = this.notificacionesService.generarMensajeReservaMedico(turnoGuardado);
            const mensajePaciente = this.notificacionesService.generarMensajeReservaPaciente(turnoGuardado);

            notificacionPromise = this.notificacionesService.crearNotificacion("Sistema", turnoGuardado.medico?.usuario, mensajeMedico)
                .then(() => this.notificacionesService.crearNotificacion("Sistema", usuario.nombreUsuario, mensajePaciente));
        } else if (usuario.tipoUsuario === 'MEDICO' && nuevoEstado !== EstadoTurno.REALIZADO) {
            const mensajeCambio = this.notificacionesService.generarMensajeCambioTurno({ estado: nuevoEstado });
            if (turnoGuardado.paciente?.usuario) {
                notificacionPromise = this.notificacionesService.crearNotificacion(usuario.nombreUsuario, turnoGuardado.paciente.usuario, mensajeCambio);
            }
        }
    }


    turnosBuscadosSegunPaciente(paciente, turnos, practicaEspecifica) {
        return turnos.map(turno => {
            const cobertura = paciente.plan.obtenerCoberturaSegunServicio(practicaEspecifica)

            if(cobertura.nivelCobertura === NivelDeCobertura.TOTAL) turno.costo = 0;
            if(cobertura.nivelCobertura === NivelDeCobertura.PARCIAL) turno.costo = practicaEspecifica.costo * 0.5;
            if(cobertura.nivelCobertura === NivelDeCobertura.NO_CUBIERTA) turno.costo = practicaEspecifica.costo;

            turno.paciente = paciente
            turno.practica = practicaEspecifica

            return turno
        })
    }

    //devuelve un arreglo de promesas
    eliminarTurnosDisponibilidadModificada(idDisponibilidad) {
        const hoy = new Date()
        const fechaLimite = new Date('2100-12-31')

        return this.obtenerTurnos({rangoFechaHasta: fechaLimite, rangoFechaDesde: hoy,
            disponibilidad: idDisponibilidad}, 1, 0).then(({data}) => {
                return data.map(turno => this.turnosRepository.eliminarTurnoPorId(turno.idTurno))
        })
    }

    static instance() {
        this._instance ||= new this()

        return this._instance
    }
}
