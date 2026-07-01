import React from 'react';
import './Turno.css';


const TurnoSkeleton = ({ count = 3 }) => (
    <>
        {Array(count).fill(0).map((_, idx) => (
            <div key={idx} className="turno-card skeleton">
                <div className="skeleton-line title"></div>
                <div className="skeleton-line body"></div>
            </div>
        ))}
    </>
);

export default TurnoSkeleton;
