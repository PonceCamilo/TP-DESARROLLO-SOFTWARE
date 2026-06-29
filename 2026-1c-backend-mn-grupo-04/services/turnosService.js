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
import {CambioEstadoTurno} from "../models/CambioEstadoTurno.js";
import {threadId} from "node:worker_threads";
import {PacienteNotFoundError} from "../errors/pacientesErrors.js";
import {PracticaNotFoundError} from "../errors/serviciosErrors.js";
import {Turno} from "../models/turno.js";
import {DisponibilidadesRepository} from "../repositories/disponibilidadesRepository.js";

export class TurnosService{

    constructor({ turnosRepository = TurnosRepository.instance(),
                    disponibilidadesRepository = DisponibilidadesRepository.instance(),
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
        this.disponibilidadesRepository = disponibilidadesRepository
    }

    toDTO(turno) {
        return {
            idTurno: turno._id,
            disponibilidad: turno.disponibilidad,
            medico: turno.medico,
            fechaHoraInicio: turno.fechaHoraInicio,
            fechaHoraFin: turno.fechaHoraFin,
            estado: turno.estado,
            sede: turno.sede,
            especialidad: turno.especialidad,
            practica: turno.practica,
            paciente: turno.paciente,
            costo: turno.costo,
            historialEstados: turno.historialEstados,
            tipoCobertura : turno.tipoCobertura ? turno.tipoCobertura : null
        }
    }


    obtenerTurnos(filtros, page = 1, limit = 5, usuario = null) {
        if (usuario?.tipoUsuario === 'PACIENTE') {
            filtros.pacienteId = usuario.idPerfil;
        }

        if (filtros.pacienteId && filtros.estado === "DISPONIBLE" && filtros.practicaId) {
            const { pacienteId, ...restoFiltros } = filtros;
            const practicaId = restoFiltros.practicaId;

            return this.pacientesService.obtenerPacientePorId(pacienteId).then(paciente => {
                if (!paciente) throw new PacienteNotFoundError(pacienteId);
                return this.serviciosService.obtenerPracticaPorId(practicaId).then(practica => {
                    if (!practica) throw new PracticaNotFoundError(practicaId);
                    return this.turnosRepository.obtenerTurnos(restoFiltros, page, limit).then(({ data, total, page, totalPages }) => ({
                        data: this.turnosBuscadosSegunPaciente(paciente, data, practica).map(turno => this.toDTO(turno)),
                        total,
                        page,
                        totalPages
                    }));
                });
            });
        }

        if (filtros.pacienteId) {
            filtros.paciente = filtros.pacienteId;
            delete filtros.pacienteId;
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

            if (data.nuevoTurnoId) {
                return this.reprogramar(turno._id, data.nuevoTurnoId, usuario);
            }

            const nuevoEstado = data.estado;

            switch (nuevoEstado) {
                case EstadoTurno.CANCELADO:
                    this.turnosValidator.validarTurnoCancelable(turno);
                    return this.cancelarTurno(turno, data, usuario)
                case EstadoTurno.CONFIRMADO:
                    this.turnosValidator.validarTurnoConfirmable(turno.estado);
                    return this.confirmarTurno(turno, data, usuario)
                case EstadoTurno.REALIZADO:
                    this.turnosValidator.validarTurnoRealizable(turno.estado);
                    if (usuario?.tipoUsuario === 'PACIENTE') throw new UsuarioSinPermisosError();
                    return this.realizarTurno(turno, data, usuario)
                case EstadoTurno.RESERVADO:
                    this.turnosValidator.validarDisponibilidadTurno(turno.estado);
                    return this.reservarTurno(data, usuario)
                default:
                    throw new ParametrosInvalidosError();
            }
        });
    }

    reprogramar(turnoActualId, nuevoTurnoId, usuario) {
        return this.turnosRepository.obtenerTurnoPorId(turnoActualId)
            .then(turnoActual => {
                if (!turnoActual) throw new Error('Turno no encontrado');

                const paciente = turnoActual.paciente;

                turnoActual.estado = EstadoTurno.DISPONIBLE;
                turnoActual.paciente = null;

                turnoActual.historialEstados.push(
                    new CambioEstadoTurno(
                        new Date(),
                        EstadoTurno.DISPONIBLE,
                        usuario?.nombreUsuario,
                        'Reprogramación: turno liberado')
                );

                if (turnoActual._id) {
                    turnoActual.idTurno = turnoActual._id;
                    delete turnoActual._id;
                }

                return this.turnosRepository.guardarTurno(turnoActual)
                    .then(() => this.turnosRepository.obtenerTurnoPorId(nuevoTurnoId))
                    .then(turnoNuevo => {
                        if (!turnoNuevo) throw new Error('Turno nuevo no encontrado');

                        turnoNuevo.estado = EstadoTurno.RESERVADO;
                        turnoNuevo.paciente = paciente;

                        turnoNuevo.historialEstados.push(
                            new CambioEstadoTurno(
                                new Date(),
                                EstadoTurno.RESERVADO,
                                usuario?.nombreUsuario,
                                'Reprogramación: turno reservado')
                        );

                        if (turnoNuevo._id) {
                            turnoNuevo.idTurno = turnoNuevo._id;
                            delete turnoNuevo._id;
                        }

                        return this.turnosRepository.guardarTurno(turnoNuevo);
                    })
                    .then(turnoGuardado => this.toDTO(turnoGuardado));
            });
    }

