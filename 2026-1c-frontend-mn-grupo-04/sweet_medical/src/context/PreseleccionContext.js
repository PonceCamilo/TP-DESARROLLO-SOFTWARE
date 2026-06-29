import React, { createContext, useContext, useState, useEffect } from 'react';

const PreseleccionContext = createContext(null);

export const PreseleccionProvider = ({ children }) => {
  const [preseleccion, setPreseleccion] = useState(() => {
    try {
      const guardada = sessionStorage.getItem('preseleccion');
      return guardada ? JSON.parse(guardada) : [];
    } catch (error) {
      return [];
    }
  });

  useEffect(() => {
    sessionStorage.setItem('preseleccion', JSON.stringify(preseleccion));
  }, [preseleccion]);

  const agregarAPreseleccion = (turno) => {
    setPreseleccion(prev => {
      if (prev.some(t => t.idTurno === turno.idTurno)) {
        return prev;
      }
      return [...prev, turno];
    });
  };

  const quitarDePreseleccion = (idTurno) => {
    setPreseleccion(prev => prev.filter(t => t.idTurno !== idTurno));
  };

  const limpiarPreseleccion = () => setPreseleccion([]);

  const estaPreseleccionado = (id) => preseleccion.some(turno => turno.idTurno === id);

  const valor = {
    preseleccion,
    agregarAPreseleccion,
    quitarDePreseleccion,
    limpiarPreseleccion,
    estaPreseleccionado,
    cantidadPreseleccionada: preseleccion.length
  };

  return (
    <PreseleccionContext.Provider value={valor}>
      {children}
    </PreseleccionContext.Provider>
  );
};

export const usePreseleccion = () => useContext(PreseleccionContext);