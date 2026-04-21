import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";

import { EstadoTurno } from "../enums/estadoTurno.js";
import {
    TurnoNoCancelableError,
    TurnoNotFoundError,
    TurnoSinDisponibilidadError
} from "../errors/turnoErrors.js";
import { TurnosService } from "../services/turnosService.js";
import { crearRepositorioTurnosConMuestras } from "./helpers/turnosTestSetup.js";

describe("Tests unitarios de Turnos", () => {
    let turnosService;
    let turnosRepository;
    let restaurar;

    beforeEach(async () => {
        const contexto = await crearRepositorioTurnosConMuestras();
        turnosRepository = contexto.turnosRepository;
        restaurar = contexto.restaurar;
        turnosService = new TurnosService({ turnosRepository });
    });

    afterEach(() => {
        restaurar?.();
    });

    it("crea una instancia con el repositorio inyectado", () => {
        assert.equal(turnosService.turnosRepository, turnosRepository);
    });

    it("crea un turno correctamente cuando no hay conflicto", async () => {
        const muestraReservada = turnosRepository.turnos.find(({ idTurno }) => idTurno === 4);
        const nuevoTurno = {
            medico: muestraReservada.medico,
            paciente: { idPaciente: 999, nombre: "Paciente Test", obraSocial: "Particular" },
            fecha: "2025-06-01",
            hora: "10:30",
            sede: muestraReservada.sede,
            practica: "Consulta de prueba",
            estado: EstadoTurno.RESERVADO,
            historialEstados: [EstadoTurno.RESERVADO],
            costo: 12345
        };

        const resultado = await turnosService.crearTurno(nuevoTurno);

        assert.equal(resultado.idTurno, 13);
        assert.equal(resultado.medico.idMedico, muestraReservada.medico.idMedico);
        assert.equal(resultado.estado, EstadoTurno.RESERVADO);
        assert.equal(turnosRepository.turnos.length, 13);
    });

    it("falla al crear un turno si el medico ya tiene ese horario", async () => {
        const turnoReservado = turnosRepository.turnos.find(({ idTurno }) => idTurno === 4);
        const conflicto = {
            medico: turnoReservado.medico,
            paciente: { idPaciente: 998, nombre: "Paciente Conflicto", obraSocial: "OSDE" },
            fecha: turnoReservado.fecha,
            hora: turnoReservado.hora,
            sede: turnoReservado.sede,
            practica: turnoReservado.practica,
            estado: EstadoTurno.RESERVADO,
            historialEstados: [EstadoTurno.RESERVADO],
            costo: turnoReservado.costo
        };

        await assert.rejects(
            () => turnosService.crearTurno(conflicto),
            TurnoSinDisponibilidadError
        );
    });

    it("devuelve un turno por id cuando existe", async () => {
        const resultado = await turnosService.obtenerTurnoPorId(7);

        assert.equal(resultado.idTurno, 7);
        assert.equal(resultado.estado, EstadoTurno.CONFIRMADO);
        assert.deepEqual(resultado.historialEstados, [EstadoTurno.RESERVADO, EstadoTurno.CONFIRMADO]);
    });

    it("falla si no encuentra el turno por id", async () => {
        await assert.rejects(() => turnosService.obtenerTurnoPorId(123), TurnoNotFoundError);
    });

    it("cancela un turno en estado reservado o confirmado", async () => {
        const resultado = await turnosService.cancelarTurno(4);

        assert.equal(resultado.idTurno, 4);
        assert.equal(resultado.estado, EstadoTurno.CANCELADO);
        assert.equal(resultado.historialEstados.at(-1), EstadoTurno.CANCELADO);
    });

    it("falla al cancelar si el estado no es cancelable", async () => {
        await assert.rejects(() => turnosService.cancelarTurno(9), TurnoNoCancelableError);
    });
});
