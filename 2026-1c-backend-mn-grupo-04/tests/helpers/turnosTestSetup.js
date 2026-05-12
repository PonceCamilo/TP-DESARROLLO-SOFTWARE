import { cargarMuestrasTurnos } from '../../index.js';
import { TurnosRepository } from '../../repositories/turnosRepository.js';

export function resetearRepositorioSingletonConMuestras() {
    const turnosRepository = TurnosRepository.instance();

    return turnosRepository.borrarTodo().then(() => {
        return cargarMuestrasTurnos().then(() => {
            return turnosRepository.obtenerTurnos().then(() => turnosRepository);
        });
    });
}