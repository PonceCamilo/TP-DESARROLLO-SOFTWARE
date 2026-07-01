import {Turno} from "../../models/turno.js";
import {EstadoTurno} from "../../enums/estadoTurno.js";
import {Medico} from "../../models/medico.js";
import {Practica} from "../../models/practica.js";
import {Especialidad} from "../../models/especialidad.js";
import {Paciente} from "../../models/paciente.js";
import {TurnosService} from "../../services/turnosService.js";
import {Usuario} from "../../models/usuario.js";

describe("TurnosService", () => {
    let turnosService;
    let mockTurnosRepository;
    let mockTurnosValidator;
    let mockNotificacionesService;

    beforeEach(() => {
        jest.clearAllMocks();

        mockTurnosRepository = {
            obtenerTurnos: jest.fn(),
            obtenerTurnoPorId: jest.fn(),
            guardarTurno: jest.fn(),
        };

        mockTurnosValidator = {
            validarConflictoTurnos: jest.fn(),
            validarExistenciaTurno: jest.fn(),
            validarIdTurnosEnviados: jest.fn(),
            validarDisponibilidadTurno: jest.fn(),
            validarTurnoCancelable: jest.fn(),
            validarTurnoConfirmable: jest.fn(),
            validarTurnoRealizable: jest.fn(),
            validarCamposCancelacionTurnos: jest.fn(),
        };

        mockNotificacionesService = {
            generarMensajeCancelado: jest.fn().mockReturnValue("mensaje de cancelacion"),
            generarMensajeConfirmado: jest.fn().mockReturnValue("mensaje de confirmacion"),
            crearNotificacion: jest.fn().mockResolvedValue({}),
        };

        turnosService = new TurnosService({
            turnosRepository: mockTurnosRepository,
            turnosValidator: mockTurnosValidator,
            notificacionesService: mockNotificacionesService,
        });
    });

    const medico2 = new Medico(
        104,
        new Usuario(20, "carlos.vega", "hashed_pw", "MEDICO"),
        "MP-45678",
        "Dr. Carlos Vega",
        null,
        [new Especialidad(1, "Traumatologia")],
        [new Practica(1, "Consulta traumatologica", "consulta", 30, 13000)],
        ["Sede Norte"]
    );

    const turno2 = new Turno(
        medico2,
        "2026-06-23T14:30:00",
        "2026-06-23T15:00:00",
        "Sede Norte",
        "Traumatologia",
        "Consulta traumatologica"
    );
    turno2.estado = EstadoTurno.CONFIRMADO;
    turno2.historialEstados = [EstadoTurno.DISPONIBLE, EstadoTurno.RESERVADO, EstadoTurno.CONFIRMADO];
    turno2.paciente = new Paciente(9, new Usuario(21, "sofia.herrera", "hashed_pw", "PACIENTE"), "32456789", "Sofia Herrera", "OSDE", "210");
    turno2.costo = 15000;
    turno2.idTurno = 2;

    describe('constructor', () => {
        it('Crea instancia de TurnosRepository', () => {
            expect(turnosService.turnosRepository).toBe(mockTurnosRepository);
        });
    });

    it('Crea un turno correctamente y devuelve el turno con el id asignado', () => {
        mockTurnosRepository.obtenerTurnos.mockResolvedValue([]);
        mockTurnosRepository.guardarTurno.mockResolvedValue(turno2);

        return turnosService.crearNuevoTurno(turno2).then(result => {
            expect(mockTurnosRepository.guardarTurno).toHaveBeenCalledTimes(1);
            expect(result).toEqual(turnosService.toDTO(turno2));
        });
    });

    it('Devuelve el turno solicitado correctamente por id', () => {
        mockTurnosRepository.obtenerTurnoPorId.mockResolvedValue(turno2);

        return turnosService.obtenerTurnoPorId(2).then(result => {
            expect(mockTurnosRepository.obtenerTurnoPorId).toHaveBeenCalledTimes(1);
            expect(result).toEqual(turnosService.toDTO(turno2));
        });
    });

    it("Falla si no encuentra turno con el id solicitado", () => {
        mockTurnosRepository.obtenerTurnoPorId.mockResolvedValue(null);

        return expect(turnosService.obtenerTurnoPorId(123)).rejects.toBeInstanceOf(TypeError);
    });

    it("Cancela el turno correctamente por id", () => {
        const usuarioLogueado = new Usuario(21, "sofia.herrera", "hashed_pw", "PACIENTE");
        const dataCancelacion = { estado: EstadoTurno.CANCELADO, motivo: "El paciente no puede asistir" };

        mockTurnosRepository.obtenerTurnoPorId.mockResolvedValue(turno2);
        mockTurnosRepository.guardarTurno.mockResolvedValue(turno2);

        return turnosService.modificarEstadoTurno(2, dataCancelacion, usuarioLogueado).then(result => {
            expect(mockTurnosValidator.validarCamposCancelacionTurnos).toHaveBeenCalledWith(dataCancelacion);
            expect(mockTurnosRepository.guardarTurno).toHaveBeenCalledTimes(1);
            expect(result).toEqual(turnosService.toDTO(turno2));
        });
    });
});
