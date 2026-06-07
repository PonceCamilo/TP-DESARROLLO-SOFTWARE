import React, { useState } from 'react';
import { FaMapMarkerAlt } from 'react-icons/fa';
import './Sedes.css';

export default function Sedes() {
    const [sedeSeleccionada, setSedeSeleccionada] = useState('centro');

    const sedesData = {
        centro: {
            nombre: 'Sede Boedo',
            direccion: 'Av. La Plata 1782, CABA',
            iframeSrc:"https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3282.7901592253197!2d-58.42732898701881!3d-34.634742759027446!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x95bccbaebfe15b4f%3A0x429977a4959abb6b!2sSede%20Boedo%20-%20Club%20Atl%C3%A9tico%20San%20Lorenzo%20de%20Almagro!5e0!3m2!1ses!2sar!4v1780808475650!5m2!1ses!2sar"
        },
        palermo: {
            nombre: 'Sede Bajo Flores',
            direccion: 'Av. Perito Moreno 2145, CABA',
            iframeSrc:"https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3282.7901592253197!2d-58.42732898701881!3d-34.634742759027446!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x95bccbbf80977ed5%3A0xb7eedcbe4a3ab64e!2sEstadio%20Pedro%20Bidegain!5e0!3m2!1ses!2sar!4v1780808373944!5m2!1ses!2sar"
        },
        belgrano: {
            nombre: 'Sede Almagro',
            direccion: 'Mexico 4050, CABA',
            iframeSrc:"https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3283.3564960173417!2d-58.425892787019215!3d-34.62043035827108!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x95bccbec096937f1%3A0xd02294670de5329d!2sIglesia%20de%20San%20Antonio%20(casa%20salesiana%20san%20antonio)!5e0!3m2!1ses!2sar!4v1780808554255!5m2!1ses!2sar"
        }
    };

    return (
        <div className="sedes-container">
            <section className="sedes-section">
                <header className="sedes-header">
                    <h3>Nuestras Sedes</h3>
                    <p>Selecciona una sede para ver su ubicación en el mapa.</p>
                </header>
                <div className="map-container">
                    <div className="map-selector">
                        {Object.keys(sedesData).map(key => (
                            <button
                                key={key}
                                className={`btn-sede ${sedeSeleccionada === key ? 'active' : ''}`}
                                onClick={() => setSedeSeleccionada(key)}
                            >
                                {sedesData[key].nombre}
                            </button>
                        ))}
                    </div>
                    <div className="map-info">
                        <p><strong>Dirección:</strong> {sedesData[sedeSeleccionada].direccion}</p>
                    </div>
                    <div className="map-responsive-wrapper">
                        <iframe
                            key={sedeSeleccionada}
                            src={sedesData[sedeSeleccionada].iframeSrc}
                            width="600"
                            height="450"
                            style={{ border: 0 }}
                            allowFullScreen=""
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                            title={`Mapa de ${sedesData[sedeSeleccionada].nombre}`}
                        ></iframe>
                    </div>
                </div>
            </section>
        </div>
    );
}