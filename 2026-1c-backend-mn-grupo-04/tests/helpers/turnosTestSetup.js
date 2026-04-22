import { cargarMuestrasTurnos } from '../../index.js';
import { TurnosRepository } from '../../repositories/turnosRepository.js';

export function crearRepositorioTurnosConMuestras() {
    const instanciaOriginal = TurnosRepository.instance;
    const turnosRepository = new TurnosRepository();

    TurnosRepository.instance = () => turnosRepository;
     return cargarMuestrasTurnos().then(() => {
         return {
             turnosRepository,
             restaurar: () => {
                 TurnosRepository.instance = instanciaOriginal;
             }
         };
     }).catch ((error) => {
        TurnosRepository.instance = instanciaOriginal;
        throw error;
    })
}

export function resetearRepositorioSingletonConMuestras() {
    const turnosRepository = TurnosRepository.instance();

    turnosRepository.turnos = [];
    turnosRepository.sigId = 1;
    return cargarMuestrasTurnos().then(() => {
        return turnosRepository;
    })

}
