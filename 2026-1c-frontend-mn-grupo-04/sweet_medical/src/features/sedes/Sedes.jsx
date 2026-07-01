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
                    <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}>
                        <div className="spinner-sedes" style={{ width: '30px', height: '30px', border: '3px solid #ccc', borderTopColor: 'var(--primary-red)', borderRadius: '50%', animation: 'spin-sedes 1s linear infinite' }}></div>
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