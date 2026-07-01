import { NotificacionesService } from "../../services/notificacionesService.js"
import { NotificacionNotFoundError } from "../../errors/notificacionesErrors.js"

jest.mock("../../repositories/usuariosRepository.js")

describe("NotificacionesService", () => {

    let notificacionesService
    let mockUsuariosRepository

    beforeEach(() => {
        jest.clearAllMocks()

        mockUsuariosRepository = {
            obtenerNotificacionesLeidas: jest.fn(),
            obtenerNotificacionesNoLeidas: jest.fn(),
            marcarComoLeida: jest.fn(),
            crearNotificacion: jest.fn(),
            instance: jest.fn()
        }

        mockUsuariosRepository.instance.mockReturnValue(mockUsuariosRepository)

        notificacionesService = new NotificacionesService({
            usuariosRepository: mockUsuariosRepository
        })
    })

    const notificacion1 = {
        _id: 1,
        destinatario: "juan",
        remitente: "medico1",
        mensaje: "hola",
        leida: true
    }

    const notificacion2 = {
        _id: 2,
        destinatario: "juan",
        remitente: "medico2",
        mensaje: "turno",
        leida: false
    }


    it("Devuelve notificaciones leídas", () => {
        mockUsuariosRepository.obtenerNotificacionesLeidas
            .mockResolvedValue([notificacion1])

        return notificacionesService
            .obtenerNotificacionesLeidas("juan")
            .then(result => {

                expect(mockUsuariosRepository.obtenerNotificacionesLeidas)
                    .toHaveBeenCalledTimes(1)

                expect(result).toEqual([
                    {
                        id: 1,
                        destinatario: "juan",
                        remitente: "medico1",
                        mensaje: "hola",
                        leida: true
                    }
                ])
            })
    })


    it("Devuelve notificaciones no leídas", () => {
        mockUsuariosRepository.obtenerNotificacionesNoLeidas
            .mockResolvedValue([notificacion2])

        return notificacionesService
            .obtenerNotificacionesNoLeidas("juan")
            .then(result => {

                expect(mockUsuariosRepository.obtenerNotificacionesNoLeidas)
                    .toHaveBeenCalledTimes(1)

                expect(result).toEqual([
                    {
                        id: 2,
                        destinatario: "juan",
                        remitente: "medico2",
                        mensaje: "turno",
                        leida: false
                    }
                ])
            })
    })


    it("Marca notificación como leída", () => {
        const notificacionLeida = {
            _id: 2,
            destinatario: "juan",
            remitente: "medico2",
            mensaje: "turno",
            leida: true
        }

        mockUsuariosRepository.marcarComoLeida
            .mockResolvedValue({
                notificaciones: [notificacionLeida]
            })

        return notificacionesService
            .marcarComoLeida(2)
            .then(result => {

                expect(mockUsuariosRepository.marcarComoLeida)
                    .toHaveBeenCalledTimes(1)

                expect(result).toEqual({
                    id: 2,
                    destinatario: "juan",
                    remitente: "medico2",
                    mensaje: "turno",
                    leida: true
                })
            })
    })


    it("Falla si no existe la notificación", () => {
        mockUsuariosRepository.marcarComoLeida
            .mockResolvedValue(null)

        return notificacionesService
            .marcarComoLeida(99)
            .catch(error => {
                expect(error).toBeInstanceOf(NotificacionNotFoundError)
            })
    })


    it("Crea notificación correctamente", () => {
        const notificacionCreada = {
            destinatario: "juan",
            notificaciones: [notificacion2]
        }

        mockUsuariosRepository.crearNotificacion
            .mockResolvedValue(notificacionCreada)

        return notificacionesService
            .crearNotificacion("medico1", "juan", "hola")
            .then(result => {

                expect(mockUsuariosRepository.crearNotificacion)
                    .toHaveBeenCalledTimes(1)

                expect(result).toEqual(notificacionCreada)
            })
    })


    it("Genera mensaje de cambio de turno con estado y sede", () => {
        const result = notificacionesService.generarMensajeCambioTurno({
            estado: "CONFIRMADO",
            sede: true
        })
        expect(result).toBe("Estimado paciente, el médico desea cambiar el estado del turno a CONFIRMADO, cambiar la sede")
    })


    it("Genera mensaje de cambio de turno solo con fechaHora", () => {
        const result = notificacionesService.generarMensajeCambioTurno({
            fechaHoraInicio: "2026-06-01T10:00:00"
        })
        expect(result).toBe("Estimado paciente, el médico desea cambiar la fecha y horario a 2026-06-01T10:00:00")
    })


    it("Genera mensaje de cancelación de turno", () => {
        const turno = {
            fechaHoraInicio: "2026-06-01T10:00:00",
            medico: {nombre: "House"},
            sede: {nombre: "Sede Centro"}
        }
        const result = notificacionesService.generarMensajeCancelado(turno, "Médico no disponible")
        expect(result).toBe("Se ha cancelado el turno del dia 2026-06-01T10:00:00, con el medico House, en la sede Sede Centro. Motivo de cancelacion: Médico no disponible")
    })
})