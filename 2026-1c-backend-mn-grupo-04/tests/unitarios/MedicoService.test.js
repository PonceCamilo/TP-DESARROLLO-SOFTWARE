import { MedicosService } from "../../services/medicosService.js"
import { MedicoNotFoundError } from "../../errors/medicosErrors.js"
import { UsuarioInexistenteError } from "../../errors/usuariosErrors.js"

jest.mock("../../repositories/medicosRepository.js")

describe("MedicosService", () => {

    let medicosService
    let mockMedicosRepository
    let mockMedicosValidator
    let mockUsuariosValidator

    beforeEach(() => {
        jest.clearAllMocks()

        mockMedicosRepository = {
            obtenerMedicos: jest.fn(),
            obtenerMedicoPorId: jest.fn(),
            crearMedico: jest.fn(),
            modificarMedico: jest.fn(),
            eliminarMedicoSoft: jest.fn(),
            instance: jest.fn()
        }

        mockMedicosValidator = {
            matricula: jest.fn(),
            matriculaUnica: jest.fn().mockResolvedValue()
        }

        mockUsuariosValidator = {
            usuarioValido: jest.fn().mockResolvedValue()
        }

        mockMedicosRepository.instance.mockReturnValue(mockMedicosRepository)

        medicosService = new MedicosService({
            medicosRepository: mockMedicosRepository,
            medicosValidator: mockMedicosValidator,
            usuariosValidator: mockUsuariosValidator
        })
    })

    const medico1 = { _id: "med1", nombre: "Gregory House", usuario: "ghouse", matricula: "1234", especialidades: [], practicas: [], sedes: [], disponibilidades: [] }
    const medico2 = { _id: "med2", nombre: "Meredith Grey", usuario: "mgrey", matricula: "5678", especialidades: [], practicas: [], sedes: [], disponibilidades: [] }


    describe("obtenerMedicos", () => {

        it("Devuelve todos los medicos", async () => {
            mockMedicosRepository.obtenerMedicos.mockResolvedValue([medico1, medico2])

            return medicosService.obtenerMedicos().then(result => {
                expect(mockMedicosRepository.obtenerMedicos).toHaveBeenCalledTimes(1)
                expect(result).toHaveLength(2)
            })
        })
    })


    describe("obtenerMedicoPorId", () => {

        it("Devuelve un medico por id", async () => {
            mockMedicosRepository.obtenerMedicoPorId.mockResolvedValue(medico1)

            return medicosService.obtenerMedicoPorId("med1").then(result => {
                expect(mockMedicosRepository.obtenerMedicoPorId).toHaveBeenCalledTimes(1)
                expect(result).toEqual(expect.objectContaining({ nombre: medico1.nombre }))
            })
        })

        it("Falla si el medico no existe", async () => {
            mockMedicosRepository.obtenerMedicoPorId.mockResolvedValue(null)

            return medicosService.obtenerMedicoPorId("999").catch(error => {
                expect(error).toBeInstanceOf(MedicoNotFoundError)
            })
        })
    })


    describe("crearMedico", () => {

        it("Crea un medico correctamente", async () => {
            mockMedicosRepository.crearMedico.mockResolvedValue(medico1)

            return medicosService.crearMedico(medico1).then(result => {
                expect(mockMedicosRepository.crearMedico).toHaveBeenCalledTimes(1)
                expect(result).toEqual(expect.objectContaining({ nombre: medico1.nombre }))
            })
        })

        it("Falla si la matricula es invalida", async () => {
            mockMedicosValidator.matricula.mockImplementation(() => { throw new Error("MatriculaInvalidaError") })

            expect(() => medicosService.crearMedico({ matricula: "123" })).toThrow()
        })

        it("Falla si el usuario no existe", async () => {
            mockUsuariosValidator.usuarioValido.mockRejectedValue(new UsuarioInexistenteError())

            return medicosService.crearMedico(medico1).catch(error => {
                expect(error).toBeInstanceOf(UsuarioInexistenteError)
            })
        })
    })


    describe("modificarMedico", () => {

        it("Modifica un medico correctamente", async () => {
            mockMedicosRepository.modificarMedico.mockResolvedValue(medico2)

            return medicosService.modificarMedico("med1", { nombre: "Meredith Grey" }).then(result => {
                expect(mockMedicosRepository.modificarMedico).toHaveBeenCalledTimes(1)
                expect(result).toEqual(expect.objectContaining({ nombre: medico2.nombre }))
            })
        })

        it("Falla si el medico no existe", async () => {
            mockMedicosRepository.modificarMedico.mockResolvedValue(null)

            return medicosService.modificarMedico("999", { nombre: "Nadie" }).catch(error => {
                expect(error).toBeInstanceOf(MedicoNotFoundError)
            })
        })

        it("Falla si la matricula es invalida", async () => {
            mockMedicosValidator.matricula.mockImplementation(() => { throw new Error("MatriculaInvalidaError") })

            expect(() => medicosService.modificarMedico("med1", { matricula: "123" })).toThrow()
        })

        it("Falla si el usuario no existe", async () => {
            mockUsuariosValidator.usuarioValido.mockRejectedValue(new UsuarioInexistenteError())

            return medicosService.modificarMedico("med1", { usuario: "noexiste" }).catch(error => {
                expect(error).toBeInstanceOf(UsuarioInexistenteError)
            })
        })
    })


    describe("eliminarMedico", () => {

        it("Elimina un medico correctamente", async () => {
            mockMedicosRepository.eliminarMedicoSoft.mockResolvedValue(medico1)

            return medicosService.eliminarMedico("med1").then(result => {
                expect(mockMedicosRepository.eliminarMedicoSoft).toHaveBeenCalledTimes(1)
                expect(result).toEqual(expect.objectContaining({ nombre: medico1.nombre }))
            })
        })

        it("Falla si el medico no existe", async () => {
            mockMedicosRepository.eliminarMedicoSoft.mockResolvedValue(null)

            return medicosService.eliminarMedico("999").catch(error => {
                expect(error).toBeInstanceOf(MedicoNotFoundError)
            })
        })
    })
})