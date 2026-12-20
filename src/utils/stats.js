import { getEffectiveWorkStatus } from './validators';

export function calculateStats({ equipment, works, requests, products }) {
  const worksOverdue = works.filter((w) => getEffectiveWorkStatus(w) === 'overdue').length;
  const worksDone = works.filter((w) => w.status === 'done').length;
  const requestsNew = requests.filter((r) => r.status === 'new').length;

  return {
    equipmentTotal: equipment.length,
    worksOverdue,
    worksDone,
    requestsNew,
    productsTotal: products.length,
  };
}