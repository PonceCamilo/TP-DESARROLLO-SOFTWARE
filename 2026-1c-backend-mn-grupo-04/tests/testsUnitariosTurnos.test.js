import {Turno} from "../models/turno.js";
import {EstadoTurno} from "../enums/estadoTurno.js";
import {Medico} from "../models/medico.js";
import {Practica} from "../models/practica.js";
import {Especialidad} from "../models/especialidad.js";
import {Paciente} from "../models/paciente.js";
import {TurnosService} from "../services/turnosService.js";
import {Usuario} from "../models/usuario.js";
import {DisponibilidadHoraria} from "../models/DisponibilidadHoraria.js";
import {TurnoSinDisponibilidadError} from "../errors/turnoErrors.js";
import {TurnoNotFoundError} from "../errors/turnoErrors.js";

describe("TurnosService", () => {
    let turnosService;
    let mockTurnosRepository;
    let mockTurnosValidator;

    beforeEach(() => {
        jest.clearAllMocks();

        mockTurnosRepository = {
            obtenerTurnos: jest.fn(),
            obtenerTurnoPorId: jest.fn(),
            reservarTurno: jest.fn(),
            modificarEstadoTurno: jest.fn(),
            guardarTurno: jest.fn()
        };

        mockTurnosValidator = {
            validarConflictoTurnos: jest.fn(),
            validarExistenciaTurno: jest.fn(),
            validarIdTurnosEnviados: jest.fn(),
            validarDisponibilidadTurno: jest.fn(),
            validarTurnoCancelable: jest.fn(),
            validarTurnoConfirmable: jest.fn(),
            validarTurnoRealizable: jest.fn()
        };

        const mockNotificacionesService = {
            crearNotificacion: jest.fn().mockResolvedValue(true),
            generarMensajeCancelado: jest.fn().mockReturnValue("Cancelado")
        };

        turnosService = new TurnosService({
            turnosRepository: mockTurnosRepository,
            turnosValidator: mockTurnosValidator,
            notificacionesService: mockNotificacionesService
        });
        jest.spyOn(turnosService, 'toDTO').mockImplementation(t => t);
    });

    const turno1 = new Turno(
        new Medico(
            new Usuario(1, "ana.gomez", "hashed_pw"),
            "MP-12345",
            "Dra. Ana Gomez",
            [new Especialidad("Cardiologia", 30, 12000)],
            new Practica("Consulta cardiologica", "consulta", 30, 12000),
            ["Sede Centro", "Sede Norte"],
            [new DisponibilidadHoraria({medicoId: 101, diaSemana: "Lunes", horaDesde: "09:00", horaHasta: "13:00" })],
            30
        ),
        "2030-09-22T09:00:00",
        "Sede Centro"
    );
    turno1.idTurno = 1;

    const turno2 = new Turno(
        new Medico(
            new Usuario("carlos.vega", "hashed_pw"),
            "MP-45678",
            "Dr. Carlos Vega",
            [new Especialidad("Traumatologia", 30, 13000)],
            new Practica("Consulta traumatologica", "consulta", 30, 13000),
            ["Sede Norte"],
            [new DisponibilidadHoraria({ id: 2, medicoId: 104, diaSemana: "Martes", horaDesde: "10:00", horaHasta: "16:00" })],
            60
        ),
        "2026-06-23T14:30:00",
        "Sede Norte"
    );
    turno2.estado = EstadoTurno.CONFIRMADO;
    turno2.historialEstados = [EstadoTurno.RESERVADO, EstadoTurno.CONFIRMADO];
    turno2.paciente = new Paciente(new Usuario("sofia.herrera", "hashed_pw"), "32456789", "Sofia Herrera", "OSDE", "210");
    turno2.costo = 15000;
    turno2.idTurno = 2;

    const turno3 = new Turno(
        new Medico(
            new Usuario("valeria.torres", "hashed_pw"),
            "MP-56789",
            "Dra. Valeria Torres",
            [new Especialidad("Ginecologia", 30, 14000)],
            new Practica("Control ginecologico anual", "consulta", 30, 20000),
            ["Sede Sur", "Sede Centro"],
            [new DisponibilidadHoraria({ id: 3, medicoId: 105, diaSemana: "Viernes", horaDesde: "08:00", horaHasta: "12:00" })],
            90
        ),
        "2029-04-26T08:30:00",
        "Sede Sur"
    );
    turno3.estado = EstadoTurno.RESERVADO;
    turno3.historialEstados = [EstadoTurno.RESERVADO];
    turno3.paciente = new Paciente(new Usuario("lucia.mendez", "hashed_pw"), "40123456", "Lucia Mendez", "Swiss Medical", "SMG Gold");
    turno3.costo = 20000;
    turno3.idTurno = 3;

    const turnosAgendados = [turno1, turno2, turno3];

    describe('constructor', () => {
        it('Crea instancia de TurnosRepository', () => {
            expect(turnosService.turnosRepository).toBe(mockTurnosRepository);
        });
    });

    it('Crea un turno correctamente y devuelve el turno con el id asignado', () => {
        mockTurnosRepository.obtenerTurnos.mockResolvedValue([{ data: [] }])
        mockTurnosRepository.guardarTurno.mockResolvedValue(turno1)

        return turnosService.crearNuevoTurno(turno1).then(result => {
            expect(mockTurnosRepository.guardarTurno).toHaveBeenCalledTimes(1);
            expect(result).toEqual(turno1)
        })
    });

    it('Falla si se intenta crear un turno en un horario no disponible', () => {
        mockTurnosRepository.obtenerTurnos.mockResolvedValue({ data: turnosAgendados })

        mockTurnosValidator.validarConflictoTurnos.mockImplementation(() => {
            throw new Error('El medico no tiene disponibilidad en esa fecha y hora.');
        });

        return turnosService.crearNuevoTurno(turno1).catch(error => {
            expect(error).toBeInstanceOf(Error);
            expect(error.message).toEqual('El medico no tiene disponibilidad en esa fecha y hora.')
            expect(mockTurnosRepository.guardarTurno).toHaveBeenCalledTimes(0);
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
        mockTurnosRepository.guardarTurno.mockResolvedValue(turno2);

        const data = { estado: 'CANCELADO', motivo: 'Motivo de prueba' };
        const usuarioMock = { tipoUsuario: 'PACIENTE', nombreUsuario: 'sofia.herrera' };

        return turnosService.modificarEstadoTurno(2, data, usuarioMock).then(result => {
            expect(result).toEqual(turno2)
        })
    })
})