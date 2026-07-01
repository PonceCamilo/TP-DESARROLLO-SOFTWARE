import { ServiciosService } from "../../services/serviciosService.js"
import { MedicoNotFoundError } from "../../errors/medicosErrors.js"
import { EspecialidadNotFoundError, PracticaNotFoundError } from "../../errors/serviciosErrors.js"

jest.mock("../../repositories/medicosRepository.js")

describe("ServiciosService", () => {

    let serviciosService
    let mockMedicosRepository
    let mockServiciosValidator
    let mockEspecialidadesRepository
    let mockPracticasRepository

    beforeEach(() => {
        jest.clearAllMocks()

        mockMedicosRepository = {
            obtenerMedicoPorId: jest.fn(),
            agregarEspecialidad: jest.fn(),
            eliminarEspecialidadDeMedico: jest.fn(),
            agregarPractica: jest.fn(),
            eliminarPracticaDeMedico: jest.fn(),
            instance: jest.fn()
        }

        mockServiciosValidator = {
            camposEspecialidad: jest.fn(),
            camposPractica: jest.fn(),
            practicaExistente: jest.fn().mockResolvedValue(),
            especialidadExistente: jest.fn().mockResolvedValue()
        }

        mockEspecialidadesRepository = {
            crearEspecialidad: jest.fn(),
            obtenerEspecialidades: jest.fn(),
            modificarEspecialidad: jest.fn(),
            eliminarEspecialidadSoft: jest.fn(),
            obtenerEspecialidadPorId: jest.fn(),
        }

        mockPracticasRepository = {
            crearPractica: jest.fn(),
            modificarPractica: jest.fn(),
            eliminarPracticaSoft: jest.fn(),
        }

        mockMedicosRepository.instance.mockReturnValue(mockMedicosRepository)

        serviciosService = new ServiciosService({
            medicosRepository: mockMedicosRepository,
            serviciosValidator: mockServiciosValidator,
            especialidadesRepository: mockEspecialidadesRepository,
            practicasRepository: mockPracticasRepository
        })
    })

    const especialidad1 = { _id: "esp1", nombre: "Cardiología" }
    const especialidad2 = { _id: "esp2", nombre: "Neurología" }

    const practica1 = { _id: "pra1", nombre: "Electrocardiograma", tipo: "diagnóstico", duracion: 30, costo: 5000 }
    const practica2 = { _id: "pra2", nombre: "Resonancia", tipo: "diagnóstico", duracion: 60, costo: 10000 }

    // factory para crear medicoMock con .id() configurable
    const crearMedicoMock = ({ especialidad = null, practica = null } = {}) => ({
        _id: "med1",
        nombre: "Gregory House",
        especialidades: { id: () => especialidad },
        practicas: { id: () => practica }
    })


    describe("crearEspecialidad", () => {

        it("Crea una especialidad correctamente", async () => {
            mockEspecialidadesRepository.crearEspecialidad.mockResolvedValue(especialidad1)

            return serviciosService.crearEspecialidad({ nombre: "Cardiología" }).then(result => {
                expect(mockEspecialidadesRepository.crearEspecialidad).toHaveBeenCalledTimes(1)
                expect(result).toEqual(expect.objectContaining({ nombre: especialidad1.nombre }))
            })
        })
    })


    describe("agregarEspecialidad", () => {

        it("Agrega una especialidad existente a un medico correctamente", async () => {
            mockMedicosRepository.obtenerMedicoPorId.mockResolvedValue(crearMedicoMock())
            mockMedicosRepository.agregarEspecialidad.mockResolvedValue({
                especialidades: { at: () => especialidad1 }
            })

            return serviciosService.agregarEspecialidad("med1", { id: "esp1" }).then(result => {
                expect(mockMedicosRepository.agregarEspecialidad).toHaveBeenCalledTimes(1)
                expect(result).toEqual(especialidad1)
            })
        })

        it("Falla si el medico no existe", async () => {
            mockMedicosRepository.obtenerMedicoPorId.mockResolvedValue(null)

            return serviciosService.agregarEspecialidad("999", { id: "esp1" }).catch(error => {
                expect(error).toBeInstanceOf(MedicoNotFoundError)
            })
        })

        it("Falla si la especialidad no existe", async () => {
            mockServiciosValidator.especialidadExistente.mockRejectedValue(new EspecialidadNotFoundError("999"))

            return serviciosService.agregarEspecialidad("med1", { id: "999" }).catch(error => {
                expect(error).toBeInstanceOf(EspecialidadNotFoundError)
            })
        })
    })


    describe("modificarEspecialidad", () => {

        it("Modifica una especialidad correctamente", async () => {
            mockEspecialidadesRepository.modificarEspecialidad.mockResolvedValue(especialidad2)

            return serviciosService.modificarEspecialidad("esp1", { nombre: "Neurología" }).then(result => {
                expect(mockEspecialidadesRepository.modificarEspecialidad).toHaveBeenCalledTimes(1)
                expect(result).toEqual(expect.objectContaining({ nombre: especialidad2.nombre }))
            })
        })

        it("Falla si la especialidad no existe", async () => {
            mockServiciosValidator.especialidadExistente.mockRejectedValue(new EspecialidadNotFoundError("999"))

            return serviciosService.modificarEspecialidad("999", { nombre: "Neurología" }).catch(error => {
                expect(error).toBeInstanceOf(EspecialidadNotFoundError)
            })
        })
    })


    describe("eliminarEspecialidad", () => {

        it("Elimina una especialidad correctamente", async () => {
            mockEspecialidadesRepository.eliminarEspecialidadSoft.mockResolvedValue(especialidad1)

            return serviciosService.eliminarEspecialidad("esp1").then(result => {
                expect(mockEspecialidadesRepository.eliminarEspecialidadSoft).toHaveBeenCalledTimes(1)
                expect(result).toEqual(expect.objectContaining({ nombre: especialidad1.nombre }))
            })
        })
    })


    describe("eliminarEspecialidadDeMedico", () => {

        it("Elimina una especialidad de un medico correctamente", async () => {
            mockMedicosRepository.obtenerMedicoPorId.mockResolvedValue(crearMedicoMock())
            mockMedicosRepository.eliminarEspecialidadDeMedico.mockResolvedValue(especialidad1)

            return serviciosService.eliminarEspecialidadDeMedico("med1", "esp1").then(result => {
                expect(mockMedicosRepository.eliminarEspecialidadDeMedico).toHaveBeenCalledTimes(1)
                expect(result).toEqual(expect.objectContaining({ nombre: especialidad1.nombre }))
            })
        })

        it("Falla si el medico no existe", async () => {
            mockMedicosRepository.obtenerMedicoPorId.mockResolvedValue(null)

            return serviciosService.eliminarEspecialidadDeMedico("999", "esp1").catch(error => {
                expect(error).toBeInstanceOf(MedicoNotFoundError)
            })
        })

        it("Falla si la especialidad no existe", async () => {
            mockMedicosRepository.obtenerMedicoPorId.mockResolvedValue(crearMedicoMock())
            mockServiciosValidator.especialidadExistente.mockRejectedValue(new EspecialidadNotFoundError("999"))

            return serviciosService.eliminarEspecialidadDeMedico("med1", "999").catch(error => {
                expect(error).toBeInstanceOf(EspecialidadNotFoundError)
            })
        })
    })


    describe("crearPractica", () => {

        it("Crea una practica correctamente", async () => {
            mockPracticasRepository.crearPractica.mockResolvedValue(practica1)

            return serviciosService.crearPractica(practica1).then(result => {
                expect(mockPracticasRepository.crearPractica).toHaveBeenCalledTimes(1)
                expect(result).toEqual(expect.objectContaining({ nombre: practica1.nombre }))
            })
        })
    })


    describe("agregarPractica", () => {

        it("Agrega una practica a un medico correctamente", async () => {
            mockMedicosRepository.obtenerMedicoPorId.mockResolvedValue(crearMedicoMock())
            mockMedicosRepository.agregarPractica.mockResolvedValue({
                practicas: { at: () => practica1 }
            })

            return serviciosService.agregarPractica("med1", { id: "pra1" }).then(result => {
                expect(mockMedicosRepository.agregarPractica).toHaveBeenCalledTimes(1)
                expect(result).toEqual(practica1)
            })
        })

        it("Falla si el medico no existe", async () => {
            mockMedicosRepository.obtenerMedicoPorId.mockResolvedValue(null)

            return serviciosService.agregarPractica("999", { id: "pra1" }).catch(error => {
                expect(error).toBeInstanceOf(MedicoNotFoundError)
            })
        })

        it("Falla si la practica no existe", async () => {
            mockServiciosValidator.practicaExistente.mockRejectedValue(new PracticaNotFoundError("999"))

            return serviciosService.agregarPractica("med1", { id: "999" }).catch(error => {
                expect(error).toBeInstanceOf(PracticaNotFoundError)
            })
        })
    })


    describe("modificarPractica", () => {

        it("Modifica una practica correctamente", async () => {
            mockPracticasRepository.modificarPractica.mockResolvedValue(practica2)

            return serviciosService.modificarPractica("pra1", { costo: 10000 }).then(result => {
                expect(mockPracticasRepository.modificarPractica).toHaveBeenCalledTimes(1)
                expect(result).toEqual(expect.objectContaining({ nombre: practica2.nombre }))
            })
        })

        it("Falla si la practica no existe", async () => {
            mockServiciosValidator.practicaExistente.mockRejectedValue(new PracticaNotFoundError("999"))

            return serviciosService.modificarPractica("999", { costo: 10000 }).catch(error => {
                expect(error).toBeInstanceOf(PracticaNotFoundError)
            })
        })
    })


    describe("eliminarPractica", () => {

        it("Elimina una practica correctamente", async () => {
            mockPracticasRepository.eliminarPracticaSoft.mockResolvedValue(practica1)

            return serviciosService.eliminarPractica("pra1").then(result => {
                expect(mockPracticasRepository.eliminarPracticaSoft).toHaveBeenCalledTimes(1)
                expect(result).toEqual(expect.objectContaining({ nombre: practica1.nombre }))
            })
        })
    })

    describe("eliminarPracticaDeMedico", () => {

        it("Elimina una practica de un medico correctamente", async () => {
            mockMedicosRepository.obtenerMedicoPorId.mockResolvedValue(crearMedicoMock())
            mockMedicosRepository.eliminarPracticaDeMedico.mockResolvedValue(practica1)

            return serviciosService.eliminarPracticaDeMedico("med1", "pra1").then(result => {
                expect(mockMedicosRepository.eliminarPracticaDeMedico).toHaveBeenCalledTimes(1)
                expect(result).toEqual(expect.objectContaining({ nombre: practica1.nombre }))
            })
        })

        it("Falla si el medico no existe", async () => {
            mockMedicosRepository.obtenerMedicoPorId.mockResolvedValue(null)

            return serviciosService.eliminarPracticaDeMedico("999", "pra1").catch(error => {
                expect(error).toBeInstanceOf(MedicoNotFoundError)
            })
        })

        it("Falla si la practica no existe", async () => {
            mockMedicosRepository.obtenerMedicoPorId.mockResolvedValue(crearMedicoMock())
            mockServiciosValidator.practicaExistente.mockRejectedValue(new PracticaNotFoundError("999"))

            return serviciosService.eliminarPracticaDeMedico("med1", "999").catch(error => {
                expect(error).toBeInstanceOf(PracticaNotFoundError)
            })
        })
    })
})