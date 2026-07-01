import { PlanesService } from "../../services/planesService.js"
import { PlanNotFoundError, PlanCoberturaNotFoundError, PlanDuplicadaError, CoberturaDuplicadaError } from "../../errors/planesErrors.js"
import { PracticaNotFoundError } from "../../errors/serviciosErrors.js"

jest.mock("../../repositories/planesRepository.js")

describe("PlanesService", () => {

    let planesService
    let mockPlanesRepository
    let mockPlanesValidator
    let mockServiciosValidator

    beforeEach(() => {
        jest.clearAllMocks()

        mockPlanesRepository = {
            obtenerPlanes: jest.fn(),
            obtenerPlanPorId: jest.fn(),
            crearPlan: jest.fn(),
            modificarPlan: jest.fn(),
            eliminarPlanSoft: jest.fn(),
            crearCobertura: jest.fn(),
            eliminarCobertura: jest.fn(),
            modificarCobertura: jest.fn(),
            instance: jest.fn()
        }

        mockPlanesValidator = {
            nombreUnico: jest.fn().mockResolvedValue(),
            coberturaIdUnico: jest.fn().mockResolvedValue()
        }

        mockServiciosValidator = {
            practicaExistente: jest.fn().mockResolvedValue()
        }

        mockPlanesRepository.instance.mockReturnValue(mockPlanesRepository)

        planesService = new PlanesService({
            planesRepository: mockPlanesRepository,
            planesValidator: mockPlanesValidator,
            serviciosValidator: mockServiciosValidator
        })
    })

    const plan1 = { _id: "plan1", nombre: "Plan Basic", obraSocial: "os1", coberturasServicios: [] }
    const plan2 = { _id: "plan2", nombre: "Plan Premium", obraSocial: "os1", coberturasServicios: [] }
    const planConCobertura = { _id: "plan1", nombre: "Plan Basic", obraSocial: "os1", coberturasServicios: [{ servicioId: "pra1", nivelCobertura: "TOTAL" }] }


    describe("obtenerPlanes", () => {

        it("Devuelve todos los planes", async () => {
            mockPlanesRepository.obtenerPlanes.mockResolvedValue([plan1, plan2])

            return planesService.obtenerPlanes().then(result => {
                expect(mockPlanesRepository.obtenerPlanes).toHaveBeenCalledTimes(1)
                expect(result).toHaveLength(2)
            })
        })
    })


    describe("obtenerPlanPorId", () => {

        it("Devuelve un plan por id", async () => {
            mockPlanesRepository.obtenerPlanPorId.mockResolvedValue(plan1)

            return planesService.obtenerPlanPorId("plan1").then(result => {
                expect(mockPlanesRepository.obtenerPlanPorId).toHaveBeenCalledTimes(1)
                expect(result).toEqual(expect.objectContaining({ nombre: plan1.nombre }))
            })
        })

        it("Falla si el plan no existe", async () => {
            mockPlanesRepository.obtenerPlanPorId.mockResolvedValue(null)

            return planesService.obtenerPlanPorId("999").catch(error => {
                expect(error).toBeInstanceOf(PlanNotFoundError)
            })
        })
    })


    describe("crearPlan", () => {

        it("Crea un plan correctamente", async () => {
            mockPlanesRepository.crearPlan.mockResolvedValue(plan1)

            return planesService.crearPlan({ nombre: "Plan Basic", obraSocial: "os1" }).then(result => {
                expect(mockPlanesRepository.crearPlan).toHaveBeenCalledTimes(1)
                expect(result).toEqual(expect.objectContaining({ nombre: plan1.nombre }))
            })
        })

        it("Falla si el nombre ya existe", async () => {
            mockPlanesValidator.nombreUnico.mockRejectedValue(new PlanDuplicadaError("Plan Basic"))

            return planesService.crearPlan({ nombre: "Plan Basic" }).catch(error => {
                expect(error).toBeInstanceOf(PlanDuplicadaError)
            })
        })
    })


    describe("modificarPlan", () => {

        it("Modifica un plan correctamente", async () => {
            mockPlanesRepository.modificarPlan.mockResolvedValue(plan2)

            return planesService.modificarPlan("plan1", { nombre: "Plan Premium" }).then(result => {
                expect(mockPlanesRepository.modificarPlan).toHaveBeenCalledTimes(1)
                expect(result).toEqual(expect.objectContaining({ nombre: plan2.nombre }))
            })
        })

        it("Falla si el plan no existe", async () => {
            mockPlanesRepository.modificarPlan.mockResolvedValue(null)

            return planesService.modificarPlan("999", { nombre: "Plan Premium" }).catch(error => {
                expect(error).toBeInstanceOf(PlanNotFoundError)
            })
        })

        it("Falla si el nombre ya existe", async () => {
            mockPlanesValidator.nombreUnico.mockRejectedValue(new PlanDuplicadaError("Plan Premium"))

            return planesService.modificarPlan("plan1", { nombre: "Plan Premium" }).catch(error => {
                expect(error).toBeInstanceOf(PlanDuplicadaError)
            })
        })
    })


    describe("eliminarPlan", () => {

        it("Elimina un plan correctamente", async () => {
            mockPlanesRepository.eliminarPlanSoft.mockResolvedValue(plan1)

            return planesService.eliminarPlan("plan1").then(result => {
                expect(mockPlanesRepository.eliminarPlanSoft).toHaveBeenCalledTimes(1)
                expect(result).toEqual(expect.objectContaining({ nombre: plan1.nombre }))
            })
        })

        it("Falla si el plan no existe", async () => {
            mockPlanesRepository.eliminarPlanSoft.mockResolvedValue(null)

            return planesService.eliminarPlan("999").catch(error => {
                expect(error).toBeInstanceOf(PlanNotFoundError)
            })
        })
    })


    describe("crearCobertura", () => {

        it("Crea una cobertura correctamente", async () => {
            mockPlanesRepository.crearCobertura.mockResolvedValue(planConCobertura)

            return planesService.crearCobertura("plan1", { servicioId: "pra1", nivelCobertura: "TOTAL" }).then(result => {
                expect(mockPlanesRepository.crearCobertura).toHaveBeenCalledTimes(1)
                expect(result).toEqual(expect.objectContaining({ nombre: planConCobertura.nombre }))
            })
        })

        it("Falla si el plan no existe", async () => {
            mockPlanesRepository.crearCobertura.mockResolvedValue(null)

            return planesService.crearCobertura("999", { servicioId: "pra1", nivelCobertura: "TOTAL" }).catch(error => {
                expect(error).toBeInstanceOf(PlanNotFoundError)
            })
        })

        it("Falla si la cobertura ya existe para ese plan", async () => {
            mockPlanesValidator.coberturaIdUnico.mockRejectedValue(new CoberturaDuplicadaError("pra1", "plan1"))

            return planesService.crearCobertura("plan1", { servicioId: "pra1", nivelCobertura: "TOTAL" }).catch(error => {
                expect(error).toBeInstanceOf(CoberturaDuplicadaError)
            })
        })
    })


    describe("eliminarCobertura", () => {

        it("Elimina una cobertura correctamente", async () => {
            mockPlanesRepository.eliminarCobertura.mockResolvedValue(plan1)

            return planesService.eliminarCobertura("plan1", "pra1").then(result => {
                expect(mockPlanesRepository.eliminarCobertura).toHaveBeenCalledTimes(1)
                expect(result).toEqual(expect.objectContaining({ nombre: plan1.nombre }))
            })
        })

        it("Falla si la practica no existe", async () => {
            mockServiciosValidator.practicaExistente.mockRejectedValue(new PracticaNotFoundError("999"))

            return planesService.eliminarCobertura("plan1", "999").catch(error => {
                expect(error).toBeInstanceOf(PracticaNotFoundError)
            })
        })

        it("Falla si el plan o cobertura no existe", async () => {
            mockPlanesRepository.eliminarCobertura.mockResolvedValue(null)

            return planesService.eliminarCobertura("999", "pra1").catch(error => {
                expect(error).toBeInstanceOf(PlanCoberturaNotFoundError)
            })
        })
    })


    describe("modificarCobertura", () => {

        it("Modifica una cobertura correctamente", async () => {
            mockPlanesRepository.modificarCobertura.mockResolvedValue(planConCobertura)

            return planesService.modificarCobertura("plan1", "pra1", { nivelCobertura: "TOTAL" }).then(result => {
                expect(mockPlanesRepository.modificarCobertura).toHaveBeenCalledTimes(1)
                expect(result).toEqual(expect.objectContaining({ nombre: planConCobertura.nombre }))
            })
        })

        it("Falla si el plan o cobertura no existe", async () => {
            mockPlanesRepository.modificarCobertura.mockResolvedValue(null)

            return planesService.modificarCobertura("999", "pra1", { nivelCobertura: "TOTAL" }).catch(error => {
                expect(error).toBeInstanceOf(PlanCoberturaNotFoundError)
            })
        })
    })
})