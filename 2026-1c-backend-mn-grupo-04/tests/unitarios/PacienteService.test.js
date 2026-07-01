import { PacientesService } from "../../services/pacientesService.js"
import { PacienteNotFoundError, DniDuplicadoError } from "../../errors/pacientesErrors.js"
import { UsuarioInexistenteError } from "../../errors/usuariosErrors.js"

jest.mock("../../repositories/pacientesRepository.js")

describe("PacientesService", () => {

    let pacientesService
    let mockPacientesRepository
    let mockPacientesValidator
    let mockUsuariosValidator

    beforeEach(() => {
        jest.clearAllMocks()

        mockPacientesRepository = {
            obtenerPacientes: jest.fn(),
            obtenerPacientePorId: jest.fn(),
            crearPaciente: jest.fn(),
            modificarPaciente: jest.fn(),
            eliminarPacienteSoft: jest.fn(),
            instance: jest.fn()
        }

        mockPacientesValidator = {
            dniValido: jest.fn(),
            dniUnico: jest.fn().mockResolvedValue(),
            planValido: jest.fn().mockResolvedValue()
        }

        mockUsuariosValidator = {
            usuarioValido: jest.fn().mockResolvedValue()
        }

        mockPacientesRepository.instance.mockReturnValue(mockPacientesRepository)

        pacientesService = new PacientesService({
            pacientesRepository: mockPacientesRepository,
            pacientesValidator: mockPacientesValidator,
            usuariosValidator: mockUsuariosValidator
        })
    })

    const paciente1 = { _id: "pac1", nombre: "Juan Pérez", usuario: "juanp", dni: "12345678", plan: "plan1" }
    const paciente2 = { _id: "pac2", nombre: "María García", usuario: "mariag", dni: "87654321", plan: "plan2" }


    describe("obtenerPacientes", () => {

        it("Devuelve todos los pacientes", async () => {
            mockPacientesRepository.obtenerPacientes.mockResolvedValue([paciente1, paciente2])

            return pacientesService.obtenerPacientes().then(result => {
                expect(mockPacientesRepository.obtenerPacientes).toHaveBeenCalledTimes(1)
                expect(result).toHaveLength(2)
            })
        })
    })


    describe("obtenerPacientePorId", () => {

        it("Devuelve un paciente por id", async () => {
            mockPacientesRepository.obtenerPacientePorId.mockResolvedValue(paciente1)

            return pacientesService.obtenerPacientePorId("pac1").then(result => {
                expect(mockPacientesRepository.obtenerPacientePorId).toHaveBeenCalledTimes(1)
                expect(result).toEqual(expect.objectContaining({ nombre: paciente1.nombre }))
            })
        })

        it("Falla si el paciente no existe", async () => {
            mockPacientesRepository.obtenerPacientePorId.mockResolvedValue(null)

            return pacientesService.obtenerPacientePorId("999").catch(error => {
                expect(error).toBeInstanceOf(PacienteNotFoundError)
            })
        })
    })


    describe("crearPaciente", () => {

        it("Crea un paciente correctamente", async () => {
            mockPacientesRepository.crearPaciente.mockResolvedValue(paciente1)

            return pacientesService.crearPaciente(paciente1).then(result => {
                expect(mockPacientesRepository.crearPaciente).toHaveBeenCalledTimes(1)
                expect(result).toEqual(expect.objectContaining({ nombre: paciente1.nombre }))
            })
        })

        it("Falla si el dni es invalido", async () => {
            mockPacientesValidator.dniValido.mockImplementation(() => { throw new Error("DniInvalidoError") })

            expect(() => pacientesService.crearPaciente({ dni: "123" })).toThrow()
        })

        it("Falla si el usuario no existe", async () => {
            mockUsuariosValidator.usuarioValido.mockRejectedValue(new UsuarioInexistenteError())

            return pacientesService.crearPaciente(paciente1).catch(error => {
                expect(error).toBeInstanceOf(UsuarioInexistenteError)
            })
        })

        it("Falla si el DNI ya existe", async () => {
            mockPacientesValidator.dniUnico.mockRejectedValue(new DniDuplicadoError("12345678"))

            return pacientesService.crearPaciente(paciente1).catch(error => {
                expect(error).toBeInstanceOf(DniDuplicadoError)
            })
        })
    })


    describe("modificarPaciente", () => {

        it("Modifica un paciente correctamente", async () => {
            mockPacientesRepository.modificarPaciente.mockResolvedValue(paciente2)

            return pacientesService.modificarPaciente("pac1", { nombre: "María García" }).then(result => {
                expect(mockPacientesRepository.modificarPaciente).toHaveBeenCalledTimes(1)
                expect(result).toEqual(expect.objectContaining({ nombre: paciente2.nombre }))
            })
        })

        it("Falla si el paciente no existe", async () => {
            mockPacientesRepository.modificarPaciente.mockResolvedValue(null)

            return pacientesService.modificarPaciente("999", { nombre: "Nadie" }).catch(error => {
                expect(error).toBeInstanceOf(PacienteNotFoundError)
            })
        })

        it("Falla si el usuario no existe", async () => {
            mockUsuariosValidator.usuarioValido.mockRejectedValue(new UsuarioInexistenteError())

            return pacientesService.modificarPaciente("pac1", { usuario: "noexiste" }).catch(error => {
                expect(error).toBeInstanceOf(UsuarioInexistenteError)
            })
        })

        it("Falla si el DNI ya existe", async () => {
            mockPacientesValidator.dniUnico.mockRejectedValue(new DniDuplicadoError("12345678"))

            return pacientesService.modificarPaciente("pac1", { dni: "12345678" }).catch(error => {
                expect(error).toBeInstanceOf(DniDuplicadoError)
            })
        })
    })


    describe("eliminarPaciente", () => {

        it("Elimina un paciente correctamente", async () => {
            mockPacientesRepository.eliminarPacienteSoft.mockResolvedValue(paciente1)

            return pacientesService.eliminarPaciente("pac1").then(result => {
                expect(mockPacientesRepository.eliminarPacienteSoft).toHaveBeenCalledTimes(1)
                expect(result).toEqual(expect.objectContaining({ nombre: paciente1.nombre }))
            })
        })

        it("Falla si el paciente no existe", async () => {
            mockPacientesRepository.eliminarPacienteSoft.mockResolvedValue(null)

            return pacientesService.eliminarPaciente("999").catch(error => {
                expect(error).toBeInstanceOf(PacienteNotFoundError)
            })
        })
    })


    describe("obtenerPlanDePaciente", () => {

        it("Devuelve el plan de un paciente", async () => {
            mockPacientesRepository.obtenerPacientePorId.mockResolvedValue(paciente1)

            return pacientesService.obtenerPlanDePaciente("pac1").then(result => {
                expect(mockPacientesRepository.obtenerPacientePorId).toHaveBeenCalledTimes(1)
                expect(result).toEqual(paciente1.planId)
            })
        })

        it("Falla si el paciente no existe", async () => {
            mockPacientesRepository.obtenerPacientePorId.mockResolvedValue(null)

            return pacientesService.obtenerPlanDePaciente("999").catch(error => {
                expect(error).toBeInstanceOf(PacienteNotFoundError)
            })
        })
    })
})