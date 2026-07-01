import React from 'react';
import { FaMapMarkerAlt } from 'react-icons/fa';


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
