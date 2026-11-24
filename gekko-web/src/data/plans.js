export const EXTRA_GRAM_PRICE = 13000;
export const MAX_TRANSPORT_GRAMS = 40;

export const MEMBERSHIP_PLANS = [
  {
    id: 'chill-10',
    nombre: 'Plan Esencial (10 g)',
    gramos: 10,
    precio: 130000,
    precioGramo: 13000,
    enviosIncluidos: 1,
    goterosIncluidos: 0,
    descripcion: 'Para momentos puntuales de descanso y alivio al final del día.',
  },
  {
    id: 'plus-15',
    nombre: 'Plan Plus (15 g)',
    gramos: 15,
    precio: 195000,
    precioGramo: 13000,
    enviosIncluidos: 1,
    goterosIncluidos: 0,
    descripcion: 'Un refuerzo flexible para sostener tu bienestar durante la semana.',
  },
  {
    id: 'impulso-20',
    nombre: 'Plan Impulso (20 g)',
    gramos: 20,
    precio: 250000,
    precioGramo: 12500,
    enviosIncluidos: 2,
    goterosIncluidos: 0,
    descripcion: 'Para mantener equilibrio y continuidad terapéutica semanal.',
  },
  {
    id: 'equilibrio-30',
    nombre: 'Plan Equilibrio (30 g)',
    gramos: 30,
    precio: 360000,
    precioGramo: 12000,
    enviosIncluidos: 2,
    goterosIncluidos: 1,
    descripcion: 'El balance mensual completo para uso diario sostenido.',
  },
  {
    id: 'plenitud-40',
    nombre: 'Plan Plenitud (40 g)',
    gramos: 40,
    precio: 460000,
    precioGramo: 11500,
    enviosIncluidos: 3,
    goterosIncluidos: 1,
    descripcion: 'Cobertura máxima para tratamiento integral continuo.',
  },
];

export const WELLNESS_PACK = {
  id: 'pack-bienestar',
  nombre: 'Pack Bienestar (Derivados)',
  precio: 60000,
  descripcion: 'Complemento opcional mensual a elección entre derivados botánicos.',
  opciones: [
    '1 aceite medicinal (1:1 • 30 ml)',
    '2 cremas (uso diario + terapéutica)',
    '1 cartucho para vape de BHO resin (1 ml)',
  ],
};

export function getPlanByName(planNombre) {
  return (
    MEMBERSHIP_PLANS.find((p) => p.nombre === planNombre) ||
    MEMBERSHIP_PLANS.find((p) => planNombre?.includes(String(p.gramos))) ||
    MEMBERSHIP_PLANS[3]
  );
}
