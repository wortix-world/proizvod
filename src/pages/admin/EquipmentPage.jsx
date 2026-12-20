import { useEffect, useRef, useState } from 'react';
import { apiRequest } from '../../api/client';
import { getEffectiveWorkStatus, validateWork } from '../../utils/validators';
import StatusBadge from '../../components/StatusBadge';

export default function EquipmentPage() {
  const [equipment, setEquipment] = useState([]);
  const [executors, setExecutors] = useState([]);
  const [works, setWorks] = useState([]);
  const [eqForm, setEqForm] = useState({
    name: '', inventoryNumber: '', category: '', location: '', status: 'active', nextMaintenanceDate: '',
  });
  const [editingEquipmentId, setEditingEquipmentId] = useState(null);
  const equipmentFormRef = useRef(null);
  const [workForm, setWorkForm] = useState({ equipmentId: '', executorId: '', title: '', plannedDate: '' });
  const [errors, setErrors] = useState({});
  const [actionError, setActionError] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [eq, ex, wk] = await Promise.all([
        apiRequest('/equipment'),
        apiRequest('/executors'),
        apiRequest('/works?_expand=equipment&_expand=executor'),
      ]);
      setEquipment(eq);
      setExecutors(ex);
      setWorks(wk);
      setError(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadAll(); }, []);

  const addEquipment = async (e) => {
    e.preventDefault();
    if (!eqForm.name.trim() || !eqForm.inventoryNumber.trim()) {
      setActionError('Укажите наименование и инвентарный номер оборудования.');
      return;
    }
    setActionError('');
    try {
      await apiRequest(editingEquipmentId ? `/equipment/${editingEquipmentId}` : '/equipment', {
        method: editingEquipmentId ? 'PATCH' : 'POST',
        body: JSON.stringify({ ...eqForm, name: eqForm.name.trim(), inventoryNumber: eqForm.inventoryNumber.trim() }),
      });
      setEqForm({ name: '', inventoryNumber: '', category: '', location: '', status: 'active', nextMaintenanceDate: '' });
      setEditingEquipmentId(null);
      await loadAll();
    } catch (e) {
      setActionError(`Не удалось ${editingEquipmentId ? 'сохранить' : 'добавить'} оборудование: ${e.message}`);
    }
  };

  const deleteEquipment = async (id) => {
    if (works.some((work) => String(work.equipmentId) === String(id))) {
      setActionError('Нельзя удалить оборудование, пока к нему привязаны плановые работы. Сначала удалите эти работы.');
      return;
    }
    setActionError('');
    try {
      await apiRequest(`/equipment/${id}`, { method: 'DELETE' });
      if (editingEquipmentId === id) {
        setEditingEquipmentId(null);
        setEqForm({ name: '', inventoryNumber: '', category: '', location: '', status: 'active', nextMaintenanceDate: '' });
      }
      await loadAll();
    } catch (e) {
      setActionError(`Не удалось удалить оборудование: ${e.message}`);
    }
  };

  const editEquipment = (item) => {
    setEqForm({
      name: item.name || '',
      inventoryNumber: item.inventoryNumber || '',
      category: item.category || '',
      location: item.location || '',
      status: item.status || 'active',
      nextMaintenanceDate: item.nextMaintenanceDate || '',
    });
    setEditingEquipmentId(item.id);
    setActionError('');
    equipmentFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const cancelEquipmentEdit = () => {
    setEditingEquipmentId(null);
    setEqForm({ name: '', inventoryNumber: '', category: '', location: '', status: 'active', nextMaintenanceDate: '' });
    setActionError('');
  };

  const addWork = async (e) => {
    e.preventDefault();
    const validation = validateWork(workForm);
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setActionError('');
    try {
      await apiRequest('/works', {
        method: 'POST',
        body: JSON.stringify({
          ...workForm,
          equipmentId: Number(workForm.equipmentId),
          executorId: Number(workForm.executorId),
          title: workForm.title.trim(),
          completedDate: null,
          status: 'planned',
        }),
      });
      setWorkForm({ equipmentId: '', executorId: '', title: '', plannedDate: '' });
      await loadAll();
    } catch (e) {
      setActionError(`Не удалось назначить работу: ${e.message}`);
    }
  };

  const updateWorkStatus = async (work, status) => {
    setActionError('');
    const completedDate = status === 'done' ? new Date().toISOString().slice(0, 10) : null;
    try {
      await apiRequest(`/works/${work.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status, completedDate }),
      });
      setWorks((current) =>
        current.map((item) => (item.id === work.id ? { ...item, status, completedDate } : item))
      );
    } catch (e) {
      setActionError(`Не удалось обновить статус работы: ${e.message}`);
    }
  };

  const deleteWork = async (id) => {
    setActionError('');
    try {
      await apiRequest(`/works/${id}`, { method: 'DELETE' });
      await loadAll();
    } catch (e) {
      setActionError(`Не удалось удалить работу: ${e.message}`);
    }
  };

  if (loading) return <div className="notice" role="status">Загружаем данные оборудования и работ...</div>;
  if (error) return <div className="notice notice-error" role="alert">Не удалось загрузить данные ТО: {error}</div>;

  return (
    <div className="space-y-8">
      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-sky-800">Планирование обслуживания</p>
        <h1 className="page-heading">Оборудование и график ТО</h1>
        <p className="page-subtitle">Добавляйте оборудование, назначайте ответственных и следите за сроками технических работ.</p>
      </div>
      {actionError && <p className="notice notice-error" role="alert">{actionError}</p>}

      <form ref={equipmentFormRef} onSubmit={addEquipment} className="surface grid grid-cols-1 gap-3 p-5 md:grid-cols-3">
        <h2 className="text-base font-bold text-slate-800 md:col-span-3">{editingEquipmentId ? 'Редактировать оборудование' : 'Добавить оборудование'}</h2>
        <input required aria-label="Наименование" placeholder="Наименование *" value={eqForm.name} onChange={(e) => setEqForm({ ...eqForm, name: e.target.value })} className="form-control" />
        <input required aria-label="Инвентарный номер" placeholder="Инвентарный номер *" value={eqForm.inventoryNumber} onChange={(e) => setEqForm({ ...eqForm, inventoryNumber: e.target.value })} className="form-control" />
        <input aria-label="Категория оборудования" placeholder="Категория" value={eqForm.category} onChange={(e) => setEqForm({ ...eqForm, category: e.target.value })} className="form-control" />
        <input aria-label="Расположение оборудования" placeholder="Расположение" value={eqForm.location} onChange={(e) => setEqForm({ ...eqForm, location: e.target.value })} className="form-control" />
        <select aria-label="Статус оборудования" value={eqForm.status} onChange={(e) => setEqForm({ ...eqForm, status: e.target.value })} className="form-control">
          <option value="active">Работает</option>
          <option value="maintenance">На обслуживании</option>
        </select>
        <label className="text-xs font-medium text-slate-500">
          Дата следующего ТО
          <input type="date" value={eqForm.nextMaintenanceDate} onChange={(e) => setEqForm({ ...eqForm, nextMaintenanceDate: e.target.value })} className="form-control mt-1" />
        </label>
        <div className="flex flex-wrap gap-2 self-end">
          <button className="btn-primary">{editingEquipmentId ? 'Сохранить изменения' : 'Добавить оборудование'}</button>
          {editingEquipmentId && <button type="button" onClick={cancelEquipmentEdit} className="btn-secondary">Отменить</button>}
        </div>
      </form>

      <div className="table-wrap">
        <table className="w-full text-sm">
          <thead className="bg-slate-100 text-left">
            <tr>
              <th className="p-3">Наименование</th>
              <th className="p-3">Инв. №</th>
              <th className="p-3">Категория / расположение</th>
              <th className="p-3">Статус</th>
              <th className="p-3">След. ТО</th>
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody>
            {equipment.map((eq) => (
              <tr key={eq.id} className="border-t">
                <td className="p-3">{eq.name}</td>
                <td className="p-3">{eq.inventoryNumber}</td>
                <td className="p-3 text-slate-600">{[eq.category, eq.location].filter(Boolean).join(' · ') || '—'}</td>
                <td className="p-3"><StatusBadge status={eq.status} /></td>
                <td className="p-3">{eq.nextMaintenanceDate || '—'}</td>
                <td className="p-3">
                  <div className="flex items-center gap-3">
                    <button type="button" onClick={() => editEquipment(eq)} className="text-sm font-semibold text-sky-800 hover:text-sky-950">Изменить</button>
                    <button type="button" onClick={() => deleteEquipment(eq.id)} className="text-sm font-semibold text-red-600 hover:text-red-800">Удалить</button>
                  </div>
                </td>
              </tr>
            ))}
            {equipment.length === 0 && <tr><td colSpan="6" className="p-6 text-center text-slate-500">Оборудование ещё не добавлено.</td></tr>}
          </tbody>
        </table>
      </div>

      <div>
      <div className="mb-4">
        <h2 className="text-xl font-bold text-slate-800">Назначение работ</h2>
        <p className="mt-1 text-sm text-slate-500">Выберите оборудование, ответственного исполнителя и плановую дату.</p>
      </div>
      <form onSubmit={addWork} className="surface grid grid-cols-1 gap-3 p-5 md:grid-cols-4">
        <select required aria-label="Оборудование" value={workForm.equipmentId} onChange={(e) => setWorkForm({ ...workForm, equipmentId: e.target.value })} className="form-control">
          <option value="">Оборудование</option>
          {equipment.map((eq) => (<option key={eq.id} value={eq.id}>{eq.name}</option>))}
        </select>
        <select required aria-label="Исполнитель" value={workForm.executorId} onChange={(e) => setWorkForm({ ...workForm, executorId: e.target.value })} className="form-control">
          <option value="">Исполнитель</option>
          {executors.map((ex) => (<option key={ex.id} value={ex.id}>{ex.fullName}</option>))}
        </select>
        <input required minLength="3" placeholder="Наименование работы" value={workForm.title} onChange={(e) => setWorkForm({ ...workForm, title: e.target.value })} className="form-control" />
        <input required aria-label="Плановая дата" type="date" value={workForm.plannedDate} onChange={(e) => setWorkForm({ ...workForm, plannedDate: e.target.value })} className="form-control" />
        {Object.values(errors).map((msg, i) => (<p key={i} className="text-red-600 text-sm md:col-span-4">{msg}</p>))}
        <button className="btn-primary md:col-span-4">Назначить работу</button>
      </form>
      </div>

      <div className="table-wrap">
        <table className="w-full text-sm">
          <thead className="bg-slate-100 text-left">
            <tr>
              <th className="p-3">Работа</th>
              <th className="p-3">Оборудование</th>
              <th className="p-3">Исполнитель</th>
              <th className="p-3">План. дата</th>
              <th className="p-3">Статус</th>
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody>
            {works.map((w) => {
              const effStatus = getEffectiveWorkStatus(w);
              return (
                <tr key={w.id} className="border-t">
                  <td className="p-3">{w.title}</td>
                  <td className="p-3">{w.equipment?.name || `#${w.equipmentId}`}</td>
                  <td className="p-3">{w.executor?.fullName || `#${w.executorId}`}</td>
                  <td className="p-3">{w.plannedDate}</td>
                  <td className="p-3">
                    <select aria-label={`Статус работы: ${w.title}`} value={effStatus} onChange={(e) => updateWorkStatus(w, e.target.value)} className={`form-control min-h-9 min-w-36 py-1 ${effStatus === 'overdue' ? 'border-red-300 text-red-700' : ''}`}>
                      <option value="planned">Запланировано</option>
                      <option value="in_progress">В работе</option>
                      <option value="done">Выполнено</option>
                      {effStatus === 'overdue' && <option value="overdue" disabled>Просрочено</option>}
                    </select>
                  </td>
                  <td className="p-3"><button type="button" onClick={() => deleteWork(w.id)} className="text-sm font-semibold text-red-600 hover:text-red-800">Удалить</button></td>
                </tr>
              );
            })}
            {works.length === 0 && <tr><td colSpan="6" className="p-6 text-center text-slate-500">Плановые работы ещё не назначены.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}