    reservarTurno(data, usuario) {
        this.turnosValidator.validarCamposReservaTurnos(data);
        data.turno.estado = data.estado;

        console.log("Usuario del token:", usuario);

        return this.pacientesService.obtenerPacientePorId(usuario.idPerfil).then(pacienteDB => {

            console.log("Paciente encontrado: ", pacienteDB);

            data.turno.paciente._id = pacienteDB.idPaciente;

            const cambioEstadoTurno = new CambioEstadoTurno(
                new Date(),
                data.estado,
                usuario.nombreUsuario,
                "Reservación paciente : " + usuario.nombreUsuario
            );

            data.turno.historialEstados.push(cambioEstadoTurno);

            return this.turnosRepository.guardarTurno(data.turno);

        }).then(turnoGuardado => {

            console.log("Turno guardado:", JSON.stringify(turnoGuardado, null, 2));

            const mensajeMedico = this.notificacionesService.generarMensajeReservaMedico(turnoGuardado);
            const mensajePaciente = this.notificacionesService.generarMensajeReservaPaciente(turnoGuardado);

            return this.notificacionesService.crearNotificacion("Sistema", turnoGuardado.medico.usuario, mensajeMedico)
                .then(() => {
                    return this.notificacionesService.crearNotificacion("Sistema", usuario.nombreUsuario, mensajePaciente);
                })
                .then(() => this.toDTO(turnoGuardado));
        });
    }

    cancelarTurno(turno, data, usuario) {

        this.turnosValidator.validarTurnoCancelable(turno)
        this.turnosValidator.validarCamposCancelacionTurnos(data);

        if(turno._id) {
            turno.idTurno = turno._id
            delete turno._id
        }
        turno.estado = data.estado;
        const cambioEstadoTurno = new CambioEstadoTurno(new Date(), data.estado, usuario.nombreUsuario, data.motivo)
        turno.historialEstados.push(cambioEstadoTurno);

        const mensaje = this.notificacionesService.generarMensajeCancelado(turno, data.motivo)

        let destinatario

        if (usuario.tipoUsuario === "MEDICO") {
            destinatario = turno.paciente.usuario
        } else {
            destinatario = turno.medico.usuario
        }

        return this.notificacionesService.crearNotificacion("Sistema",destinatario, mensaje)
            .then(() => {
                return this.turnosRepository.guardarTurno(turno)
            }).then(turnoGuardado => {
                return this.toDTO(turnoGuardado)
            })
    }

    confirmarTurno(turno, data, usuario){
        this.turnosValidator.validarTurnoConfirmable(turno.estado)
        if(turno._id) {
            turno.idTurno = turno._id
            delete turno._id
        }
        turno.estado = data.estado;
        const cambioEstadoTurno = new CambioEstadoTurno(new Date(), data.estado, usuario.nombreUsuario, "Confirmación de turno de parte de: " + usuario.nombreUsuario)
        turno.historialEstados.push(cambioEstadoTurno);

        const mensaje = this.notificacionesService.generarMensajeConfirmado(turno)

        return this.turnosRepository.guardarTurno(turno).then(turno => {
            return this.notificacionesService.crearNotificacion("Sistema",usuario.nombreUsuario, mensaje).then(() => { return this.toDTO(turno) })
        })
    }

    realizarTurno(turno, data, usuario){
        this.turnosValidator.validarTurnoRealizable(turno.estado)
        if(turno._id) {
            turno.idTurno = turno._id
            delete turno._id
        }
        turno.estado = data.estado;
        const cambioEstadoTurno = new CambioEstadoTurno(new Date(), data.estado, usuario.nombreUsuario, "El turno ha sido realizado")
        turno.historialEstados.push(cambioEstadoTurno);

        return this.turnosRepository.guardarTurno(turno).then(turno => {
            return this.toDTO(turno)
        })
    }


    turnosBuscadosSegunPaciente(paciente, turnos, practicaEspecifica) {
        if(!practicaEspecifica) throw new Error("no se encontro la practica solicitada")
        return turnos.map(turno => {
            const cobertura = paciente.plan.obtenerCoberturaSegunServicio(practicaEspecifica)

            if(cobertura.nivelCobertura === NivelDeCobertura.TOTAL) turno.costo = 0;
            if(cobertura.nivelCobertura === NivelDeCobertura.PARCIAL) turno.costo = practicaEspecifica.costo * 0.5;
            if(cobertura.nivelCobertura === NivelDeCobertura.NO_CUBIERTA) turno.costo = practicaEspecifica.costo;

            turno.paciente = paciente
            turno.practica = practicaEspecifica
            turno.tipoCobertura = cobertura.nivelCobertura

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
