export const claseSegunNivel = (nivelCobertura) => {
  return (nivelCobertura || '').toLowerCase().split(" ").join("_");
};

export const normalizarCoberturas = (coberturasServicios = []) => {
  return coberturasServicios
    .filter(c => !c.servicioId?.eliminado)
    .map(c => ({
      id: c._id,
      nivelCobertura: c.nivelCobertura.split('_').join(" "),
      nombre: c.servicioId?.nombre,
      tipo: c.servicioId?.tipo,
      duracion: c.servicioId?.duracion,
      costo: c.servicioId?.costo ? costoFormateado(c.servicioId?.costo) : "Sin costo",
    }));
};

const costoFormateado = (costo) => {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0
  }).format(costo);
}