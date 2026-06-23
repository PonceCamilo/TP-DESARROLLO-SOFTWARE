const TurnoDetalle = ({ icon, children }) => (
    <p className="turno-detalle-item">
        <span aria-hidden="true" className="turno-detalle-icon">{icon}</span>
        <span>{children}</span>
    </p>
);

export default TurnoDetalle