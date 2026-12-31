import type { SprayRecord } from './domain/sprayRecord';

export function sampleRecord(products: number, text = ''): SprayRecord {
  return {
    id: '1',
    status: 'finalized',
    producer: 'João da Silva',
    property: 'Estância São João',
    crop: 'Laranja',
    operator: null,
    startDate: '2026-01-10',
    endDate: '2026-01-12',
    targets: text || null,
    isOneSideActive: true,
    isBothSidesActive: false,
    applications: Array.from({ length: products }, (_, index) => ({
      id: index + 1,
      commercialName: `Produto ${index + 1}${text}`,
      activeIngredient: `Ativo ${index + 1}${text}`,
      dosage: 1.5,
      unit: 'L',
      date: '2026-01-11',
      tankLoads: 2,
      plots: text || null,
      areaHectares: null,
      sprayVolume: null,
      flowRate: null,
      speed: null,
      prescriptionNumber: null,
      notes: text ? text.repeat(3) : null,
    })),
  };
}
