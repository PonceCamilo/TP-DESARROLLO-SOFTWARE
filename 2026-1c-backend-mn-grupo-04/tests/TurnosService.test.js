import { TurnosRepository } from "../repositories/turnosRepository.js";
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
            crearTurno: jest.fn(),
            cancelarTurno: jest.fn(),
            instance: jest.fn()
        }

        mockTurnosRepository.instance.mockReturnValue(mockTurnosRepository);

        turnosService = new TurnosService({turnosRepository: mockTurnosRepository});
    })

    const turno1 = new Turno(
        1,                                     // idTurno
        "Dra. Laura Fernández",                   // medico
        "Tomás Álvarez",                          // paciente
        new Date("2026-04-22T10:00:00-03:00"),    // fechaHora
        "Sede Avellaneda",                        // sede
        "Consulta Cardiológica",                  // practica
        "ocupado",                                // estado
        "CONFIRMADO",                                     // historialEstados
        18500                                     // costo
    );

    const turno2 = new Turno(
        2,                                     // idTurno
        "Dr. Martín Pérez",                       // medico
        "Lucía Gómez",                            // paciente
        new Date("2026-04-23T15:30:00-03:00"),    // fechaHora
        "Sede Centro",                            // sede
        "Radiografía de Tórax",                   // practica
        "disponible",                             // estado
        "CONFIRMADO",                                     // historialEstados
        22000                                     // costo
    );

    const turno3 = new Turno(
        3,                                     // idTurno
        "Dra. Sofía Rossi",                       // medico
        "Julián Martínez",                        // paciente
        new Date("2026-04-25T09:15:00-03:00"),    // fechaHora
        "Sede Belgrano",                          // sede
        "Consulta Odontológica",                  // practica
        "cancelado",                              // estado
        "CONFIRMADO",                                     // historialEstados
        15000                                     // costo
    );

    const turnosAgendados = [turno1, turno2, turno3];

    describe('constructor', () => {
        it('deberia crear instancia de TurnosRepository', () => {
            expect(turnosService.turnosRepository).toBe(mockTurnosRepository);
        });
    });

    it('Cuando creo un turno correctamente deberia devolverme el turno con el id asignado', async () => {
        mockTurnosRepository.obtenerTurnos.mockResolvedValue([])
        mockTurnosRepository.crearTurno.mockResolvedValue(turno1)

        return turnosService.crearTurno(turno1).then(result => {
            expect(mockTurnosRepository.crearTurno).toHaveBeenCalledTimes(1);
            expect(result).toEqual(turno1)
        })

    });

    it('Deberia fallar si se intenta crear un turno en un horario no disponible', async () => {
        mockTurnosRepository.obtenerTurnos.mockResolvedValue(turnosAgendados)

        return turnosService.crearTurno(turno1).catch(error => {
            expect(error).toBeInstanceOf(Error);
            expect(error.message).toEqual('El medico no tiene disponibilidad en esa fecha y hora.')
            expect(mockTurnosRepository.crearTurno).toHaveBeenCalledTimes(0);
        })
    })

    it('Deberia devolver el turno solicitado correctamente por id', async () => {
        mockTurnosRepository.obtenerTurnoPorId.mockResolvedValue(turno2);

        return turnosService.obtenerTurnoPorId(2).then(result => {
            expect(mockTurnosRepository.obtenerTurnoPorId).toHaveBeenCalledTimes(1);
            expect(result).toEqual(turno2)
        })

    })

    it("Deberia fallar si no encuentra turno con el id solicitado", async () => {
        mockTurnosRepository.obtenerTurnoPorId.mockResolvedValue(null);

        return turnosService.obtenerTurnoPorId(123).catch(error => {
            expect(error).toBeInstanceOf(TurnoNotFoundError);
        })
    })

    it("Deberia cancelar el turno correctamente por id", async () => {
        mockTurnosRepository.obtenerTurnoPorId.mockResolvedValue(turno2);
        mockTurnosRepository.cancelarTurno.mockResolvedValue(turno2);


        return turnosService.cancelarTurno(2).then(result => {
            expect(result).toEqual(turno2)
        })
    })
})