import { DisponibilidadesService } from "../../services/disponibilidadesService.js"
import { DisponibilidadHoraria } from "../../models/DisponibilidadHoraria.js"
import { DisponibilidadNotFoundError, DisponibilidadDeMedicoNotFoundError, SuperposicionDeDisponibilidadesError } from "../../errors/disponibilidadesErrors.js"

jest.mock("../../repositories/disponibilidadesRepository.js")

describe("DisponibilidadesService", () => {

    let disponibilidadesService
    let mockDisponibilidadesRepository
    let mockDisponibilidadesValidator
    let mockTurnosService
    let mockMedicosRepository

    beforeEach(() => {
        jest.clearAllMocks()

        mockDisponibilidadesRepository = {
            obtenerDisponibilidades: jest.fn(),
            obtenerDisponibilidadesPorMedicoId: jest.fn(),
            obtenerDisponibilidadPorId: jest.fn(),
            crearDisponibilidad: jest.fn(),
            modificarDisponibilidad: jest.fn(),
            eliminarDisponibilidadSoft: jest.fn(),
            instance: jest.fn()
        }

        mockDisponibilidadesValidator = {
            hora: jest.fn(),
            diaDeSemana: jest.fn(),
            superposicion: jest.fn().mockResolvedValue(),
            sedes: jest.fn().mockResolvedValue()
        }

        mockTurnosService = {
            generarTurnos: jest.fn().mockResolvedValue(),
            eliminarTurnosDisponibilidadModificada: jest.fn().mockResolvedValue([])
        }

        mockDisponibilidadesRepository.instance.mockReturnValue(mockDisponibilidadesRepository)

        mockMedicosRepository = {
            agregarDisponibilidad: jest.fn().mockResolvedValue(),
            eliminarDisponibilidad: jest.fn().mockResolvedValue()
        }

        disponibilidadesService = new DisponibilidadesService({
            disponibilidadesRepository: mockDisponibilidadesRepository,
            disponibilidadesValidator: mockDisponibilidadesValidator,
            turnosService: mockTurnosService,
            medicosRepository: mockMedicosRepository
        })
    })

    const disponibilidad1 = new DisponibilidadHoraria({
        id: 1,
        medicoId: 10,
        diaSemana: "LUNES",
        horaDesde: "10:00",
        horaHasta: "12:00",
        sede: "6a03dd7f83c9ae0d26bd8d11"
    })
    const disponibilidad2 = new DisponibilidadHoraria({
        id: 2,
        medicoId: 20,
        diaSemana: "MARTES",
        horaDesde: "19:00",
        horaHasta: "23:00",
        sede: "6a03dd7f83c9ae0d26bd8d11"
    })

    const disponibilidad3 = new DisponibilidadHoraria({
        id: 1,
        medicoId: 10,
        diaSemana: "MARTES",
        horaDesde: "10:00",
        horaHasta: "12:00",
        sede: "6a03dd7f83c9ae0d26bd8d11"
    })

    const disponibilidades = [disponibilidad1, disponibilidad2]


    it("Devuelve todas las disponibilidades", async () => {
        mockDisponibilidadesRepository.obtenerDisponibilidades.mockResolvedValue(disponibilidades)

        return disponibilidadesService.obtenerDisponibilidades().then(result => {
            expect(mockDisponibilidadesRepository.obtenerDisponibilidades).toHaveBeenCalledTimes(1);
            expect(result).toEqual(disponibilidades)
        })
    })


    it("Devuelve disponibilidades por medico", async () => {
        mockDisponibilidadesRepository.obtenerDisponibilidadesPorMedicoId.mockResolvedValue([disponibilidad1])

        return disponibilidadesService.obtenerDisponibilidadesPorMedicoId(10).then(result => {
            expect(mockDisponibilidadesRepository.obtenerDisponibilidadesPorMedicoId).toHaveBeenCalledTimes(1);
            expect(result).toEqual([disponibilidad1])
        })
    })

    it("Falla si el medico no tiene disponibilidades", async () => {
        mockDisponibilidadesRepository.obtenerDisponibilidadesPorMedicoId.mockResolvedValue([])

        return disponibilidadesService.obtenerDisponibilidadesPorMedicoId(11).catch(error => {
            expect(error).toBeInstanceOf(DisponibilidadDeMedicoNotFoundError)
        })
    })


    it("Devuelve disponibilidad por id", async () => {
        mockDisponibilidadesRepository.obtenerDisponibilidadPorId.mockResolvedValue(disponibilidad1)

        return disponibilidadesService.obtenerDisponibilidadPorId(1).then(result => {
            expect(mockDisponibilidadesRepository.obtenerDisponibilidadPorId).toHaveBeenCalledTimes(1);
            expect(result).toEqual(disponibilidad1)
        })
    })

    it("Falla si no existe disponibilidad a obtener", async () => {
        mockDisponibilidadesRepository.obtenerDisponibilidadPorId.mockResolvedValue(null)

        return disponibilidadesService.obtenerDisponibilidadPorId(99).catch(error => {
            expect(error).toBeInstanceOf(DisponibilidadNotFoundError)
        })
    })


    it("Crea disponibilidad correctamente", async () => {
        mockDisponibilidadesRepository.crearDisponibilidad.mockResolvedValue(disponibilidad2)

        return disponibilidadesService.crearDisponibilidad(disponibilidad2).then(result => {
            expect(mockDisponibilidadesRepository.crearDisponibilidad).toHaveBeenCalledTimes(1);
            expect(result).toEqual(disponibilidad2)
        })
    })

    it("Falla si hay superposicion de horarios", async () => {
        mockDisponibilidadesValidator.superposicion.mockRejectedValue(new SuperposicionDeDisponibilidadesError(disponibilidad1))

        return disponibilidadesService.crearDisponibilidad(disponibilidad1).catch(error => {
            expect(error).toBeInstanceOf(SuperposicionDeDisponibilidadesError)
        })
    })

    it("Falla si la sede no es valida para el medico", async () => {
        mockDisponibilidadesValidator.sedes.mockRejectedValue(new Error("El médico no trabaja en esa sede"))

        return disponibilidadesService.crearDisponibilidad(disponibilidad1).catch(error => {
            expect(error).toBeInstanceOf(Error)
        })
    })

    it("Modifica disponibilidad correctamente", async () => {
        mockDisponibilidadesRepository.modificarDisponibilidad.mockResolvedValue(disponibilidad3)

        return disponibilidadesService.modificarDisponibilidad(1, { diaSemana: "MARTES" }).then(result => {
            expect(mockDisponibilidadesRepository.modificarDisponibilidad).toHaveBeenCalledTimes(1);
            expect(result).toEqual(disponibilidad3)
        })
    })

    it("Falla si no existe la disponibilidad a modificar", async () => {
        mockDisponibilidadesRepository.modificarDisponibilidad.mockResolvedValue(null);

        return disponibilidadesService.modificarDisponibilidad(5, {}).catch(error => {
            expect(error).toBeInstanceOf(DisponibilidadNotFoundError)
        })
    })


    it("Elimina disponibilidad correctamente", async () => {
        mockDisponibilidadesRepository.eliminarDisponibilidadSoft.mockResolvedValue(disponibilidad2)

        return disponibilidadesService.eliminarDisponibilidad(1).then(result => {
            expect(result).toEqual(disponibilidad2)
        })
    })

    it("Falla si no existe la disponibilidad a eliminar", async () => {
        mockDisponibilidadesRepository.eliminarDisponibilidadSoft.mockResolvedValue(null)

        return disponibilidadesService.eliminarDisponibilidad(5).catch(error => {
            expect(error).toBeInstanceOf(DisponibilidadNotFoundError)
        })
    })
})