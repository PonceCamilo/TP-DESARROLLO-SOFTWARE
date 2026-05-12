import { ServiciosService } from "../services/serviciosService.js"
import { MedicoNotFoundError } from "../errors/medicosErrors.js"
import { EspecialidadNotFoundError, PracticaNotFoundError } from "../errors/serviciosErrors.js"

jest.mock("../repositories/medicosRepository.js")

describe("ServiciosService", () => {

    let serviciosService
    let mockMedicosRepository
    let mockServiciosValidator

    beforeEach(() => {
        jest.clearAllMocks()

        mockMedicosRepository = {
            obtenerMedicoPorId: jest.fn(),
            agregarEspecialidad: jest.fn(),
            modificarEspecialidad: jest.fn(),
            eliminarEspecialidad: jest.fn(),
            agregarPractica: jest.fn(),
            modificarPractica: jest.fn(),
            eliminarPractica: jest.fn(),
            instance: jest.fn()
        }

        mockServiciosValidator = {
            camposEspecialidad: jest.fn(),
            camposPractica: jest.fn()
        }

        mockMedicosRepository.instance.mockReturnValue(mockMedicosRepository)

        serviciosService = new ServiciosService({
            medicosRepository: mockMedicosRepository,
            serviciosValidator: mockServiciosValidator
        })
    })

    const medico = {
        _id: "med1",
        nombre: "Gregory House",
        especialidades: {
            id: jest.fn()
        },
        practicas: {
            id: jest.fn()
        }
    }

    const especialidad1 = { _id: "esp1", nombre: "Cardiología", duracion: 30, costo: 5000 }
    const especialidad2 = { _id: "esp2", nombre: "Neurología", duracion: 60, costo: 10000 }

    const practica1 = { _id: "pra1", nombre: "Electrocardiograma", tipo: "diagnóstico", duracion: 30, costo: 5000 }
    const practica2 = { _id: "pra2", nombre: "Resonancia", tipo: "diagnóstico", duracion: 60, costo: 10000 }


    describe("crearEspecialidad", () => {

        it("Crea una especialidad correctamente", async () => {
            mockMedicosRepository.obtenerMedicoPorId.mockResolvedValue(medico)
            mockMedicosRepository.agregarEspecialidad.mockResolvedValue({
                especialidades: { at: () => especialidad1 }
            })

            return serviciosService.crearEspecialidad("med1", { nombre: "Cardiología" }).then(result => {
                expect(mockMedicosRepository.agregarEspecialidad).toHaveBeenCalledTimes(1)
                expect(result).toEqual(especialidad1)
            })
        })

        it("Falla si el medico no existe", async () => {
            mockMedicosRepository.obtenerMedicoPorId.mockResolvedValue(null)

            return serviciosService.crearEspecialidad("999", { nombre: "Cardiología" }).catch(error => {
                expect(error).toBeInstanceOf(MedicoNotFoundError)
            })
        })
    })


    describe("modificarEspecialidad", () => {

        it("Modifica una especialidad correctamente", async () => {
            mockMedicosRepository.obtenerMedicoPorId.mockResolvedValue(medico)
            mockMedicosRepository.modificarEspecialidad.mockResolvedValue({
                especialidades: { id: () => especialidad2 }
            })

            return serviciosService.modificarEspecialidad("med1", "esp1", { nombre: "Neurología" }).then(result => {
                expect(mockMedicosRepository.modificarEspecialidad).toHaveBeenCalledTimes(1)
                expect(result).toEqual(especialidad2)
            })
        })

        it("Falla si el medico no existe", async () => {
            mockMedicosRepository.obtenerMedicoPorId.mockResolvedValue(null)

            return serviciosService.modificarEspecialidad("999", "esp1", { nombre: "Neurología" }).catch(error => {
                expect(error).toBeInstanceOf(MedicoNotFoundError)
            })
        })

        it("Falla si la especialidad no existe", async () => {
            mockMedicosRepository.obtenerMedicoPorId.mockResolvedValue(medico)
            mockMedicosRepository.modificarEspecialidad.mockResolvedValue(null)

            return serviciosService.modificarEspecialidad("med1", "999", { nombre: "Neurología" }).catch(error => {
                expect(error).toBeInstanceOf(EspecialidadNotFoundError)
            })
        })
    })


    describe("eliminarEspecialidad", () => {

        it("Elimina una especialidad correctamente", async () => {
            mockMedicosRepository.obtenerMedicoPorId.mockResolvedValue({
                ...medico,
                especialidades: { id: () => especialidad1 }
            })
            mockMedicosRepository.eliminarEspecialidad.mockResolvedValue({})

            return serviciosService.eliminarEspecialidad("med1", "esp1").then(result => {
                expect(mockMedicosRepository.eliminarEspecialidad).toHaveBeenCalledTimes(1)
                expect(result).toEqual(especialidad1)
            })
        })

        it("Falla si el medico no existe", async () => {
            mockMedicosRepository.obtenerMedicoPorId.mockResolvedValue(null)

            return serviciosService.eliminarEspecialidad("999", "esp1").catch(error => {
                expect(error).toBeInstanceOf(MedicoNotFoundError)
            })
        })

        it("Falla si la especialidad no existe", async () => {
            mockMedicosRepository.obtenerMedicoPorId.mockResolvedValue({
                ...medico,
                especialidades: { id: () => null }
            })

            return serviciosService.eliminarEspecialidad("med1", "999").catch(error => {
                expect(error).toBeInstanceOf(EspecialidadNotFoundError)
            })
        })
    })


    describe("crearPractica", () => {

        it("Crea una practica correctamente", async () => {
            mockMedicosRepository.obtenerMedicoPorId.mockResolvedValue(medico)
            mockMedicosRepository.agregarPractica.mockResolvedValue({
                practicas: { at: () => practica1 }
            })

            return serviciosService.crearPractica("med1", practica1).then(result => {
                expect(mockMedicosRepository.agregarPractica).toHaveBeenCalledTimes(1)
                expect(result).toEqual(practica1)
            })
        })

        it("Falla si el medico no existe", async () => {
            mockMedicosRepository.obtenerMedicoPorId.mockResolvedValue(null)

            return serviciosService.crearPractica("999", practica1).catch(error => {
                expect(error).toBeInstanceOf(MedicoNotFoundError)
            })
        })
    })


    describe("modificarPractica", () => {

        it("Modifica una practica correctamente", async () => {
            mockMedicosRepository.obtenerMedicoPorId.mockResolvedValue(medico)
            mockMedicosRepository.modificarPractica.mockResolvedValue({
                practicas: { id: () => practica2 }
            })

            return serviciosService.modificarPractica("med1", "pra1", { costo: 10000 }).then(result => {
                expect(mockMedicosRepository.modificarPractica).toHaveBeenCalledTimes(1)
                expect(result).toEqual(practica2)
            })
        })

        it("Falla si el medico no existe", async () => {
            mockMedicosRepository.obtenerMedicoPorId.mockResolvedValue(null)

            return serviciosService.modificarPractica("999", "pra1", { costo: 10000 }).catch(error => {
                expect(error).toBeInstanceOf(MedicoNotFoundError)
            })
        })

        it("Falla si la practica no existe", async () => {
            mockMedicosRepository.obtenerMedicoPorId.mockResolvedValue(medico)
            mockMedicosRepository.modificarPractica.mockResolvedValue(null)

            return serviciosService.modificarPractica("med1", "999", { costo: 10000 }).catch(error => {
                expect(error).toBeInstanceOf(PracticaNotFoundError)
            })
        })
    })


    describe("eliminarPractica", () => {

        it("Elimina una practica correctamente", async () => {
            mockMedicosRepository.obtenerMedicoPorId.mockResolvedValue({
                ...medico,
                practicas: { id: () => practica1 }
            })
            mockMedicosRepository.eliminarPractica.mockResolvedValue({})

            return serviciosService.eliminarPractica("med1", "pra1").then(result => {
                expect(mockMedicosRepository.eliminarPractica).toHaveBeenCalledTimes(1)
                expect(result).toEqual(practica1)
            })
        })

        it("Falla si el medico no existe", async () => {
            mockMedicosRepository.obtenerMedicoPorId.mockResolvedValue(null)

            return serviciosService.eliminarPractica("999", "pra1").catch(error => {
                expect(error).toBeInstanceOf(MedicoNotFoundError)
            })
        })

        it("Falla si la practica no existe", async () => {
            mockMedicosRepository.obtenerMedicoPorId.mockResolvedValue({
                ...medico,
                practicas: { id: () => null }
            })

            return serviciosService.eliminarPractica("med1", "999").catch(error => {
                expect(error).toBeInstanceOf(PracticaNotFoundError)
            })
        })
    })
})