import React from 'react';
import './MiPlanSkeleton.css';

export const MiPlanSkeleton = () => {
  return (
    <div className="miplan-grid">
      <div className="miplan-card-section">
        <div className="skeleton-line" style={{ width: '40%', height: '1.2rem', marginBottom: '1.25rem' }} />
        <div className="skeleton-box" style={{ height: '220px', borderRadius: '16px', marginBottom: '1.5rem' }} />
        <div className="skeleton-box" style={{ height: '60px', borderRadius: '0 8px 8px 0' }} />
      </div>

      <div className="miplan-info-section">
        <div className="cobertura-search-card">
          <div className="skeleton-line" style={{ width: '60%', height: '1.2rem', marginBottom: '1rem' }} />
          <div className="skeleton-line" style={{ width: '80%', height: '0.85rem', marginBottom: '1.5rem' }} />
          <div className="skeleton-box" style={{ height: '45px', borderRadius: '8px', marginBottom: '1.5rem' }} />
          <div className="practicas-list-container">
            {Array(4).fill(0).map((_, idx) => (
              <div key={idx} className="skeleton-box" style={{ height: '80px', borderRadius: '8px', marginBottom: '0.75rem' }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};