import React, { useState, useEffect } from 'react';
import sedesService from '../../services/sedesService';
import PageHeader from '../../components/pageHeader/PageHeader.jsx';
import MapaSedeSelector from '../../components/mapaSedeSelector/MapaSedeSelector.jsx';
import './Sedes.css';

export default function Sedes() {
    const [sedes, setSedes] = useState([]);
    const [sedeSeleccionadaId, setSedeSeleccionadaId] = useState(null);
    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        let isMounted = true;
        sedesService.obtenerSedes()
            .then(data => {
                if (isMounted) {
                    setSedes(data || []);
                    if (data && data.length > 0) {
                        setSedeSeleccionadaId(data[0].id ?? data[0]._id);
                    }
                    setCargando(false);
                }
            })
            .catch(err => {
                console.error("Error al cargar sedes:", err);
                if (isMounted) {
                    setCargando(false);
                }
            });
        return () => { isMounted = false; };
    }, []);

    if (cargando) {
        return (
            <div className="sedes-container">
                <section className="sedes-section">
                    <PageHeader className="sedes-header" nivel="h3" titulo="Nuestras Sedes" subtitulo="Cargando sedes..." />
                    <div className="map-container">
                        <div className="map-selector">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="skeleton-line" style={{ width: '100%', height: '2.5rem', borderRadius: '6px', marginBottom: '0.5rem' }}></div>
                            ))}
                        </div>
                        <div className="map-info" style={{ border: 'none', padding: 0 }}>
                            <div className="skeleton-line" style={{ width: '40%', height: '1.2rem', marginBottom: '1rem' }}></div>
                        </div>
                        <div className="map-responsive-wrapper" style={{ background: '#f5f5f5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <div className="skeleton-box" style={{ width: '100%', height: '450px', borderRadius: '8px' }}></div>
                        </div>
                    </div>
                </section>
            </div>
        );
    }

    if (sedes.length === 0) {
        return (
            <div className="sedes-container">
                <section className="sedes-section">
                    <PageHeader
                        className="sedes-header"
                        nivel="h3"
                        titulo="Nuestras Sedes"
                        subtitulo="No hay sedes disponibles en este momento."
                    />
                </section>
            </div>
        );
    }

    return (
        <div className="sedes-container">
            <section className="sedes-section">
                <PageHeader
                    className="sedes-header"
                    nivel="h3"
                    titulo="Nuestras Sedes"
                    subtitulo="Selecciona una sede para ver su ubicación en el mapa."
                />
                <MapaSedeSelector
                    sedes={sedes}
                    sedeSeleccionadaId={sedeSeleccionadaId}
                    onSeleccionar={setSedeSeleccionadaId}
                />
            </section>
        </div>
    );
}