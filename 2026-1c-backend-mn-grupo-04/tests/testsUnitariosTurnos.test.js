import { TurnosService } from "../services/turnosService.js";
import { Turno } from "../models/turno.js"
import {TurnoNotFoundError} from "../errors/turnoErrors.js";
import {EstadoTurno} from "../enums/estadoTurno.js";

describe("TurnosService", () => {
    let turnosService;
    let mockTurnosRepository;

    beforeEach(() => {
        jest.clearAllMocks();

        mockTurnosRepository = {
            obtenerTurnos: jest.fn(),
            obtenerTurnoPorId: jest.fn(),
            reservarTurno: jest.fn(),
            modificarEstadoTurno: jest.fn(),
            crearNuevoTurno: jest.fn()
        };

        const mockTurnosValidator = {
            validarConflictoTurnos: jest.fn(),
            validarDisponibilidadTurno: jest.fn(),
            validarTurnoCancelable: jest.fn(),
            validarTurnoConfirmable: jest.fn(),
            validarTurnoRealizable: jest.fn()
        };

        turnosService = new TurnosService({
            turnosRepository: mockTurnosRepository,
            turnosValidator: mockTurnosValidator
        });
    });

    const turno1 = new Turno(
        1,                                     // idTurno
        { idMedico: 101, nombre: "Dra. Ana Gomez" },
    "2030-09-22T09:00:00",
        "Sede Centro",
        "Cardiologia",
        "Consulta cardiologica",
        EstadoTurno.DISPONIBLE,
        [EstadoTurno.DISPONIBLE],
        null,
        null
    );

    const turno2 = new Turno(
        2,                                     // idTurno
        { idMedico: 104, nombre: "Dr. Carlos Vega" },
    "2029-04-23T14:30:00",
        "Sede Norte",
        "Traumatologia",
        "Radiografia de rodilla",
        EstadoTurno.CONFIRMADO,
        [EstadoTurno.RESERVADO, EstadoTurno.CONFIRMADO],
        { idPaciente: 205, nombre: "Sofia Herrera", obraSocial: "OSDE" },
        22000                                     // costo
    );

    const turno3 = new Turno(
        3,                                     // idTurno
        { idMedico: 105, nombre: "Dra. Valeria Torres" },
    "2029-04-26T08:30:00",
        "Sede Sur",
        "Ginecologia",
        "Control ginecologico anual",
        EstadoTurno.RESERVADO,
        [EstadoTurno.RESERVADO],
        { idPaciente: 207, nombre: "Lucia Mendez", obraSocial: "Swiss Medical" },
        15000                                     // costo
    );

    const turnosAgendados = [turno1, turno2, turno3];

    describe('constructor', () => {
        it('Crea instancia de TurnosRepository', () => {
            expect(turnosService.turnosRepository).toBe(mockTurnosRepository);
        });
    });

    it('Crea un turno correctamente y devuelve el turno con el id asignado', () => {
        mockTurnosRepository.obtenerTurnos.mockResolvedValue([])
        mockTurnosRepository.crearNuevoTurno.mockResolvedValue(turno1)
        return turnosService.crearNuevoTurno(turno1).then(result => {
            expect(mockTurnosRepository.crearNuevoTurno).toHaveBeenCalledTimes(1);
            expect(result).toEqual(turno1)
        })
    });

    it('Falla si se intenta crear un turno en un horario no disponible', () => {
        mockTurnosRepository.obtenerTurnos.mockResolvedValue(turnosAgendados)

        return turnosService.crearNuevoTurno(turno1).catch(error => {
            expect(error).toBeInstanceOf(Error);
            expect(error.message).toEqual('El medico no tiene disponibilidad en esa fecha y hora.')
            expect(mockTurnosRepository.crearNuevoTurno).toHaveBeenCalledTimes(0);
        })
    })

    it('Devuelve el turno solicitado correctamente por id', () => {
        mockTurnosRepository.obtenerTurnoPorId.mockResolvedValue(turno2);

        return turnosService.obtenerTurnoPorId(2).then(result => {
            expect(mockTurnosRepository.obtenerTurnoPorId).toHaveBeenCalledTimes(1);
            expect(result).toEqual(turno2)
        })

    })

    it("Falla si no encuentra turno con el id solicitado", () => {
        mockTurnosRepository.obtenerTurnoPorId.mockResolvedValue(null);

        return turnosService.obtenerTurnoPorId(123).catch(error => {
            expect(error).toBeInstanceOf(TurnoNotFoundError);
        })
    })

    it("Cancela el turno correctamente por id", () => {
        mockTurnosRepository.obtenerTurnoPorId.mockResolvedValue(turno2);
        mockTurnosRepository.modificarEstadoTurno.mockResolvedValue(turno2);

        return turnosService.modificarEstadoTurno(2, {estado : EstadoTurno.CANCELADO}).then(result => {
            expect(result).toEqual(turno2)
        })
    })
})