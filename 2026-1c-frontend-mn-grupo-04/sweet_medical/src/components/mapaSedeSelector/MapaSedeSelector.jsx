import React from 'react';
import { FaMapMarkerAlt } from 'react-icons/fa';

/**
 * Selector de sede + mapa embebido.
 * Antes Sedes.jsx y SedesMedico.jsx repetían el mismo bloque
 * (.map-container > .map-selector con botones .btn-sede, .map-info
 * con "Dirección: ...", y el iframe de Google Maps con su fallback
 * "Mapa no disponible") con leves diferencias: Sedes.jsx manejaba la
 * sede seleccionada como objeto completo y no mostraba ningún estado
 * para "sin mapa"; SedesMedico.jsx la manejaba por id y sumaba un
 * botón "+" para agregar sede y un botón "Dar de baja" junto a la
 * dirección.
 *
 * Este componente asume que ya hay al menos una sede en `sedes`; los
 * estados de "cargando" y "sin sedes" (que difieren bastante entre
 * las dos pantallas: encabezados distintos, botón de alta solo en
 * SedesMedico) se resuelven en cada feature antes de renderizar este
 * componente.
 *
 * - `sedes`: array de sedes ya normalizadas a `{ id, nombre, direccion,
 *   iframeSrc }` (o al menos con `id` o `_id`).
 * - `sedeSeleccionadaId` / `onSeleccionar(id)`: selección controlada
 *   por id, para que ambas pantallas compartan el mismo modelo aunque
 *   una guarde el objeto completo puertas afuera (en ese caso, el
 *   propio feature resuelve el id -> objeto).
 * - `renderAccionExtra`: slot opcional al final de la lista de botones
 *   de sede (el botón "+" de SedesMedico para agregar sede).
 * - `renderAccionDireccion(sedeActual)`: slot opcional junto al texto
 *   de "Dirección: ..." (el botón "Dar de baja" de SedesMedico). Recibe
 *   la sede actualmente seleccionada.
 */

const idDeSede = (sede) => sede?.id ?? sede?._id;

export default function MapaSedeSelector({
    sedes,
    sedeSeleccionadaId,
    onSeleccionar,
    renderAccionExtra = null,
    renderAccionDireccion = null,
}) {
    const sedeActual = sedes.find((sede) => idDeSede(sede) === sedeSeleccionadaId);

    return (
        <div className="map-container">
            <div className="map-selector">
                {sedes.map((sede) => {
                    const id = idDeSede(sede);
                    return (
                        <button
                            key={id}
                            className={`btn-sede ${sedeSeleccionadaId === id ? 'active' : ''}`}
                            onClick={() => onSeleccionar(id)}
                        >
                            {sede.nombre}
                        </button>
                    );
                })}
                {renderAccionExtra}
            </div>

            {sedeActual && (
                <>
                    <div className="map-info">
                        <div className="map-info-row">
                            <p><strong>Dirección:</strong> {sedeActual.direccion}</p>
                            {renderAccionDireccion && renderAccionDireccion(sedeActual)}
                        </div>
                    </div>

                    <div className="map-responsive-wrapper">
                        {sedeActual.iframeSrc ? (
                            <iframe
                                key={sedeSeleccionadaId}
                                src={sedeActual.iframeSrc}
                                width="600"
                                height="450"
                                style={{ border: 0 }}
                                allowFullScreen=""
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                                title={`Mapa de ${sedeActual.nombre}`}
                            />
                        ) : (
                            <div className="no-mapa">
                                <FaMapMarkerAlt />
                                <p>Mapa no disponible para esta sede.</p>
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}
