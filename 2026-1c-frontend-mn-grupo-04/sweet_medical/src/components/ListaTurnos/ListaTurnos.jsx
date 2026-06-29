import React from 'react';
import './ListaTurnos.css';

const ListaTurnos = ({ children }) => {

  if (!React.Children.count(children)) {
    return <p className="turnos-empty-state">No hay turnos disponibles.</p>;
  }

  return (
    <ul className="turnos-list">
      {React.Children.map(children, (child) => (
        <li className="turno-list-item">
          {child}
        </li>
      ))}
    </ul>
  );
};

export default ListaTurnos;