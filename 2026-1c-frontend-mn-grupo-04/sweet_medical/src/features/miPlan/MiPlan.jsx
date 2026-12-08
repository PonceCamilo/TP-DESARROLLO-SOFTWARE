import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import obrasSocialesService from '../../services/obrasSocialesService';
import { normalizarCoberturas } from '../../utils/coberturasHelper';
import { PageMeta } from '../../components/metadata/PageMeta';
import { CredencialDigital } from '../../components/credencialDigital/CredencialDigital';
import { ConsultorCoberturas } from '../../components/cobertura/consultorCoberturas/ConsultorCoberturas';
import { MiPlanSkeleton } from './skeleton/MiPlanSkeleton';
import PageHeader from '../../components/pageHeader/PageHeader.jsx';
import './MiPlan.css';

const MiPlan = () => {
    const { usuario } = useAuth();
    const [cargando, setCargando] = useState(true);
    const [obraSocial, setObraSocial] = useState(null);
    const [errorObraSocial, setErrorObraSocial] = useState('');

    useEffect(() => {
        if (!usuario?.plan?.obraSocialId) {
            setCargando(false);
            return;
        }

        obrasSocialesService.obtenerObraSocialPorId(usuario.plan.obraSocialId._id)
          .then(data => setObraSocial(data))
          .catch(e => setErrorObraSocial(e.message))
          .finally(() => setCargando(false));
    }, [usuario]);

    const coberturas = useMemo(
      () => normalizarCoberturas(usuario?.plan?.coberturasServicios),
      [usuario]
    );

    const planInfo = {
        obraSocial: obraSocial?.nombre || 'Sweet Medical Cobertura',
        planNombre: usuario?.plan?.nombre || 'Plan Básico PMO',
        nroAfiliado: '8472-9482710-02', // hardcodeado, no se que hacer con esto jaja
        tipoPaciente: usuario?.nombre || 'Paciente Activo'
    };

    return (
      <div className="miplan-container">
          <PageMeta
            title="Mi Plan y Cobertura | Sweet Medical"
            description="Consultá tu credencial digital y las coberturas de prácticas médicas incluidas en tu plan."
          />

          <PageHeader
            className="miplan-header"
            subtituloClassName="miplan-subtitle"
            titulo="Mi Plan y Cobertura"
            subtitulo="Consultá el estado de tu afiliación y las especificaciones de tu cobertura médica."
          />

          {cargando ? (
            <MiPlanSkeleton />
          ) : (
            <div className="miplan-grid">
                <section className="miplan-card-section" aria-labelledby="credencial-heading">
                    <h2 id="credencial-heading">Credencial Digital</h2>
                    <CredencialDigital planInfo={planInfo} />
                </section>

                <section className="miplan-info-section" aria-labelledby="coberturas-heading">
                    <ConsultorCoberturas
                      coberturas={coberturas}
                      planNombre={planInfo.planNombre}
                      headingId="coberturas-heading"
                    />
                </section>
            </div>
          )}

          {errorObraSocial && <p className="miplan-error" role="alert">{errorObraSocial}</p>}
      </div>
    );
};

export default MiPlan;