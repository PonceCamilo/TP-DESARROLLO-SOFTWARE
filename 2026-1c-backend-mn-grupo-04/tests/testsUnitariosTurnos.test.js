import {Turno} from "../models/turno.js";
import {EstadoTurno} from "../enums/estadoTurno.js";
import {Medico} from "../models/medico.js";
import {Practica} from "../models/practica.js";
import {Especialidad} from "../models/especialidad.js";
import {Paciente} from "../models/paciente.js";
import {TurnosService} from "../services/turnosService.js";
import {Usuario} from "../models/usuario.js";
import {DisponibilidadHoraria} from "../models/DisponibilidadHoraria.js";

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
        new Medico(
            101,
            new Usuario(201, "ana.gomez", "hashed_pw"),
            "MP-12345",
            "Dra. Ana Gomez",
            [new Especialidad(1, "Cardiologia", 30, 18000)],
            new Practica(1, "Consulta cardiologica", "consulta", 30, 18000),
            ["Sede Centro"],
            [new DisponibilidadHoraria({ id: 1, medicoId: 101, diaSemana: "Lunes", horaDesde: "08:00", horaHasta: "13:00" })],
            7
        ),
        "2030-09-22T09:00:00",
        "Sede Centro"
    );

    const turno2 = new Turno(
        new Medico(
            104,
            new Usuario(204, "carlos.vega", "hashed_pw"),
            "MP-48921",
            "Dr. Carlos Vega",
            [new Especialidad(2, "Traumatologia", 40, 22000)],
            new Practica(2, "Radiografia de rodilla", "practica", 40, 22000),
            ["Sede Norte"],
            [new DisponibilidadHoraria({ id: 2, medicoId: 104, diaSemana: "Miercoles", horaDesde: "14:00", horaHasta: "19:00" })],
            7
        ),
        "2024-04-23T14:30:00",
        "Sede Norte"
    );
    turno2.estado = EstadoTurno.CONFIRMADO;
    turno2.historialEstados = [EstadoTurno.RESERVADO, EstadoTurno.CONFIRMADO];
    turno2.paciente = new Paciente(205, new Usuario(305, "sofia.herrera", "hashed_pw"), "32456789", "Sofia Herrera", "OSDE", "210");
    turno2.costo = 22000;

    const turno3 = new Turno(
        new Medico(
            105,
            new Usuario(205, "valeria.torres", "hashed_pw"),
            "MP-67304",
            "Dra. Valeria Torres",
            [new Especialidad(3, "Ginecologia", 30, 15000)],
            new Practica(3, "Control ginecologico anual", "consulta", 30, 15000),
            ["Sede Sur"],
            [new DisponibilidadHoraria({ id: 3, medicoId: 105, diaSemana: "Viernes", horaDesde: "08:00", horaHasta: "12:00" })],
            7
        ),
        "2029-04-26T08:30:00",
        "Sede Sur"
    );
    turno3.estado = EstadoTurno.RESERVADO;
    turno3.historialEstados = [EstadoTurno.RESERVADO];
    turno3.paciente = new Paciente(207, new Usuario(307, "lucia.mendez", "hashed_pw"), "40123456", "Lucia Mendez", "Swiss Medical", "SMG Gold");
    turno3.costo = 15000;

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

        return turnosService.crearNuevoTurno(turno2).catch(error => {
            expect(error).toBeInstanceOf(Error);
            expect(error.message).toEqual('El medico no tiene disponibilidad en esa fecha y hora.')
            expect(mockTurnosRepository.crearNuevoTurno).toHaveBeenCalledTimes(0);
        })
    })

    it('Devuelve el turno solicitado correctamente por id', () => {
        mockTurnosRepository.obtenerTurnoPorId.mockResolvedValue(turno2);

        return turnosService.obtenerTurnoPorId(2).then(result => {
            expect(mockTurnosRepository.obtenerTurnoPorId).toHaveBeenCalledTimes(1);
            expect(result).toEqual(1)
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

        return turnosService.modificarEstadoTurno(2, 'CANCELADO').then(result => {
            expect(result).toEqual(turno2)
        })
    })
})