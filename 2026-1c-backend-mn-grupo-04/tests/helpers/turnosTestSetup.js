import { cargarMuestrasTurnos } from '../../index.js';
import { TurnosRepository } from '../../repositories/turnosRepository.js';

export function resetearRepositorioSingletonConMuestras() {
    const turnosRepository = TurnosRepository.instance();

    turnosRepository.turnos = [];
    turnosRepository.sigId = 1;
    return cargarMuestrasTurnos().then(() => {
        return turnosRepository;
    })

}
