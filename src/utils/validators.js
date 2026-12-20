export function validateRequest(form) {
  const errors = {};
  if (!form.customerName || form.customerName.trim().length < 2) {
    errors.customerName = 'Укажите ФИО (минимум 2 символа)';
  }
  if (!form.phone || !/^\+?[0-9\s\-()]{7,15}$/.test(form.phone.trim())) {
    errors.phone = 'Укажите корректный телефон';
  }
  if (!form.productId) errors.productId = 'Выберите продукцию';
  if (!form.quantity || !Number.isInteger(Number(form.quantity)) || Number(form.quantity) < 1) {
    errors.quantity = 'Укажите целое количество не меньше 1';
  }
  return errors;
}

export function validateWork(form) {
  const errors = {};
  if (!form.equipmentId) errors.equipmentId = 'Выберите оборудование';
  if (!form.executorId) errors.executorId = 'Выберите исполнителя';
  if (!form.title || form.title.trim().length < 3) errors.title = 'Укажите наименование работы';
  if (!form.plannedDate) errors.plannedDate = 'Укажите плановую дату';
  return errors;
}

export function getEffectiveWorkStatus(work) {
  if (work.status === 'done') return 'done';
  const today = new Date().toISOString().slice(0, 10);
  if (work.plannedDate && work.plannedDate < today) return 'overdue';
  return work.status;
}