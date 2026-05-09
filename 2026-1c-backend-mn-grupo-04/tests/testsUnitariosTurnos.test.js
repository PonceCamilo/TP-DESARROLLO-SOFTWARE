import { TurnosService } from "../services/turnosService.js";
import { Turno } from "../models/turno.js"
import {TurnoNotFoundError} from "../errors/turnoErrors.js";

jest.mock('../repositories/turnosRepository.js');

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
            instance: jest.fn()
        }

        mockTurnosRepository.instance.mockReturnValue(mockTurnosRepository);

        turnosService = new TurnosService({turnosRepository: mockTurnosRepository});
    })

    const turno1 = new Turno(
        1,                                     // idTurno
        "Dra. Laura Fernández",                   // medico
        "Tomás Álvarez",                          // paciente
        "2026-12-22T10:00:00-03:00",    // fechaHora
        "Sede Avellaneda",                        // sede
        "Consulta Cardiológica",                  // practica
        "RESERVADO",                                // estado
        "CONFIRMADO",                                     // historialEstados
        18500                                     // costo
    );

    const turno2 = new Turno(
        2,                                     // idTurno
        "Dr. Martín Pérez",                       // medico
        "Lucía Gómez",                            // paciente
        "2026-12-23T15:30:00-03:00",    // fechaHora
        "Sede Centro",                            // sede
        "Radiografía de Tórax",                   // practica
        "CONFIRMADO",                             // estado
        "CONFIRMADO",                                     // historialEstados
        22000                                     // costo
    );

    const turno3 = new Turno(
        3,                                     // idTurno
        "Dra. Sofía Rossi",                       // medico
        "Julián Martínez",                        // paciente
        "2026-12-25T09:15:00-03:00",    // fechaHora
        "Sede Belgrano",                          // sede
        "Consulta Odontológica",                  // practica
        "CANCELADO",                              // estado
        "CONFIRMADO",                              // historialEstados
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
        mockTurnosRepository.reservarTurno.mockResolvedValue(turno1)

        return turnosService.reservarTurno(turno1).then(result => {
            expect(mockTurnosRepository.reservarTurno).toHaveBeenCalledTimes(1);
            expect(result).toEqual(turno1)
        })

    });

    it('Falla si se intenta crear un turno en un horario no disponible', () => {
        mockTurnosRepository.obtenerTurnos.mockResolvedValue(turnosAgendados)

        return turnosService.reservarTurno(turno1).catch(error => {
            expect(error).toBeInstanceOf(Error);
            expect(error.message).toEqual('El medico no tiene disponibilidad en esa fecha y hora.')
            expect(mockTurnosRepository.reservarTurno).toHaveBeenCalledTimes(0);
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

        return turnosService.modificarEstadoTurno(2, { estado: 'CANCELADO'}).then(result => {
            expect(result).toEqual(turno2)
        })
    })
})